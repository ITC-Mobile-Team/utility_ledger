import {
  ActionButton,
  HStack,
  KeyboardDismissView,
  NavigationView,
  ThemedText,
  ThemedTextInput,
  ThemedView,
  VStack,
} from '@/components';
import { useI18n } from '@/i18n';
import { useProfile, useProfileRepository } from '@/providers/profile-provider';
import {
  getInitial,
  getProviderName,
  NAME_MAX_LENGTH,
} from '@/services/profile';
import { FormFooter, useFormFooterKeyboardInsets } from '@/views';
import { Avatar, ProviderLogo } from '@/views/profile';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

export default function EditNameScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const profile = useProfile();
  const repository = useProfileRepository();
  const keyboardInsets = useFormFooterKeyboardInsets();
  const current = profile?.name ?? '';
  const [value, setValue] = useState(current);
  const [isSaving, setSaving] = useState(false);

  const trimmed = value.trim();
  const canSave = trimmed.length > 0 && trimmed !== current;
  const method = profile?.method ?? null;

  const save = async () => {
    setSaving(true);
    try {
      await repository.setName(value);
      router.back();
    } catch {
      Alert.alert(t.editName.saveFailed, t.editName.saveFailedMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardDismissView>
      <NavigationView
        title={t.editName.title}
        subtitle={t.editName.subtitle}
        testID='editName.screen'
        contentInsets={{ bottom: 24 }}
        {...keyboardInsets}
      >
        <VStack spacing={14}>
          <HStack style={styles.avatar}>
            <Avatar
              initial={getInitial(value)}
              size={88}
              testID='editName.avatar'
            />
          </HStack>
          <ThemedTextInput
            title={t.editName.field}
            value={value}
            onChangeText={(text) =>
              setValue(Array.from(text).slice(0, NAME_MAX_LENGTH).join(''))
            }
            placeholder={t.editName.placeholder}
            autoComplete='given-name'
            textContentType='givenName'
            autoFocus
            testID='editName.input'
            onSubmitEditing={canSave ? save : undefined}
          />
          {method && (
            <ThemedView
              backgroundColor='purpleSoft'
              style={styles.callout}
              testID='editName.hint'
            >
              <HStack spacing={12}>
                <ProviderLogo method={method} size={18} onLight />
                <VStack spacing={2} style={styles.flex}>
                  <ThemedText font='bodySmallStrong'>
                    {t.editName.fromProvider(getProviderName(method))}
                  </ThemedText>
                  <ThemedText font='bodySmall' color='purpleInk'>
                    {t.editName.providerHint(
                      method === 'apple'
                        ? t.editName.appleAccount
                        : t.editName.googleAccount,
                    )}
                  </ThemedText>
                </VStack>
              </HStack>
            </ThemedView>
          )}
        </VStack>
      </NavigationView>

      <FormFooter>
        <ActionButton
          title={t.common.save}
          disabled={!canSave}
          loading={isSaving}
          testID='editName.save'
          onPress={save}
        />
      </FormFooter>
    </KeyboardDismissView>
  );
}

const styles = StyleSheet.create({
  avatar: {
    justifyContent: 'center',
    paddingVertical: 8,
  },
  callout: {
    borderRadius: 16,
    borderCurve: 'continuous',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  flex: {
    flex: 1,
  },
});
