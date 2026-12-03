import type { Translations } from '@/i18n/types';
import { getProviderForCity } from './registry';
import type { OutageSettings } from './types';

// Чому «Світло» не показує графік: місто не вибране, для міста немає
// постачальника, або серед черг немає жодної, яку обслуговує постачальник
export type OutageSetupStatus = 'ready' | 'noCity' | 'noProvider' | 'noQueues';

// Умови перевіряються згори донизу; перше збіжне значення — результат
export function getOutageSetupStatus(
  settings: OutageSettings,
): OutageSetupStatus {
  if (!settings.city) return 'noCity';
  const provider = getProviderForCity(settings.city);
  if (!provider) return 'noProvider';
  const hasQueues = settings.queues.some((queue) =>
    provider.queues.includes(queue.id),
  );
  return hasQueues ? 'ready' : 'noQueues';
}

// Пояснення статусу мовою словника t
export function getOutageSetupMessage(
  status: Exclude<OutageSetupStatus, 'ready'>,
  t: Translations,
) {
  return t.outages.setup[status];
}
