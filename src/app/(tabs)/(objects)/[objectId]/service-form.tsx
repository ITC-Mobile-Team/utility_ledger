import { iconTiles } from '@/constants/icon-sizes';
import {
  ActionButton,
  Chevron,
  HStack,
  KeyboardDismissView,
  NavigationView,
  RadioGroup,
  Segment,
  ThemedText,
  ThemedTextInput,
  ThemedView,
  VStack,
  Pressable,
} from '@/components';
import {
  type BillingMode,
  getBillingModeItems,
} from '@/constants/billing-mode';
import { defaultServiceIcon } from '@/constants/service-icons';
import {
  useLedger,
  useLedgerObject,
  useLedgerState,
} from '@/providers/ledger-provider';
import { useI18n } from '@/i18n';
import {
  getMeterFormat,
  type MeterZones,
  parseMoney,
  parseReadingInput,
  sanitizeReadingInput,
  type ServiceInput,
} from '@/services/ledger';
import {
  FormFooter,
  InfoBanner,
  useFormFooterKeyboardInsets,
  ServiceIcon,
} from '@/views';
import { useReadOnlyGuard } from '@/hooks/use-read-only-guard';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

const zoneValues = ['single', 'dayNight', 'water', 'gas'] as const;

// Вода й газ рахуються в м³
const cubicMeterZones: MeterZones[] = ['water', 'gas'];

// Поле тарифу: лише цифри й один дробовий роздільник мови, до 2 знаків
// копійок; введені «,» і «.» стають роздільником мови, роздільника тисяч
// немає (FR-003a). Розбір — parseMoney, що читає обидва роздільники
const sanitizeTariffInput = (text: string, decimal: ',' | '.') => {
  const [whole = '', ...rest] = text.replace(/[.,]/g, ',').split(',');
  const wholeDigits = whole.replace(/\D/g, '');
  if (rest.length === 0) return wholeDigits;
  const fraction = rest.join('').replace(/\D/g, '').slice(0, 2);
  return `${wholeDigits || '0'}${decimal}${fraction}`;
};

// Порожнє поле абонплати — 0 ₴
const parseOptionalMoney = (text: string) =>
  text.trim().length === 0 ? 0 : parseMoney(text);

