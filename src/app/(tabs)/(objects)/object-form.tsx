import {
  Chevron,
  ActionButton,
  HStack,
  KeyboardDismissView,
  NavigationView,
  ThemedText,
  ThemedTextInput,
  ThemedView,
  VStack,
  Pressable,
} from '@/components';
import { useLedger, useLedgerObject } from '@/providers/ledger-provider';
import type { City, ObjectInput } from '@/services/ledger';
import {
  CityPickerSheet,
  FormFooter,
  useFormFooterKeyboardInsets,
} from '@/views';
import { useReadOnlyGuard } from '@/hooks/use-read-only-guard';
import { useI18n } from '@/i18n';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

const optional = (value: string) => value.trim() || undefined;

export default function ObjectForm() {
  const router = useRouter();
  const { objectId } = useLocalSearchParams<{ objectId?: string }>();
  const ledger = useLedger();
  const existing = useLedgerObject(objectId);
  const isReadOnly = useReadOnlyGuard(existing);
  const isEditing = Boolean(existing);
  const keyboardInsets = useFormFooterKeyboardInsets();
  const { t, format } = useI18n();
  const text = t.objects.form;

  const [name, setName] = useState(existing?.name ?? '');
  const [city, setCity] = useState<City | undefined>(existing?.city);
  const [street, setStreet] = useState(existing?.street ?? '');
  const [house, setHouse] = useState(existing?.house ?? '');
  const [apartment, setApartment] = useState(existing?.apartment ?? '');
  const [building, setBuilding] = useState(existing?.building ?? '');
  const [isCityPickerVisible, setCityPickerVisible] = useState(false);
  const [isSaving, setSaving] = useState(false);

  const canSave = name.trim().length > 0;

  // Збережене місто — українською; показ мовою інтерфейсу (FR-004a)
  const formatCity = (value: City) => {
    const label = format.city(value);
    return `${label.name}, ${label.region}`;
  };

  const save = async () => {
    const input: ObjectInput = {
      name: name.trim(),
      city,
      street: optional(street),
      house: optional(house),
      apartment: optional(apartment),
      building: optional(building),
    };
    setSaving(true);
    try {
      if (existing) {
        await ledger.updateObject(existing.id, input);
        router.back();
      } else {
        const object = await ledger.addObject(input);
        router.replace({
          pathname: '/object-added',
          params: { objectId: object.id },
        });
      }
    } finally {
      setSaving(false);
    }
  };

  if (isReadOnly) return null;

  return (
    <KeyboardDismissView>
      <NavigationView
        title={isEditing ? text.editTitle : text.addTitle}
        subtitle={isEditing ? text.editSubtitle : text.addSubtitle}
        contentInsets={{ bottom: 24 }}
        {...keyboardInsets}
      >
        <VStack spacing={24}>
          <VStack spacing={10}>
            <ThemedTextInput
              title={text.name}
              value={name}
              onChangeText={setName}
              placeholder={text.namePlaceholder}
              testID='objectForm.name'
              returnKeyType='done'
            />
            <ThemedText color='muted' font='caption'>
              {text.nameHint}
            </ThemedText>
          </VStack>

          <VStack spacing={12}>
            <ThemedText color='muted' font='overline'>
              {text.addressSection}
            </ThemedText>

            <Pressable
              testID='objectForm.city'
              onPress={() => {
                Keyboard.dismiss();
                setCityPickerVisible(true);
              }}
              style={(state) => state.pressed && styles.pressed}
            >
              <ThemedView backgroundColor='surface' style={styles.field}>
                <HStack align='center'>
                  <VStack spacing={2} style={styles.fieldContent}>
                    <ThemedText color='muted' font='label'>
                      {text.city}
                    </ThemedText>
                    <ThemedText
                      color={city ? 'ink' : 'placeholder'}
                      font='textInput'
                    >
                      {city ? formatCity(city) : text.cityEmpty}
                    </ThemedText>
                  </VStack>
                  <Chevron direction='right' />
                </HStack>
              </ThemedView>
            </Pressable>

            <ThemedTextInput
              title={text.street}
              value={street}
              onChangeText={setStreet}
              placeholder={text.streetPlaceholder}
              testID='objectForm.street'
            />

            <HStack spacing={10}>
              <View style={styles.flex}>
                <ThemedTextInput
                  title={text.house}
                  value={house}
                  onChangeText={setHouse}
                  testID='objectForm.house'
                  placeholder='—'
                />
              </View>
              <View style={styles.flex}>
                <ThemedTextInput
                  title={text.apartment}
                  value={apartment}
                  onChangeText={setApartment}
                  testID='objectForm.apartment'
                  placeholder='—'
                />
              </View>
              <View style={styles.flex}>
                <ThemedTextInput
                  title={text.building}
                  value={building}
                  onChangeText={setBuilding}
                  testID='objectForm.building'
                  placeholder='—'
                />
              </View>
            </HStack>

            <ThemedText color='muted' font='caption'>
              {text.addressHint}
            </ThemedText>
          </VStack>
        </VStack>
      </NavigationView>

      <FormFooter>
        <ActionButton
          title={t.common.save}
          disabled={!canSave}
          loading={isSaving}
          testID='objectForm.save'
          onPress={save}
        />
      </FormFooter>

      <CityPickerSheet
        visible={isCityPickerVisible}
        onClose={() => setCityPickerVisible(false)}
        onSelect={(selected) => {
          setCity(selected);
          setCityPickerVisible(false);
        }}
      />
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  field: {
    paddingVertical: 11.5, // висота як у ThemedTextInput (63pt)
    paddingHorizontal: 16,
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  fieldContent: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
