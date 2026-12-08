import {
  NavigationBarIconButton,
  NavigationView,
  Segment,
  ThemedText,
  VStack,
} from '@/components';
import { useThemeColor } from '@/hooks/use-theme-colors';
import { useI18n } from '@/i18n';
import {
  useOutageSchedule,
  useOutageSettings,
  useZonedNow,
} from '@/providers/outage-provider';
import {
  addDays,
  findDay,
  formatZonedTime,
  formatShortDate,
  getOffMinutes,
  getInitialQueue,
  getOutageIntervals,
  getPowerStatus,
  getOutageSetupStatus,
  getProviderForCity,
  type OutageProvider,
  type OutageSchedule,
  type QueueSettings,
  type ZonedNow,
} from '@/services/outages';
import {
  DayTimeline,
  OutageList,
  OutageMessage,
  OutageSkeleton,
  PowerStatusCard,
  QueueChips,
  SectionHeader,
} from '@/views';
import { AccountDataGate } from '@/views/account-data';
import { useAccountDataStatus } from '@/providers/account-data-provider';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, StyleSheet } from 'react-native';

type Day = 'today' | 'tomorrow';

// Шестерня праворуч від заголовка — налаштування графіка
function SettingsButton() {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <NavigationBarIconButton
      content={{ icon: 'gear' }}
      tone='colored'
      accessibilityLabel={t.outages.settingsButton}
      testID='outages.settings'
      onPress={() => router.push('/outage-settings')}
    />
  );
}

export default function Outages() {
  const router = useRouter();
  const { t, format } = useI18n();
  const openSettings = () => router.push('/outage-settings');
  const { status } = useAccountDataStatus();
  const settings = useOutageSettings();
  const provider = getProviderForCity(settings.city);
  const queues = provider
    ? settings.queues.filter((queue) => provider.queues.includes(queue.id))
    : [];
  const isConfigured = getOutageSetupStatus(settings) === 'ready';

  const subtitle = provider
    ? provider.name
    : settings.city
      ? t.outages.citySubtitle(format.cityName(settings.city))
      : t.outages.subtitle;

  // Місто й черги акаунта ще не отримані вперше: без пропозиції налаштувати
  if (status !== 'ready') {
    return (
      <NavigationView
        title={t.outages.title}
        subtitle={t.outages.subtitle}
        barType='power'
        contentInsets={{ bottom: 32 }}
        headerTrailing={<SettingsButton />}
      >
        <AccountDataGate skeleton={<OutageSkeleton />}>{null}</AccountDataGate>
      </NavigationView>
    );
  }

  if (settings.city && !provider) {
    return (
      <NavigationView
        title={t.outages.title}
        subtitle={subtitle}
        barType='power'
        contentInsets={{ bottom: 32 }}
        headerTrailing={<SettingsButton />}
      >
        <OutageMessage
          icon='pin'
          tone='muted'
          title={t.outages.noProviderTitle}
          message={t.outages.noProviderMessage}
          actionTitle={t.outages.changeCity}
          actionType='secondary'
          onAction={openSettings}
          pulse
        />
      </NavigationView>
    );
  }

  if (!provider || !isConfigured) {
    return (
      <NavigationView
        title={t.outages.title}
        subtitle={subtitle}
        barType='power'
        contentInsets={{ bottom: 32 }}
        headerTrailing={<SettingsButton />}
      >
        <OutageMessage
          icon='bulb'
          badge='1.1'
          title={t.outages.chooseQueueTitle}
          message={t.outages.chooseQueueMessage}
          actionTitle={t.outages.chooseQueue}
          onAction={openSettings}
          linkTitle={t.outages.howToFindQueue}
          onLink={openSettings}
          pulse
        />
      </NavigationView>
    );
  }

  return (
    <ScheduleScreen key={provider.id} provider={provider} queues={queues} />
  );
}