export default function ServiceForm() {
  const router = useRouter();
  const {
    objectId,
    serviceId,
    icon: pickedIcon,
  } = useLocalSearchParams<{
    objectId: string;
    serviceId?: string;
    // Приходить з екрана вибору іконки
    icon?: string;
  }>();
  const ledger = useLedger();
  const state = useLedgerState();
  const object = useLedgerObject(objectId);
  const isReadOnly = useReadOnlyGuard(object);
  const existing = state.services.find((service) => service.id === serviceId);
  const { t, format, separators } = useI18n();
  const text = t.services.form;
  const zoneItems = zoneValues.map((value) => ({
    value,
    label: text.zones[value],
  }));
  const optionalMoneyInput = (kopecks: number | undefined) =>
    kopecks !== undefined ? format.moneyInput(kopecks) : '';
  const moneyPlaceholder = format.moneyInput(0);
  const sanitizeTariff =
    (setValue: (value: string) => void) => (value: string) =>
      setValue(sanitizeTariffInput(value, separators.decimal));

  const icon = pickedIcon ?? existing?.icon ?? defaultServiceIcon;
  const [mode, setMode] = useState<BillingMode>(existing?.mode ?? 'meter');
  const [name, setName] = useState(existing?.name ?? '');
  const [unit, setUnit] = useState(existing?.unit ?? text.unitKwh);
  const [zones, setZones] = useState<MeterZones>(existing?.zones ?? 'single');
  const [initialReading, setInitialReading] = useState(
    existing?.initialReading !== undefined
      ? format.readingInput(existing.initialReading)
      : '',
  );
  const [initialNightReading, setInitialNightReading] = useState(
    existing?.initialNightReading !== undefined
      ? format.readingInput(existing.initialNightReading)
      : '',
  );
  const [tariff, setTariff] = useState(
    existing ? format.moneyInput(existing.tariff) : '',
  );
  const [nightTariff, setNightTariff] = useState(
    optionalMoneyInput(existing?.nightTariff),
  );
  const [sewageTariff, setSewageTariff] = useState(
    optionalMoneyInput(existing?.sewageTariff),
  );
  const [waterFee, setWaterFee] = useState(
    optionalMoneyInput(existing?.waterFee),
  );
  const [sewageFee, setSewageFee] = useState(
    optionalMoneyInput(existing?.sewageFee),
  );
  const [isSaving, setSaving] = useState(false);

  const isDayNight = mode === 'meter' && zones === 'dayNight';
  const isWater = mode === 'meter' && zones === 'water';
  const isGas = mode === 'meter' && zones === 'gas';
  // Початковий показник у форматі барабана послуги (дробова частина з комою)
  const meterFormat = getMeterFormat({ zones });
  const sanitizeReading =
    (setValue: (value: string) => void) => (value: string) =>
      setValue(sanitizeReadingInput(value, meterFormat, separators.decimal));
  // Сума з рахунку вноситься щомісяця, тарифу немає
  const isInvoice = mode === 'invoice';
  const tariffValue = parseMoney(tariff);
  const nightTariffValue = parseMoney(nightTariff);
  const sewageTariffValue = parseMoney(sewageTariff);
  const waterFeeValue = parseOptionalMoney(waterFee);
  const sewageFeeValue = parseOptionalMoney(sewageFee);
  const hasTariff =
    isInvoice ||
    (tariffValue !== null &&
      tariffValue > 0 &&
      (!isDayNight || (nightTariffValue !== null && nightTariffValue > 0)) &&
      (!isWater ||
        (sewageTariffValue !== null &&
          sewageTariffValue > 0 &&
          waterFeeValue !== null &&
          sewageFeeValue !== null)));
  const keyboardInsets = useFormFooterKeyboardInsets(!hasTariff);

  if (!object || isReadOnly) return null;

  const canSave = name.trim().length > 0 && hasTariff;

  // Підставляємо одиницю під тип лічильника, якщо її не змінювали
  const changeZones = (value: MeterZones) => {
    setZones(value);
    const isCubic = cubicMeterZones.includes(value);
    if (isCubic && unit === text.unitKwh) setUnit(text.unitCubic);
    if (!isCubic && unit === text.unitCubic) setUnit(text.unitKwh);
  };

  const save = async () => {
    if (tariffValue === null && !isInvoice) return;
    const input: ServiceInput = {
      objectId: object.id,
      icon,
      name: name.trim(),
      mode,
      unit: mode === 'meter' ? unit.trim() : '',
      tariff: isInvoice ? 0 : (tariffValue ?? 0),
      initialReading:
        mode === 'meter'
          ? parseReadingInput(initialReading, meterFormat)
          : undefined,
      zones,
      nightTariff: isDayNight ? (nightTariffValue ?? 0) : undefined,
      initialNightReading: isDayNight
        ? parseReadingInput(initialNightReading, meterFormat)
        : undefined,
      sewageTariff: isWater ? (sewageTariffValue ?? 0) : undefined,
      waterFee: isWater ? (waterFeeValue ?? 0) : undefined,
      sewageFee: isWater ? (sewageFeeValue ?? 0) : undefined,
    };
    setSaving(true);
    try {
      if (existing) {
        await ledger.updateService(existing.id, input);
      } else {
        await ledger.addService(input);
      }
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardDismissView>
      <NavigationView
        title={existing ? text.editTitle : text.addTitle}
        subtitle={text.subtitle(format.address(object))}
        testID='serviceForm.screen'
        contentInsets={{ bottom: 24 }}
        {...keyboardInsets}
      >
        <VStack spacing={20}>
          <Pressable
            accessibilityRole='button'
            testID='serviceForm.icon'
            onPress={() =>
              router.push({
                pathname: '/[objectId]/icon-picker',
                params: {
                  objectId: object.id,
                  ...(serviceId && { serviceId }),
                  icon,
                  serviceName: name,
                },
              })
            }
            style={(state) => state.pressed && styles.pressed}
          >
            <ThemedView backgroundColor='surface' style={styles.iconRow}>
              <HStack align='center' spacing={14}>
                <ServiceIcon icon={icon} size={iconTiles.large} />
                <VStack spacing={2} style={styles.flex}>
                  <ThemedText font='rowTitle'>{text.icon}</ThemedText>
                  <ThemedText color='muted' font='caption'>
                    {text.iconHint}
                  </ThemedText>
                </VStack>
                <Chevron direction='right' />
              </HStack>
            </ThemedView>
          </Pressable>

          <VStack spacing={10}>
            <ThemedText color='muted' font='overline'>
              {text.modeSection}
            </ThemedText>
            <RadioGroup
              items={getBillingModeItems(t)}
              value={mode}
              onChange={setMode}
              testID='serviceForm.mode'
            />
          </VStack>

          <ThemedTextInput
            title={text.name}
            value={name}
            onChangeText={setName}
            placeholder={text.namePlaceholder}
            testID='serviceForm.name'
          />

          {mode === 'meter' && (
            <ThemedTextInput
              title={text.unit}
              value={unit}
              onChangeText={setUnit}
              placeholder={text.unitKwh}
              testID='serviceForm.unit'
            />
          )}

          {mode === 'meter' && (
            <VStack spacing={10}>
              <ThemedText color='muted' font='overline'>
                {text.zonesSection}
              </ThemedText>
              <Segment
                items={zoneItems}
                value={zones}
                onChange={changeZones}
                testID='serviceForm.zones'
              />
              {!isDayNight && (
                <ThemedTextInput
                  title={text.initialReading}
                  testID='serviceForm.initialReading'
                  value={initialReading}
                  onChangeText={sanitizeReading(setInitialReading)}
                  placeholder='0'
                  keyboardType='decimal-pad'
                />
              )}
            </VStack>
          )}

          {isDayNight ? (
            <>
              <VStack spacing={10}>
                <ThemedText color='muted' font='overline'>
                  {text.initialReadingSection}
                </ThemedText>
                <HStack spacing={10}>
                  <View style={styles.flex}>
                    <ThemedTextInput
                      title={text.day}
                      testID='serviceForm.initialReading.day'
                      value={initialReading}
                      onChangeText={sanitizeReading(setInitialReading)}
                      placeholder='0'
                      keyboardType='decimal-pad'
                    />
                  </View>
                  <View style={styles.flex}>
                    <ThemedTextInput
                      title={text.night}
                      testID='serviceForm.initialReading.night'
                      value={initialNightReading}
                      onChangeText={sanitizeReading(setInitialNightReading)}
                      placeholder='0'
                      keyboardType='decimal-pad'
                    />
                  </View>
                </HStack>
              </VStack>

              <VStack spacing={10}>
                <ThemedText color='muted' font='overline'>
                  {text.tariffFor(unit.trim())}
                </ThemedText>
                <HStack spacing={10}>
                  <View style={styles.flex}>
                    <ThemedTextInput
                      title={text.dayTariff}
                      testID='serviceForm.tariff.day'
                      value={tariff}
                      onChangeText={sanitizeTariff(setTariff)}
                      placeholder={moneyPlaceholder}
                      keyboardType='decimal-pad'
                    />
                  </View>
                  <View style={styles.flex}>
                    <ThemedTextInput
                      title={text.nightTariff}
                      testID='serviceForm.tariff.night'
                      value={nightTariff}
                      onChangeText={sanitizeTariff(setNightTariff)}
                      placeholder={moneyPlaceholder}
                      keyboardType='decimal-pad'
                    />
                  </View>
                </HStack>
                <ThemedText color='muted' font='caption'>
                  {text.dayNightHint}
                </ThemedText>
              </VStack>
            </>
          ) : isWater ? (
            <>
              <VStack spacing={10}>
                <ThemedText color='muted' font='overline'>
                  {text.tariffFor(unit.trim())}
                </ThemedText>
                <HStack spacing={10}>
                  <View style={styles.flex}>
                    <ThemedTextInput
                      title={text.waterTariff}
                      testID='serviceForm.tariff.water'
                      value={tariff}
                      onChangeText={sanitizeTariff(setTariff)}
                      placeholder={moneyPlaceholder}
                      keyboardType='decimal-pad'
                    />
                  </View>
                  <View style={styles.flex}>
                    <ThemedTextInput
                      title={text.sewageTariff}
                      testID='serviceForm.tariff.sewage'
                      value={sewageTariff}
                      onChangeText={sanitizeTariff(setSewageTariff)}
                      placeholder={moneyPlaceholder}
                      keyboardType='decimal-pad'
                    />
                  </View>
                </HStack>
              </VStack>

              <VStack spacing={10}>
                <ThemedText color='muted' font='overline'>
                  {text.feeSection}
                </ThemedText>
                <HStack spacing={10}>
                  <View style={styles.flex}>
                    <ThemedTextInput
                      title={text.waterFee}
                      testID='serviceForm.fee.water'
                      value={waterFee}
                      onChangeText={sanitizeTariff(setWaterFee)}
                      placeholder={moneyPlaceholder}
                      keyboardType='decimal-pad'
                    />
                  </View>
                  <View style={styles.flex}>
                    <ThemedTextInput
                      title={text.sewageFee}
                      testID='serviceForm.fee.sewage'
                      value={sewageFee}
                      onChangeText={sanitizeTariff(setSewageFee)}
                      placeholder={moneyPlaceholder}
                      keyboardType='decimal-pad'
                    />
                  </View>
                </HStack>
                <ThemedText color='muted' font='caption'>
                  {text.waterHint}
                </ThemedText>
              </VStack>
            </>
          ) : isInvoice ? (
            <InfoBanner
              icon='receipt'
              title={text.invoiceTitle}
              text={text.invoiceText}
            />
          ) : (
            <ThemedTextInput
              title={
                isGas
                  ? text.gasPrice(unit.trim() || text.unitCubic)
                  : text.tariffTitles[mode]
              }
              testID='serviceForm.tariff'
              value={tariff}
              onChangeText={sanitizeTariff(setTariff)}
              placeholder={moneyPlaceholder}
              keyboardType='decimal-pad'
            />
          )}
        </VStack>
      </NavigationView>

      <FormFooter
        hint={
          hasTariff
            ? undefined
            : isDayNight
              ? text.hintDayNight
              : isWater
                ? text.hintWater
                : isGas
                  ? text.hintGas
                  : text.hintTariff
        }
      >
        <ActionButton
          title={t.common.save}
          disabled={!canSave}
          loading={isSaving}
          testID='serviceForm.save'
          onPress={save}
        />
      </FormFooter>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  iconRow: {
    padding: 14,
    borderRadius: 18,
    borderCurve: 'continuous',
  },
  pressed: {
    opacity: 0.7,
  },
});
