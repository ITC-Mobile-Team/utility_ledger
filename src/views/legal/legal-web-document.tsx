import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import WebView, {
  type WebViewMessageEvent,
  type WebViewNavigation,
} from 'react-native-webview';
import { ActionButton, NavigationView, ThemedText, VStack } from '@/components';
import {
  legalPageTitle,
  legalPageUrl,
  type LegalPageId,
} from '@/constants/legal';
import { useThemeColor } from '@/hooks/use-theme-colors';
import { useI18n } from '@/i18n';
import {
  buildEmbedUrl,
  HEIGHT_SCRIPT,
  type LegalColorScheme,
  parseHeightMessage,
  themeScript,
} from './legal-web-script';
import { useLegalLanguage } from './use-legal-language';

// Без відповіді за цей час — помилка з повтором (SC-003)
const LOAD_TIMEOUT_MS = 10_000;
// Висота блоку стану (завантаження, помилка), поки сторінки ще немає
const STATE_MIN_HEIGHT = 360;

type Status = 'loading' | 'ready' | 'error';

type LegalWebDocumentProps = {
  page: LegalPageId;
  // Корінь екрана: `privacy.screen` → похідні `privacy.loading`, `.web`, `.error`, `.retry`
  testID: string;
};

// Адреса без параметрів і якоря: так порівнюємо, чи запит — сам документ
const stripQuery = (url: string) => url.split(/[?#]/)[0];

// Екран документа: опублікована сторінка (режим embed) у WebView під навбаром.
// Патерн — docs/patterns/web-documents.md
export function LegalWebDocument({ page, testID }: LegalWebDocumentProps) {
  const router = useRouter();
  const { t } = useI18n();
  // Документ, навбар і стани — мовою застосунку (FR-011)
  const language = useLegalLanguage();
  const title = legalPageTitle(page, language);
  const url = legalPageUrl(page, language);
  const base = testID.replace(/\.screen$/, '');
  const scheme: LegalColorScheme =
    useColorScheme() === 'dark' ? 'dark' : 'light';
  const muted = useThemeColor('muted');
  const webViewRef = useRef<WebView<object>>(null);
  // Кожна спроба — новий WebView: тема береться на момент завантаження
  const [attempt, setAttempt] = useState({ key: 0, scheme });
  const [hasFailed, setFailed] = useState(false);
  const [height, setHeight] = useState(1);
  const [isLoaded, setLoaded] = useState(false);
  // Готово, коли сторінка завантажилась і повідомила висоту
  const status: Status = hasFailed
    ? 'error'
    : isLoaded && height > 1
      ? 'ready'
      : 'loading';
  // Тема, яку зараз показує сторінка (змінюється без перезавантаження)
  const shownScheme = useRef(scheme);

  // WebView на web немає — документ відкривається в новій вкладці
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    openBrowserAsync(url);
    if (router.canGoBack()) router.back();
  }, [url, router]);

  // Тайм-аут спроби: таймер знімається при готовності, помилці й виході з екрана
  useEffect(() => {
    if (status !== 'loading') return;
    const timer = setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [status, attempt.key]);

  // Зміна теми застосунку, поки сторінка відкрита
  useEffect(() => {
    if (status !== 'ready' || shownScheme.current === scheme) return;
    shownScheme.current = scheme;
    webViewRef.current?.injectJavaScript(themeScript(scheme));
  }, [scheme, status]);

  const retry = useCallback(() => {
    shownScheme.current = scheme;
    setAttempt((current) => ({ key: current.key + 1, scheme }));
    setHeight(1);
    setLoaded(false);
    setFailed(false);
  }, [scheme]);

  const onMessage = useCallback((event: WebViewMessageEvent) => {
    const value = parseHeightMessage(event.nativeEvent.data);
    if (value === null) return;
    setHeight((current) => (Math.abs(current - value) > 1 ? value : current));
  }, []);

  // Помилка після показу сторінки (догрузка) екран не змінює
  const failLoad = useCallback(() => {
    if (status === 'loading') setFailed(true);
  }, [status]);

  // Екран показує лише свій документ; посилання — у браузерне вікно чи систему
  const onShouldStartLoadWithRequest = useCallback(
    (request: WebViewNavigation) => {
      const target = request.url;
      if (stripQuery(target) === stripQuery(url)) return true;
      if (target.startsWith('mailto:')) {
        Linking.openURL(target).catch(() => {});
      } else if (/^https?:/.test(target)) {
        openBrowserAsync(target);
      } else {
        // Без canOpenURL: на iOS він повертає false для tel:/sms: без
        // LSApplicationQueriesSchemes, і посилання мовчки ігнорувалось
        Linking.openURL(target).catch(() => {});
      }
      return false;
    },
    [url],
  );

  return (
    <NavigationView
      type='short'
      title={title}
      barType='purple'
      contentInsets={{ bottom: 34 }}
      testID={testID}
    >
      {status === 'loading' && (
        <View style={styles.state} testID={`${base}.loading`}>
          <ActivityIndicator color={muted} />
        </View>
      )}

      {status === 'error' && (
        <VStack
          spacing={20}
          align='stretch'
          style={styles.state}
          testID={`${base}.error`}
        >
          <VStack spacing={10} align='stretch'>
            <ThemedText font='heading' align='center'>
              {t.legal.loadFailed}
            </ThemedText>
            <ThemedText color='muted' align='center'>
              {t.legal.loadFailedMessage}
            </ThemedText>
          </VStack>
          <ActionButton
            title={t.common.retry}
            testID={`${base}.retry`}
            onPress={retry}
          />
        </VStack>
      )}

      {Platform.OS !== 'web' && status !== 'error' && (
        // <object>: типовий параметр класу — undefined, і пропси стають never
        <WebView<object>
          key={attempt.key}
          ref={webViewRef}
          source={{ uri: buildEmbedUrl(url, attempt.scheme) }}
          injectedJavaScript={HEIGHT_SCRIPT}
          onMessage={onMessage}
          onLoadEnd={() => setLoaded(true)}
          onError={failLoad}
          onHttpError={(event) => {
            if (event.nativeEvent.statusCode >= 400) failLoad();
          }}
          onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
          // Без мережі — лише помилка, ніяких раніше завантажених версій (FR-005)
          cacheEnabled={false}
          cacheMode='LOAD_NO_CACHE'
          scrollEnabled={false}
          bounces={false}
          // Масивом, не рядком: WebView.ios сам обгортає рядок у масив, а на Android
          // рядок доходить до C++-розбору маски й застосунок падає (signal 6)
          dataDetectorTypes={['none']}
          allowsLinkPreview={false}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          testID={`${base}.web`}
          style={[styles.web, { height, opacity: status === 'ready' ? 1 : 0 }]}
        />
      )}
    </NavigationView>
  );
}

const styles = StyleSheet.create({
  state: {
    minHeight: STATE_MIN_HEIGHT,
    justifyContent: 'center',
  },
  web: {
    backgroundColor: 'transparent',
  },
});
