import {
  ActionButton,
  AppImage,
  ScreenView,
  ThemedText,
  ThemedView,
  VStack,
} from '@/components';
import { useI18n } from '@/i18n';
import { useLedgerObject } from '@/providers/ledger-provider';
import { FormFooter, ObjectCard } from '@/views';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

export default function ObjectAdded() {
  const router = useRouter();
  const { objectId } = useLocalSearchParams<{ objectId: string }>();
  const object = useLedgerObject(objectId);
  const { t } = useI18n();

  const finish = () => {
    if (!object) {
      router.back();
      return;
    }
    // Замінюємо екран успіху, щоб «назад» з місяців вело до списку адрес
    router.replace({
      pathname: '/[objectId]',
      params: { objectId: object.id },
    });
  };

  return (
    <View style={styles.screen}>
      <ScreenView backgroundColor='bg' edges={['top']} style={styles.screen}>
        <VStack spacing={28} align='center' style={styles.content}>
          <ThemedView backgroundColor='blue' style={styles.check}>
            <AppImage icon='check' role='heroLarge' />
          </ThemedView>

          <VStack spacing={10} align='stretch'>
            <ThemedText font='emptyStateTitle' align='center'>
              {t.objects.added.title}
            </ThemedText>
            <ThemedText color='muted' align='center'>
              {t.objects.added.message}
            </ThemedText>
          </VStack>

          {object && (
            <View style={styles.card}>
              <ObjectCard object={object} />
            </View>
          )}
        </VStack>
      </ScreenView>

      <FormFooter>
        <ActionButton
          title={t.common.done}
          testID='objectAdded.done'
          onPress={finish}
        />
      </FormFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  check: {
    width: 148,
    height: 148,
    borderRadius: 74,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    alignSelf: 'stretch',
  },
});
