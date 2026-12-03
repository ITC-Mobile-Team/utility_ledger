import { iconTiles } from '@/constants/icon-sizes';
import {
  ActionButton,
  AppImage,
  NavigationView,
  Spacer,
  ThemedText,
  ThemedView,
  VStack,
} from '@/components';
import { useI18n } from '@/i18n';
import { useAuth } from '@/providers/auth-provider';
import type { SignInMethod } from '@/services/auth';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

const providerNames: Record<SignInMethod, string> = {
  apple: 'Apple',
  google: 'Google',
};

export default function AuthError() {
  const router = useRouter();
  const { method = 'apple' } = useLocalSearchParams<{
    method?: SignInMethod;
  }>();
  const { signIn } = useAuth();
  const { t } = useI18n();
  const [isRetrying, setIsRetrying] = useState(false);

  // Після успішного входу Stack.Protected сам переведе на наступний екран
  const retry = async () => {
    setIsRetrying(true);
    try {
      await signIn(method);
    } catch {
      // І закрите вікно провайдера (AuthError 'cancelled'), і справжня невдача
      // лишають користувача тут з доступною кнопкою повторної спроби
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <NavigationView
      type='short'
      title={t.auth.error.title}
      barType='blue'
      contentInsets={{ bottom: 32 }}
    >
      <Spacer />
      <VStack align='center' spacing={22}>
        <ThemedView
          backgroundColor='coralSoft'
          size={{ width: iconTiles.xlarge }}
          style={styles.circle}
        >
          <AppImage icon='danger' container={iconTiles.xlarge} />
        </ThemedView>

        <VStack align='center' spacing={10}>
          <ThemedText font='title'>{t.auth.error.heading}</ThemedText>
          <ThemedText color='muted' align='center'>
            {t.auth.error.text(providerNames[method])}
          </ThemedText>
        </VStack>
      </VStack>
      <Spacer />

      <VStack spacing={12}>
        <ActionButton
          title={t.auth.error.retry}
          loading={isRetrying}
          onPress={retry}
        />
        <ActionButton
          type='secondary'
          title={t.auth.error.otherMethod}
          disabled={isRetrying}
          onPress={() => router.back()}
        />
      </VStack>
    </NavigationView>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: iconTiles.xlarge / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
