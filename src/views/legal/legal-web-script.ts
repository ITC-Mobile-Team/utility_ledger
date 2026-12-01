// Звʼязок екрана документа з опублікованою сторінкою: URL режиму embed,
// скрипти для WebView і розбір повідомлень сторінки.
// Контракт — specs/015-legal-web-pages/contracts/embed-page.md

export type LegalColorScheme = 'light' | 'dark';

// Сторінка в режимі застосунку: без шапки, навігації й футера сайту, у темі застосунку
export function buildEmbedUrl(url: string, scheme: LegalColorScheme) {
  return `${url}?embed=1&theme=${scheme}`;
}

// Шле висоту документа при завантаженні і щоразу, коли вона змінюється:
// WebView без власного скролу лежить у скролі NavigationView і бере висоту звідси
export const HEIGHT_SCRIPT = `(function () {
  var last = 0;
  function post() {
    var value = Math.ceil(document.documentElement.scrollHeight);
    if (value === last || !window.ReactNativeWebView) return;
    last = value;
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'height', value: value }));
  }
  post();
  if (window.ResizeObserver) new ResizeObserver(post).observe(document.documentElement);
  window.addEventListener('load', post);
})();
true;`;

// Зміна теми без перезавантаження сторінки
export function themeScript(scheme: LegalColorScheme) {
  return `document.documentElement.setAttribute('data-theme', '${scheme}');true;`;
}

// Невідомі чи непарсувані повідомлення ігноруються
export function parseHeightMessage(data: string): number | null {
  try {
    const message: unknown = JSON.parse(data);
    if (
      typeof message === 'object' &&
      message !== null &&
      'type' in message &&
      message.type === 'height' &&
      'value' in message &&
      typeof message.value === 'number' &&
      message.value > 0
    ) {
      return message.value;
    }
  } catch {
    // не JSON — не наше повідомлення
  }
  return null;
}
