import { HStack, NavigationView, ThemedText, VStack } from '@/components';
import { useThemeColor } from '@/hooks/use-theme-colors';
import { useI18n } from '@/i18n';
import { useLedger, useLedgerState } from '@/providers/ledger-provider';
import { getArchivedObjects, getObjectServices } from '@/services/ledger';
import { EmptyStateView, ObjectCard } from '@/views';
import { useRouter } from 'expo-router';
import { StyleSheet, Switch } from 'react-native';

// Архівовані адреси: лише перегляд історії, «Повернути з архіву» — у деталях
// обʼєкта. Перемикач вирішує, чи враховувати адресу в «Аналітиці»
export default function ArchiveScreen() {
  const router = useRouter();
  const ledger = useLedger();
  const state = useLedgerState();
  const objects = getArchivedObjects(state);
  const switchOn = useThemeColor('green');
  const { t } = useI18n();

  return (
    <NavigationView
      type='short'
      title={t.objects.archive.title}
      barType='blue'
      testID='archive.screen'
      contentInsets={{ bottom: 32 }}
    >
      {objects.length === 0 ? (
        <EmptyStateView
          icon='archive'
          title={t.objects.archive.emptyTitle}
          message={t.objects.archive.emptyMessage}
          showsPlusBadge={false}
          testID='archive.empty'
        />
      ) : (
        <VStack spacing={12}>
          {objects.map((object, index) => (
            <ObjectCard
              key={object.id}
              testID={`archive.card.${index}`}
              object={object}
              services={getObjectServices(state, object.id)}
              onPress={() =>
                router.push({
                  pathname: '/[objectId]',
                  params: { objectId: object.id },
                })
              }
              footer={
                <HStack align='center' spacing={12}>
                  <ThemedText font='rowTitle' style={styles.flex}>
                    {t.objects.archive.includeInAnalytics}
                  </ThemedText>
                  <Switch
                    value={object.includeInAnalytics !== false}
                    onValueChange={(value) =>
                      ledger.setObjectArchive(object.id, {
                        archived: true,
                        includeInAnalytics: value,
                      })
                    }
                    trackColor={{ true: switchOn }}
                    accessibilityLabel={t.objects.archive.includeInAnalytics}
                    testID={`archive.analytics.${index}`}
                  />
                </HStack>
              }
            />
          ))}
        </VStack>
      )}
    </NavigationView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
