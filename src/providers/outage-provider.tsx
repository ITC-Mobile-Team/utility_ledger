import {
  ensureExactAlarmPermission,
  ensureNotificationPermission,
  type FetchScheduleOptions,
  getProviderForCity,
  SCHEDULE_TTL_MS,
  getZonedNow,
  normalizeNotificationSettings,
  showNotificationPermissionAlert,
  syncOutageNotifications,
  type OutageProvider as ScheduleProvider,
  type OutageSchedule,
  type OutageSettingsRepository,
  outageSettingsRepository,
  type ZonedNow,
} from '@/services/outages';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from 'react';
import { useAccountDataStatus } from '@/providers/account-data-provider';
import { usePreferences } from '@/providers/preferences-provider';
import { useFocusEffect } from 'expo-router';
import { AppState } from 'react-native';

const OutageContext = createContext<OutageSettingsRepository | null>(null);

type Props = PropsWithChildren<{ repository?: OutageSettingsRepository }>;

export function OutageProvider({
  repository = outageSettingsRepository,
  children,
}: Props) {
  // Привʼязку до акаунта й готовність знімка забезпечує AccountDataProvider
  useAccountNotificationSync(repository);
  useLanguageNotificationSync(repository);
  return <OutageContext value={repository}>{children}</OutageContext>;
}

// Попередження плануються на пристрої, а місто й черги належать акаунту: коли
// вони змінюються не кнопкою на цьому екрані (вхід іншим акаунтом, вихід,
// зміна з іншого пристрою), попередження переплановуються за кешованим
// графіком; черги з фільтра сповіщень, яких немає в акаунті, відкидаються
function useAccountNotificationSync(repository: OutageSettingsRepository) {
  const { status } = useAccountDataStatus();
  const { language } = usePreferences();
  const settings = useSyncExternalStore(
    repository.subscribe,
    repository.getSnapshot,
  );
  const lastKey = useRef<string | null>(null);
  const key = `${settings.city ?? ''}|${settings.queues
    .map((queue) => queue.id)
    .join(',')}`;

  useEffect(() => {
    // Під час першого завантаження знімок порожній — не чіпаємо
    if (status !== 'ready') return;
    const previous = lastKey.current;
    lastKey.current = key;
    if (previous === null || previous === key) return;
    const current = repository.getSnapshot();
    const ids = new Set(current.queues.map((queue) => queue.id));
    const notifications = current.notifications && {
      ...current.notifications,
      queues: current.notifications.queues?.filter((id) => ids.has(id)),
    };
    const next = { ...current, notifications };
    const provider = getProviderForCity(next.city);
    void (async () => {
      const cached = provider
        ? await repository.loadCachedSchedule(provider.id)
        : undefined;
      await syncOutageNotifications(next, cached, language);
    })().catch(() => {});
  }, [status, key, repository, language]);
}

// Тексти сповіщень і назва каналу — мовою застосунку: коли мова змінюється
// (вибір у профілі або мова системи в режимі «Як у системі»), уже заплановані
// попередження переплановуються новою мовою за кешованим графіком. Вимкнені
// попередження синхронізація лише знімає, нових не ставить. До отримання
// даних акаунта знімок порожній — чекаємо, щоб не зняти чинні попередження
function useLanguageNotificationSync(repository: OutageSettingsRepository) {
  const { status } = useAccountDataStatus();
  const { language } = usePreferences();
  // Мова, якою попередження вже заплановані; перший рендер не переплановує
  const lastLanguage = useRef(language);

  useEffect(() => {
    if (status !== 'ready' || lastLanguage.current === language) return;
    lastLanguage.current = language;
    const settings = repository.getSnapshot();
    const provider = getProviderForCity(settings.city);
    void (async () => {
      const cached = provider
        ? await repository.loadCachedSchedule(provider.id)
        : undefined;
      await syncOutageNotifications(settings, cached, language);
    })().catch(() => {});
  }, [status, language, repository]);
}

export function useOutageRepository() {
  const repository = use(OutageContext);
  if (!repository)
    throw new Error('useOutageRepository must be used inside OutageProvider');
  return repository;
}

export function useOutageSettings() {
  const repository = useOutageRepository();
  return useSyncExternalStore(repository.subscribe, repository.getSnapshot);
}

// TTL кешу графіка — у src/services/outages/types.ts, щоб ним користувались
// і постачальники
export { SCHEDULE_TTL_MS };

const isFresh = (schedule: OutageSchedule | undefined) =>
  Boolean(schedule) &&
  Date.now() - Date.parse(schedule?.fetchedAt ?? '') < SCHEDULE_TTL_MS;

export type ScheduleState = {
  schedule?: OutageSchedule;
  isLoading: boolean;
  isRefreshing: boolean;
  error?: Error;
  refresh: () => void;
};

