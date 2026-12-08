import {
  HStack,
  NavigationView,
  ThemedText,
  ThemedView,
  VStack,
} from '@/components';
import { useThemeColor } from '@/hooks/use-theme-colors';
import { useAccountDataStatus } from '@/providers/account-data-provider';
import { useAuth } from '@/providers/auth-provider';
import { AuthError } from '@/services/auth';
import {
  useOutageNotificationToggle,
  useOutageSettings,
} from '@/providers/outage-provider';
import { useI18n } from '@/i18n';
import { usePreferences } from '@/providers/preferences-provider';
import { useLedgerState } from '@/providers/ledger-provider';
import { useProfile, useProfileRepository } from '@/providers/profile-provider';
import { getActiveObjects } from '@/services/ledger';
import { isQuickActionObjectSelected } from '@/services/quick-actions';
import {
  getOutageSetupMessage,
  getOutageSetupStatus,
} from '@/services/outages';
import { LANGUAGE_NAMES } from '@/services/preferences';
import {
  formatProfileEmail,
  getDisplayName,
  getInitial,
} from '@/services/profile';
import { ListCard, ListRow, SectionHeader } from '@/views';
import {
  AccountDataOffline,
  ProfileHeaderSkeleton,
} from '@/views/account-data';
import {
  confirmDestructive,
  OutageSetupNotice,
  ProfileCard,
  RowIcon,
  QuickActionObjectRow,
  SignInMethodRow,
  StartTabRow,
} from '@/views/profile';
import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { Alert, StyleSheet, Switch } from 'react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const profile = useProfile();
  const { status: dataStatus, retry: retryData } = useAccountDataStatus();
  const { signOut, deleteAccount } = useAuth();
  const { theme, startTab, setStartTab, languagePreference } = usePreferences();
  const { t } = useI18n();
  const notifications = useOutageNotificationToggle();
  const setupStatus = getOutageSetupStatus(useOutageSettings());
  const switchOn = useThemeColor('green');
  // Підтвердження приходить із системного діалогу, тож повторний вихід чи
  // видалення блокуємо самі
  const isSigningOut = useRef(false);

  // Адреса швидких дій (docs/patterns/quick-actions.md): вибір, якого вже
  // немає серед неархівованих, показується як «Остання додана»
  const ledgerState = useLedgerState();
  const profileRepository = useProfileRepository();
  const quickActionObjects = getActiveObjects(ledgerState);
  const quickActionObjectId = isQuickActionObjectSelected(
    ledgerState,
    profile?.quickActionObjectId ?? null,
  )
    ? (profile?.quickActionObjectId ?? null)
    : null;

  const name = getDisplayName(profile, t);
  const method = profile?.method ?? null;
  // Версія й номер білда встановленої збірки (iOS — build number, Android —
  // version code); у вебі їх немає — тоді версія з app.json без білда
  const version =
    Application.nativeApplicationVersion ?? Constants.expoConfig?.version;
  const build = Application.nativeBuildVersion;

  const openEditName = () => router.push('/profile/edit-name');

  // Таб-бар перемикається на «Світло» сам: `navigate` не дублює екран, якщо
  // налаштування вже відкриті там
  const openOutageSettings = () => router.navigate('/outage-settings');

  // Вихід завершує сесію Firebase і Google: `Stack.Protected` сам відкриває
  // `(auth)`. Дані акаунта лишаються на пристрої прихованими (повторний вхід
  // покаже їх одразу), а незбережені без інтернету зміни не блокують вихід —
  // вони відправляться при наступному вході цим акаунтом
  const leave = async () => {
    if (isSigningOut.current) return;
    isSigningOut.current = true;
    try {
      await signOut();
    } finally {
      isSigningOut.current = false;
    }
  };

  const confirmSignOut = () =>
    confirmDestructive({
      title: t.profile.signOutConfirm,
      confirmText: t.profile.signOut,
      cancelText: t.common.cancel,
      onConfirm: leave,
    });

  // Видалення спершу назавжди видаляє всі дані акаунта в хмарі й на пристрої,
  // потім сам акаунт (за потреби спершу просить підтвердити вхід). Без
  // інтернету нічого не видаляється. Закрите вікно провайдера нічого не
  // показує, невдача — системний Alert
  const removeAccount = async () => {
    if (isSigningOut.current) return;
    isSigningOut.current = true;
    try {
      await deleteAccount();
    } catch (error) {
      if (error instanceof AuthError && error.kind === 'cancelled') return;
      Alert.alert(t.profile.deleteFailed, t.profile.deleteFailedMessage, [
        { text: t.common.cancel, style: 'cancel' },
        { text: t.common.retry, onPress: removeAccount },
      ]);
    } finally {
      isSigningOut.current = false;
    }
  };

  const confirmDelete = () =>
    confirmDestructive({
      title: t.profile.deleteConfirm,
      message: t.profile.deleteMessage,
      confirmText: t.profile.deleteAccount,
      cancelText: t.common.cancel,
      onConfirm: removeAccount,
    });

  return (
    <NavigationView
      title={t.profile.title}
      subtitle={t.profile.subtitle}
      barType='purple'
      testID='profile.screen'
      contentInsets={{ bottom: 32 }}
    >
      <VStack spacing={14}>
        {/* Поки дані акаунта не отримані вперше — скелетон; вихід і
            видалення лишаються доступними й без інтернету */}
        {dataStatus === 'loading' && <ProfileHeaderSkeleton />}
        {dataStatus === 'offline' && (
          <AccountDataOffline compact onRetry={retryData} />
        )}
        {dataStatus === 'ready' && (
          <ProfileCard
            name={name}
            email={formatProfileEmail(profile?.email, t)}
            initial={getInitial(profile?.name)}
          />
        )}

        <VStack spacing={8} style={styles.section}>
          <SectionHeader
            title={t.profile.sections.account}
            variant='overline'
          />
          <ListCard>
            <ListRow
              leading={<RowIcon icon='person' background='purpleSoft' />}
              testID='profile.name'
              onPress={openEditName}
            >
              {/* Імʼя видно в картці профілю — тут лише дія, без повтору */}
              <ThemedText font='rowTitle'>{t.profile.editName}</ThemedText>
            </ListRow>
            <SignInMethodRow method={method} />
          </ListCard>
        </VStack>

        <VStack spacing={8} style={styles.section}>
          <SectionHeader
            title={t.profile.sections.notifications}
            variant='overline'
          />
          <ThemedView backgroundColor='surface' style={styles.card}>
            <HStack align='center' spacing={14} style={styles.row}>
              <RowIcon icon='bell' background='powerOnSoft' />
              <VStack spacing={2} style={styles.flex}>
                <ThemedText font='rowTitle'>
                  {t.profile.outageNotifications}
                </ThemedText>
                <ThemedText font='caption' color='muted'>
                  {notifications.enabled
                    ? t.profile.notificationsOn
                    : t.profile.notificationsOff}
                </ThemedText>
              </VStack>
              <Switch
                value={notifications.enabled}
                onValueChange={notifications.setEnabled}
                trackColor={{ true: switchOn }}
                accessibilityLabel={t.profile.outageNotifications}
                testID='profile.notify'
              />
            </HStack>
            {dataStatus === 'ready' && setupStatus !== 'ready' && (
              <>
                <ThemedView backgroundColor='line' style={styles.divider} />
                <OutageSetupNotice
                  message={getOutageSetupMessage(setupStatus, t)}
                  onSetup={openOutageSettings}
                />
              </>
            )}
          </ThemedView>
        </VStack>

        <VStack spacing={8} style={styles.section}>
          <SectionHeader title={t.profile.sections.app} variant='overline' />
          <ListCard>
            <StartTabRow value={startTab} onChange={setStartTab} />
            {quickActionObjects.length > 0 && (
              <QuickActionObjectRow
                objects={quickActionObjects}
                value={quickActionObjectId}
                onChange={(objectId) =>
                  profileRepository
                    .setQuickActionObject(objectId)
                    .catch(() => {})
                }
              />
            )}
            <ListRow
              leading={<RowIcon icon='contrast' background='purpleSoft' />}
              trailing={
                <ThemedText style={styles.valueWide} numberOfLines={1}>
                  {t.theme.options[theme]}
                </ThemedText>
              }
              testID='profile.theme'
              onPress={() => router.push('/profile/theme')}
            >
              <ThemedText font='rowTitle'>{t.profile.theme}</ThemedText>
            </ListRow>
            <ListRow
              leading={<RowIcon icon='network' background='blueSoft' />}
              trailing={
                <ThemedText style={styles.valueWide} numberOfLines={1}>
                  {languagePreference === 'system'
                    ? t.language.system
                    : LANGUAGE_NAMES[languagePreference]}
                </ThemedText>
              }
              testID='profile.language'
              onPress={() => router.push('/profile/language')}
            >
              <ThemedText font='rowTitle'>{t.profile.language}</ThemedText>
            </ListRow>
          </ListCard>
        </VStack>

        <VStack spacing={8} style={styles.section}>
          <SectionHeader
            title={t.profile.sections.documents}
            variant='overline'
          />
          <ListCard>
            <ListRow
              leading={<RowIcon icon='shield' />}
              testID='profile.privacy'
              onPress={() => router.push('/profile/privacy')}
            >
              <ThemedText font='rowTitle'>{t.profile.privacy}</ThemedText>
              <ThemedText font='caption' color='muted'>
                {t.profile.privacyHint}
              </ThemedText>
            </ListRow>
            <ListRow
              leading={<RowIcon icon='document' />}
              testID='profile.terms'
              onPress={() => router.push('/profile/terms')}
            >
              <ThemedText font='rowTitle'>{t.profile.terms}</ThemedText>
              <ThemedText font='caption' color='muted'>
                {t.profile.termsHint}
              </ThemedText>
            </ListRow>
          </ListCard>
        </VStack>

        <ListCard style={styles.accountActions}>
          <ListRow
            leading={<RowIcon icon='signOut' background='surface2' />}
            showsChevron={false}
            testID='profile.signOut'
            onPress={confirmSignOut}
          >
            <ThemedText font='rowTitle'>{t.profile.signOut}</ThemedText>
          </ListRow>
        </ListCard>

        <ListCard>
          <ListRow
            leading={<RowIcon icon='trash' background='coralSoft' />}
            showsChevron={false}
            testID='profile.delete'
            onPress={confirmDelete}
          >
            <ThemedText font='rowTitle' color='coral'>
              {t.profile.deleteAccount}
            </ThemedText>
          </ListRow>
        </ListCard>

        {version && (
          <ThemedText
            font='footnote'
            color='muted'
            style={styles.version}
            testID='profile.version'
          >
            {`${t.profile.version(version)}${build ? ` (${build})` : ''}`}
          </ThemedText>
        )}
      </VStack>
    </NavigationView>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 6,
  },
  // Разом із відступом між блоками (14) дає 40 — вдвічі більше, ніж між
  // розділами, щоб «Вийти» і «Видалити акаунт» не плуталися з документами
  accountActions: {
    marginTop: 26,
  },
  card: {
    borderRadius: 22,
    borderCurve: 'continuous',
  },
  row: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 64,
  },
  flex: {
    flex: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 16,
  },
  valueWide: {
    maxWidth: 140,
    fontSize: 15,
  },
  version: {
    textAlign: 'center',
  },
});
