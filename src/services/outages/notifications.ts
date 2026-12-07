import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { dictionaries, formatDuration } from '@/i18n/format';
import type { AppLanguage } from '@/i18n/types';
import { Alert, Linking, Platform } from 'react-native';
import { getProviderForCity } from './registry';
import { formatTime, getOutageIntervals } from './schedule';
import {
  type DateKey,
  normalizeNotificationSettings,
  type OutageSchedule,
  type OutageSettings,
} from './types';

const ID_PREFIX = 'outage:';
const CHANNEL_ID = 'outages';
// iOS тримає не більше 64 запланованих сповіщень на застосунок
const MAX_SCHEDULED = 60;

// Показувати сповіщення й тоді, коли застосунок відкритий
export function configureOutageNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Канал Android з назвою мовою застосунку; повторний виклик з тим самим
// CHANNEL_ID лише перейменовує його
async function ensureChannel(language: AppLanguage) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: dictionaries[language].notifications.channelName,
    importance: AndroidImportance.HIGH,
  });
}

// Дозвіл на сповіщення; просить його, якщо ще не питали
export async function ensureNotificationPermission(
  language: AppLanguage,
): Promise<boolean> {
  await ensureChannel(language);
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

// Точний час нагадувань на Android 12+. Без дозволу SCHEDULE_EXACT_ALARM
// (на Android 14+ новим установкам його не дають) expo-notifications ставить
// неточний будильник, і система може відкласти його до години — після
// початку вимкнення. Якщо дозволу немає, пояснюємо й ведемо в системний екран
// «Будильники й нагадування». Promise завершується, коли користувач закрив
// діалог або повернувся з налаштувань; true — точний час дозволено
export async function ensureExactAlarmPermission(
  language: AppLanguage,
): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const current = await Notifications.getExactAlarmPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const t = dictionaries[language].notifications;
  return new Promise((resolve) => {
    Alert.alert(
      t.exactAlarmTitle,
      t.exactAlarmMessage,
      [
        {
          text: t.exactAlarmLater,
          style: 'cancel',
          onPress: () => resolve(false),
        },
        {
          text: t.exactAlarmAllow,
          onPress: () => {
            Notifications.requestExactAlarmPermissionsAsync()
              .then((response) => resolve(response.granted))
              .catch(() => resolve(false));
          },
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

// Момент часу для «дата + хвилини доби» в поясі постачальника
function zonedToDate(date: DateKey, minutes: number, timeZone: string) {
  const [y = 1970, m = 1, d = 1] = date.split('-').map(Number);
  const asUtc = Date.UTC(y, m - 1, d, 0, minutes);
  const offsetAt = (instant: number) => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    }).formatToParts(new Date(instant));
    const get = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((part) => part.type === type)?.value);
    const wall = Date.UTC(
      get('year'),
      get('month') - 1,
      get('day'),
      get('hour'),
      get('minute'),
    );
    return wall - instant;
  };
  // Друга ітерація виправляє дні переходу на літній/зимовий час
  const first = asUtc - offsetAt(asUtc);
  return new Date(asUtc - offsetAt(first));
}

// Дозвіл відхилено в системі — пояснюємо, де його дати
export function showNotificationPermissionAlert(language: AppLanguage) {
  const { notifications: t, common } = dictionaries[language];
  Alert.alert(t.permissionTitle, t.permissionMessage, [
    { text: common.cancel, style: 'cancel' },
    { text: t.openSettings, onPress: () => Linking.openSettings() },
  ]);
}

// Зняти всі заплановані попередження «Світла»
export async function cancelOutageNotifications() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((request) => request.identifier.startsWith(ID_PREFIX))
      .map((request) =>
        Notifications.cancelScheduledNotificationAsync(request.identifier),
      ),
  );
}

// Перепланувати попередження за останнім графіком мовою language. Старі
// сповіщення «Світла» знімаються завжди; нові ставляться, лише якщо
// попередження увімкнені, місто має постачальника і графік від нього
export async function syncOutageNotifications(
  settings: OutageSettings,
  schedule: OutageSchedule | undefined,
  language: AppLanguage,
) {
  await cancelOutageNotifications();

  const {
    enabled,
    leadMinutes,
    queues: notifyQueues,
  } = normalizeNotificationSettings(settings.notifications);
  const provider = getProviderForCity(settings.city);
  if (!enabled || !provider || schedule?.providerId !== provider.id) return;
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return;
  // Назва каналу — мовою застосунку, і після зміни мови теж
  await ensureChannel(language);

  const t = dictionaries[language].notifications;
  const lead = formatDuration(leadMinutes, language);

  const now = Date.now();
  const requests = settings.queues
    .filter((queue) => provider.queues.includes(queue.id))
    .filter((queue) => !notifyQueues || notifyQueues.includes(queue.id))
    .flatMap((queue) =>
      schedule.days.flatMap((day) => {
        const slots = day.queues[queue.id];
        if (!slots) return [];
        return getOutageIntervals(slots).map((interval) => {
          const start = zonedToDate(
            day.date,
            interval.start,
            provider.timeZone,
          );
          const label = queue.name
            ? t.queueNamed(queue.name, queue.id)
            : t.queue(queue.id);
          return {
            identifier: `${ID_PREFIX}${queue.id}:${day.date}:${interval.start}`,
            fireAt: start.getTime() - leadMinutes * 60_000,
            content: {
              title: t.title(lead),
              body: t.body(
                label,
                formatTime(interval.start),
                formatTime(interval.end),
              ),
              data: { queue: queue.id },
            },
          };
        });
      }),
    )
    // Мінімальний запас: перепланування за кілька секунд до спрацювання
    // не повинно губити сповіщення (тригер у минулому iOS не прийме)
    .filter((request) => request.fireAt > now + 1_000)
    .sort((a, b) => a.fireAt - b.fireAt)
    .slice(0, MAX_SCHEDULED);

  await Promise.all(
    requests.map(({ identifier, fireAt, content }) =>
      Notifications.scheduleNotificationAsync({
        identifier,
        content,
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: fireAt,
          channelId: CHANNEL_ID,
        },
      }),
    ),
  );
}