// Графік постачальника з кешем на SCHEDULE_TTL_MS (вік рахується від
// fetchedAt, тож переживає й перезапуск застосунку).
// Стан не скидається при зміні постачальника — монтуйте з key={provider.id}
export function useOutageSchedule(
  provider: ScheduleProvider | undefined,
): ScheduleState {
  const repository = useOutageRepository();
  const { language } = usePreferences();
  // Мова для сповіщень після запиту: через ref, щоб зміна мови не
  // перестворювала запит і не перечитувала кеш
  const languageRef = useRef(language);
  useEffect(() => {
    languageRef.current = language;
  }, [language]);
  const [schedule, setSchedule] = useState<OutageSchedule>();
  const [isLoading, setLoading] = useState(Boolean(provider));
  const [isRefreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<Error>();
  // Останній графік (з кешу чи мережі) для перевірки TTL поза рендером
  const latest = useRef<OutageSchedule | undefined>(undefined);
  // Кеш уже прочитано зі сховища: до цього TTL перевіряти нема з чим
  const isCacheRead = useRef(false);
  const controller = useRef<AbortController | null>(null);

  const fetchSchedule = useCallback(
    async (options?: FetchScheduleOptions) => {
      if (!provider) return;
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;
      try {
        const next = await provider.fetchSchedule(current.signal, options);
        if (current.signal.aborted) return;
        latest.current = next;
        setSchedule(next);
        setError(undefined);
        await repository.cacheSchedule(next);
        // Попередження ставляться за найсвіжішим графіком
        void syncOutageNotifications(
          repository.getSnapshot(),
          next,
          languageRef.current,
        ).catch(() => {});
      } catch (e) {
        if (current.signal.aborted) return;
        setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
        if (controller.current === current) controller.current = null;
        if (!current.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [provider, repository],
  );

  // Запит лише коли кеш застарів і запит ще не йде
  const refreshIfStale = useCallback(() => {
    if (!isCacheRead.current || controller.current) return;
    if (!isFresh(latest.current)) void fetchSchedule();
  }, [fetchSchedule]);

  useEffect(() => {
    if (!provider) return;
    let isActive = true;
    void repository.loadCachedSchedule(provider.id).then((cached) => {
      if (!isActive) return;
      isCacheRead.current = true;
      if (cached && !latest.current) {
        latest.current = cached;
        setSchedule(cached);
        setLoading(false);
      }
      refreshIfStale();
    });
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshIfStale();
    });
    return () => {
      isActive = false;
      subscription.remove();
      controller.current?.abort();
      controller.current = null;
    };
  }, [provider, repository, refreshIfStale]);

  // Повернення на екран (з іншої вкладки чи вкладеного екрана)
  useFocusEffect(refreshIfStale);

  return {
    schedule,
    isLoading: isLoading && !schedule,
    isRefreshing,
    error,
    // pull-to-refresh і «Спробувати ще раз» ідуть у мережу незалежно від TTL,
    // в обхід памʼяті постачальника
    refresh: () => {
      setRefreshing(true);
      void fetchSchedule({ force: true });
    },
  };
}

// Поточний час у поясі постачальника; оновлюється двічі на хвилину
export function useZonedNow(timeZone: string): ZonedNow {
  const [now, setNow] = useState(() => getZonedNow(timeZone));
  useEffect(() => {
    const timer = setInterval(() => setNow(getZonedNow(timeZone)), 30_000);
    return () => clearInterval(timer);
  }, [timeZone]);
  return now;
}

// Перемикач попереджень про вимкнення поза екраном налаштувань (профіль).
// Працює з тими самими налаштуваннями, що й «Світло» → налаштування
export function useOutageNotificationToggle() {
  const repository = useOutageRepository();
  const settings = useOutageSettings();
  const { language } = usePreferences();
  const notifications = normalizeNotificationSettings(settings.notifications);

  const setEnabled = async (enabled: boolean) => {
    if (enabled && !(await ensureNotificationPermission(language))) {
      showNotificationPermissionAlert(language);
      return;
    }
    // Відмова в точному часі не заважає: нагадування прийдуть, але неточно
    if (enabled) await ensureExactAlarmPermission(language);
    const current = repository.getSnapshot();
    const next = {
      ...current,
      notifications: {
        ...normalizeNotificationSettings(current.notifications),
        enabled,
      },
    };
    await repository.save(next);
    const provider = getProviderForCity(next.city);
    const cached = provider
      ? await repository.loadCachedSchedule(provider.id)
      : undefined;
    await syncOutageNotifications(next, cached, language).catch(() => {});
  };

  return { enabled: notifications.enabled, setEnabled };
}