function ScheduleScreen({
  provider,
  queues,
}: {
  provider: OutageProvider;
  queues: QueueSettings[];
}) {
  const { t, language } = useI18n();
  const { schedule, isLoading, isRefreshing, error, refresh } =
    useOutageSchedule(provider);
  const now = useZonedNow(provider.timeZone);
  const firstQueue = queues[0]?.id ?? '';
  // Стартова черга з налаштувань — лише початковий стан: екран вкладки живе,
  // поки застосунок відкритий, тож вона діє при холодному запуску (і після
  // швидкої дії «Світло»), а ручне перемикання налаштувань не змінює
  const { startQueue } = useOutageSettings();
  const [selectedQueue, setSelectedQueue] = useState(
    () => getInitialQueue({ queues, startQueue }) ?? firstQueue,
  );
  // Швидка дія «Світло» відкриває вкладку з новим `at` — тоді знову
  // вибираємо стартову чергу, навіть якщо екран уже відкритий (стан
  // підлаштовується під час рендеру, без ефекту)
  const { at } = useLocalSearchParams<{ at?: string }>();
  const [handledAt, setHandledAt] = useState(at);
  if (at !== handledAt) {
    setHandledAt(at);
    setSelectedQueue(getInitialQueue({ queues, startQueue }) ?? firstQueue);
  }
  const [day, setDay] = useState<Day>('today');
  const tint = useThemeColor('powerOnInk');
  const queue = queues.some((item) => item.id === selectedQueue)
    ? selectedQueue
    : firstQueue;

  // POE пише «4 листопада 2026 19:35» — у навбарі досить часу. svitlo-proxy
  // часу зміни графіка не дає — тоді показуємо, коли ми його перевірили
  const updatedTime = schedule?.updatedLabel?.match(/\d{1,2}:\d{2}$/)?.[0];
  const checkedTime =
    schedule && formatZonedTime(schedule.fetchedAt, provider.timeZone);
  const updated =
    isLoading || isRefreshing
      ? ` · ${t.outages.updating}`
      : updatedTime
        ? ` · ${t.outages.updatedAt(updatedTime)}`
        : checkedTime
          ? ` · ${t.outages.checkedAt(checkedTime)}`
          : '';

  return (
    <NavigationView
      title={t.outages.title}
      subtitle={`${provider.name}${updated}`}
      barType='power'
      contentInsets={{ bottom: 32 }}
      headerTrailing={<SettingsButton />}
      headerContent={
        <QueueChips
          queues={queues}
          selected={queue}
          onSelect={setSelectedQueue}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={refresh}
          tintColor={tint}
        />
      }
    >
      <VStack spacing={14}>
        <Segment<Day>
          testID='outages.day'
          items={[
            {
              value: 'today',
              label: t.outages.todayWithDate(
                formatShortDate(now.date, language),
              ),
            },
            {
              value: 'tomorrow',
              label: t.outages.tomorrowWithDate(
                formatShortDate(addDays(now.date, 1), language),
              ),
            },
          ]}
          value={day}
          onChange={setDay}
        />

        {isLoading ? (
          <OutageSkeleton providerName={provider.name} />
        ) : !schedule ? (
          <OutageMessage
            icon='clock'
            tone='muted'
            title={t.outages.loadFailedTitle}
            // Текст помилки постачальника — внутрішній і українською: англійською
            // його не показуємо (docs/patterns/localization.md)
            message={`${t.outages.loadFailedMessage} ${language === 'uk' ? (error?.message ?? '') : ''}`.trim()}
            actionTitle={t.outages.retry}
            actionType='secondary'
            onAction={refresh}
          />
        ) : (
          <DayContent
            provider={provider}
            schedule={schedule}
            queue={queue}
            day={day}
            now={now}
            hasError={Boolean(error)}
          />
        )}
      </VStack>
    </NavigationView>
  );
}

function DayContent({
  provider,
  schedule,
  queue,
  day,
  now,
  hasError,
}: {
  provider: OutageProvider;
  schedule: OutageSchedule;
  queue: string;
  day: Day;
  now: ZonedNow;
  hasError: boolean;
}) {
  const { t, format } = useI18n();
  const isToday = day === 'today';
  const date = isToday ? now.date : addDays(now.date, 1);
  const slots = findDay(schedule.days, date)?.queues[queue];

  if (!slots) {
    return (
      <OutageMessage
        icon='clock'
        title={
          isToday ? t.outages.notPublishedToday : t.outages.notPublishedTomorrow
        }
        message={t.outages.notPublishedMessage(provider.name)}
      />
    );
  }

  const status = isToday
    ? getPowerStatus(schedule.days, queue, now)
    : undefined;
  const intervals = getOutageIntervals(slots);
  const nowMinutes = isToday ? now.minutes : undefined;
  const offMinutes = getOffMinutes(slots);

  return (
    <VStack spacing={14}>
      {status && <PowerStatusCard status={status} now={now} />}
      <DayTimeline
        title={isToday ? t.outages.today : t.outages.tomorrow}
        trailing={
          offMinutes > 0
            ? t.outages.offFor(format.duration(offMinutes))
            : t.outages.noOutages
        }
        slots={slots}
        nowMinutes={nowMinutes}
      />
      {intervals.length > 0 && (
        <VStack spacing={8}>
          <SectionHeader title={t.outages.outagesSection} variant='overline' />
          <OutageList intervals={intervals} nowMinutes={nowMinutes} />
        </VStack>
      )}
      <ThemedText font='footnote' color='muted' style={styles.help}>
        {hasError
          ? t.outages.staleNote
          : t.outages.scheduleNote(provider.name, queue)}
      </ThemedText>
    </VStack>
  );
}

const styles = StyleSheet.create({
  help: {
    paddingHorizontal: 4,
  },
});
