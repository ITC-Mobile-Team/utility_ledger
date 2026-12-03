import { iconTiles } from '@/constants/icon-sizes';
import { HStack, IconView, ThemedText, VStack } from '@/components';
import { useI18n } from '@/i18n';
import { ObjectCard } from '@/views/object-card';
import {
  getCurrentMonth,
  type LedgerObject,
  type LedgerService,
} from '@/services/ledger';
import { StyleSheet, View } from 'react-native';

// Місто зберігається українською, як у справжньому обʼєкті: показ мовою
// інтерфейсу робить сам ObjectCard
const demoObject = (name: string, street: string): LedgerObject => ({
  id: 'demo',
  name,
  city: { name: 'Полтава', region: 'Полтавська обл.' },
  street,
  house: '24',
  apartment: '12',
  createdAt: 0,
});

const demoService = (id: string, icon: string): LedgerService => ({
  id,
  objectId: 'demo',
  icon,
  name: id,
  mode: 'fixed',
  unit: '',
  tariff: 0,
  zones: 'single',
  createdAt: 0,
});

const demoServices = [
  demoService('electricity', '⚡'),
  demoService('water', '💧'),
  demoService('internet', '🌐'),
];

export function AddressesIllustration() {
  const { t } = useI18n();
  const { demo } = t.onboarding;
  return (
    <VStack spacing={12} style={styles.container}>
      <HStack align='center' spacing={12} style={styles.glassCard}>
        <IconView icon='house' size={{ width: iconTiles.menu }} />
        <VStack spacing={2}>
          <ThemedText color='onPrimary' font='rowTitle'>
            {demo.parentsAddress}
          </ThemedText>
          <ThemedText color='onPrimary' font='label' style={styles.subtitle}>
            {demo.parentsHouse}
          </ThemedText>
        </VStack>
      </HStack>

      <View>
        <View style={styles.cardShadow}>
          <ObjectCard
            object={demoObject(demo.objectName, demo.street)}
            services={demoServices}
            month={getCurrentMonth()}
            status='filled'
          />
        </View>
        <View style={styles.addButton}>
          <IconView
            icon='plus'
            background='plusSoft'
            size={{ width: iconTiles.large }}
          />
        </View>
      </View>
    </VStack>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 300,
  },
  glassCard: {
    padding: 14,
    borderRadius: 22,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.30)',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    transform: [{ rotate: '3deg' }],
  },
  subtitle: {
    opacity: 0.8,
  },
  cardShadow: {
    borderRadius: 22,
    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.25)',
  },
  addButton: {
    position: 'absolute',
    right: -14,
    bottom: -22,
    borderRadius: 26,
    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
  },
});
