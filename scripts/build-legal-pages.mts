// Генерує статичні сторінки для GitHub Pages з src/constants/legal.ts двома мовами:
// англійська — legal/index.html (підтримка), legal/privacy.html, legal/terms.html;
// українська — те саме в legal/uk/. Перед записом звіряє структуру документів мов.
// Запуск: npm run legal:build (Node 23.6+ запускає TS без збірки)
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LEGAL_APP_NAME,
  LEGAL_DEVELOPER,
  LEGAL_SITE_URL,
  legalContent,
  type LegalDocumentContent,
  type LegalLanguage,
  type LegalSiteContent,
} from '../src/constants/legal.ts';
import { colors } from '../src/constants/colors.ts';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'legal');

const escape = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Екранує текст і робить посилання з URL та email
const rich = (text: string) =>
  escape(text)
    .replace(
      /https?:\/\/[^\s)]+[^\s).,;]/g,
      (url) => `<a href="${url}" rel="noopener">${url}</a>`,
    )
    .replace(
      /[\w.+-]+@[\w-]+\.[\w.-]*\w/g,
      (email) => `<a href="mailto:${email}">${email}</a>`,
    );

const STYLE = `
:root {
  color-scheme: light dark;
  --bg: #f4f5fa; --surface: #ffffff; --text: #14213a; --muted: #5b6478;
  --accent: #6b4fd8; --accent-soft: #ece8fb; --hero: #14213a; --line: #e3e5ee;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0d1424; --surface: #18213a; --text: #eef1f8; --muted: #a3abc0;
    --accent: #b7a6ff; --accent-soft: #2b2650; --hero: #0a1020; --line: #28324d;
  }
}
* { box-sizing: border-box; }
body {
  margin: 0; background: var(--bg); color: var(--text);
  font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  -webkit-text-size-adjust: 100%;
}
header { background: var(--hero); color: #fff; padding: 40px 20px 72px; }
header .wrap { max-width: 760px; margin: 0 auto; }
.app { margin: 0 0 8px; font-size: 14px; letter-spacing: .08em; text-transform: uppercase; opacity: .7; }
.app a { color: inherit; text-decoration: none; }
.top { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; margin: 0 0 8px; }
.top .app { margin: 0; }
.lang { display: flex; gap: 16px; margin: 0; font-size: 15px; font-weight: 600; }
.lang span { opacity: .55; }
.lang a { color: inherit; }
h1 { margin: 0; font-size: clamp(28px, 6vw, 40px); line-height: 1.15; }
main { max-width: 760px; margin: -48px auto 0; padding: 0 16px 48px; }
.card { background: var(--surface); border-radius: 22px; padding: 28px 24px; box-shadow: 0 8px 30px rgba(20, 33, 58, .08); }
.badge { display: inline-block; background: var(--accent-soft); color: var(--accent); font-weight: 600; font-size: 14px; border-radius: 999px; padding: 4px 12px; }
.intro { color: var(--muted); margin: 16px 0 8px; }
h2 { font-size: 19px; margin: 28px 0 8px; line-height: 1.3; }
p, li { color: var(--muted); }
p { margin: 0 0 8px; }
ul { margin: 0; padding-left: 22px; }
li { margin: 6px 0; }
a { color: var(--accent); overflow-wrap: anywhere; }
nav { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-top: 24px; font-size: 15px; }
footer { text-align: center; color: var(--muted); font-size: 13px; margin-top: 24px; }
.links { list-style: none; padding: 0; margin: 16px 0 0; }
.links li { margin: 0; border-top: 1px solid var(--line); }
.links a { display: block; padding: 14px 0; font-weight: 600; text-decoration: none; }
`;

// Режим застосунку (?embed=1&theme=light|dark): екран документа показує сторінку
// у WebView під своїм навбаром — без шапки, навігації й футера сайту, з прозорим
// фоном і кольорами застосунку. Контракт — specs/015-legal-web-pages/contracts/embed-page.md
const EMBED_SCRIPT = `(function () {
  var params = new URLSearchParams(location.search);
  if (params.get('embed') !== '1') return;
  var root = document.documentElement;
  root.setAttribute('data-embed', '');
  root.setAttribute('data-theme', params.get('theme') === 'dark' ? 'dark' : 'light');
})();`;

const embedPalette = (palette: (typeof colors)['light']) =>
  `--surface: ${palette.surface}; --text: ${palette.ink}; --muted: ${palette.muted}; ` +
  `--line: ${palette.line}; --accent-soft: ${palette.purpleSoft}; --accent: ${palette.purpleInk};`;

// @supports нижче — лише iOS (WebKit з touch-callout): база — Dynamic Type
// (17 pt за стандартного розміру), текст — 15/17 від неї. Коментар поза CSS,
// щоб у HTML англійських сторінок не було українського тексту.
const EMBED_STYLE = `
:root[data-embed][data-theme=light] { color-scheme: light; ${embedPalette(colors.light)} }
:root[data-embed][data-theme=dark] { color-scheme: dark; ${embedPalette(colors.dark)} }
[data-embed] body { background: transparent; font-size: 15px; line-height: 24px; }
[data-embed] header, [data-embed] nav, [data-embed] footer { display: none; }
[data-embed] main { max-width: none; margin: 0; padding: 0; }
[data-embed] .card { box-shadow: none; border-radius: 22px; padding: 22px 20px; }
[data-embed] .badge { font-size: 12px; line-height: 16px; padding: 4px 10px; }
[data-embed] .intro { margin: 12px 0 0; }
[data-embed] h2 { font-size: 1.133em; line-height: 1.3; margin: 18px 0 12px; }
[data-embed] li { margin: 0 0 12px; }
@supports (font: -apple-system-body) and (-webkit-touch-callout: none) {
  :root[data-embed] { font: -apple-system-body; }
  [data-embed] body { font-size: 0.882rem; line-height: 1.6; }
}
`;

type PageFile = 'index.html' | 'privacy.html' | 'terms.html';

type Page = {
  file: PageFile;
  title: string;
  body: string;
  description: string;
  embed?: boolean;
};

const LANGUAGES: LegalLanguage[] = ['en', 'uk'];
// Мова кореня сайту; решта — у підкаталозі з кодом мови
const ROOT_LANGUAGE: LegalLanguage = 'en';

const languageDir = (language: LegalLanguage) =>
  language === ROOT_LANGUAGE ? '' : `${language}/`;

// Адреса сторінки на опублікованому сайті (для hreflang); підтримка — корінь каталогу
const siteUrl = (language: LegalLanguage, file: PageFile) =>
  `${LEGAL_SITE_URL}/${languageDir(language)}${file === 'index.html' ? '' : file}`;

const alternates = (file: PageFile) =>
  [
    ...LANGUAGES.map(
      (language) =>
        `<link rel="alternate" hreflang="${language}" href="${siteUrl(language, file)}">`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${siteUrl(ROOT_LANGUAGE, file)}">`,
  ].join('\n');

const layout = (
  content: LegalSiteContent,
  { file, title, body, description, embed }: Page,
) => `<!doctype html>
<html lang="${content.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(title)} — ${LEGAL_APP_NAME}</title>
<meta name="description" content="${escape(description)}">
${alternates(file)}
${embed ? `<script>${EMBED_SCRIPT}</script>\n` : ''}<style>${STYLE}${embed ? EMBED_STYLE : ''}</style>
</head>
<body>
${body}
<footer>© ${new Date().getFullYear()} ${escape(LEGAL_DEVELOPER)}</footer>
</body>
</html>
`;

// Перемикач мови: та сама сторінка іншою мовою, поточна мова — текстом.
// Лише посилання, без перенаправлень; у режимі embed прихований разом із шапкою
const languageSwitch = (current: LegalLanguage, file: PageFile) => {
  const items = LANGUAGES.map((language) => {
    const { languageName } = legalContent[language];
    if (language === current) {
      return `<span aria-current="true">${escape(languageName)}</span>`;
    }
    // Шлях від каталогу поточної мови до кореня сайту
    const toRoot = languageDir(current) ? '../' : '';
    return `<a href="${toRoot}${languageDir(language)}${file}" hreflang="${language}" lang="${language}">${escape(languageName)}</a>`;
  });
  return `<p class="lang">${items.join('')}</p>`;
};

const header = (
  content: LegalSiteContent,
  file: PageFile,
  title: string,
  appLink: boolean,
) => {
  const app = appLink
    ? `<a href="index.html">${LEGAL_APP_NAME}</a>`
    : LEGAL_APP_NAME;
  return `<header><div class="wrap">
<div class="top">
<p class="app">${app}</p>
${languageSwitch(content.language, file)}
</div>
<h1>${escape(title)}</h1>
</div></header>`;
};

const nav = ({ support, privacy, terms }: LegalSiteContent) => `<nav>
  <a href="index.html">${escape(support.title)}</a>
  <a href="privacy.html">${escape(privacy.title)}</a>
  <a href="terms.html">${escape(terms.title)}</a>
</nav>`;

const documentPage = (
  content: LegalSiteContent,
  file: PageFile,
  doc: LegalDocumentContent,
  description: string,
): Page => {
  const sections = doc.sections
    .map((section) => {
      const body = section.body ? `<p>${rich(section.body)}</p>` : '';
      const items = section.items
        ? `<ul>${section.items.map((item) => `<li>${rich(item)}</li>`).join('')}</ul>`
        : '';
      return `<section>
<h2>${escape(section.title)}</h2>
${body}${items}
</section>`;
    })
    .join('\n');

  return {
    file,
    title: doc.title,
    description,
    embed: true,
    body: `${header(content, file, doc.title, true)}
<main>
<article class="card">
<span class="badge">${escape(doc.badge)}</span>
<p class="intro">${rich(doc.intro)}</p>
${sections}
${nav(content)}
</article>
</main>`,
  };
};

const supportPage = (content: LegalSiteContent): Page => {
  const { support, privacy, terms } = content;
  return {
    file: 'index.html',
    title: support.title,
    description: content.descriptions.support,
    body: `${header(content, 'index.html', support.title, false)}
<main>
<article class="card">
<p class="intro">${rich(support.intro)}</p>
<h2>${escape(support.contactTitle)}</h2>
<p>${rich(support.contactBody)}</p>
<h2>${escape(support.deleteTitle)}</h2>
<p>${rich(support.deleteBody)}</p>
<h2>${escape(support.documentsTitle)}</h2>
<ul class="links">
<li><a href="privacy.html">${escape(privacy.title)}</a></li>
<li><a href="terms.html">${escape(terms.title)}</a></li>
</ul>
</article>
</main>`,
  };
};

const pagesFor = (content: LegalSiteContent) => [
  supportPage(content),
  documentPage(
    content,
    'privacy.html',
    content.privacy,
    content.descriptions.privacy,
  ),
  documentPage(
    content,
    'terms.html',
    content.terms,
    content.descriptions.terms,
  ),
];

// Мовні версії документа мають однакову структуру: та сама кількість розділів,
// у кожному розділі — однакова наявність body і кількість пунктів
const structureErrors = (): string[] => {
  const errors: string[] = [];
  const [base, ...others] = LANGUAGES;
  for (const key of ['privacy', 'terms'] as const) {
    const reference = legalContent[base][key];
    for (const language of others) {
      const doc = legalContent[language][key];
      const where = `${key} (${base} ↔ ${language})`;
      if (doc.sections.length !== reference.sections.length) {
        errors.push(
          `${where}: розділів ${reference.sections.length} ↔ ${doc.sections.length}`,
        );
        continue;
      }
      doc.sections.forEach((section, index) => {
        const expected = reference.sections[index];
        const number = `розділ ${index + 1}`;
        if (Boolean(section.body) !== Boolean(expected.body)) {
          errors.push(`${where}, ${number}: body є лише в одній мові`);
        }
        const count = section.items?.length ?? 0;
        const expectedCount = expected.items?.length ?? 0;
        if (count !== expectedCount) {
          errors.push(
            `${where}, ${number}: пунктів ${expectedCount} ↔ ${count}`,
          );
        }
      });
    }
  }
  return errors;
};

const errors = structureErrors();
if (errors.length > 0) {
  console.error('Структура мовних версій не збігається, legal/ не змінено:');
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
// .nojekyll — GitHub Pages віддає файли як є, без обробки Jekyll
writeFileSync(join(outDir, '.nojekyll'), '');
for (const language of LANGUAGES) {
  const content = legalContent[language];
  const dir = languageDir(language);
  mkdirSync(join(outDir, dir), { recursive: true });
  for (const page of pagesFor(content)) {
    writeFileSync(join(outDir, dir, page.file), layout(content, page));
    console.log(`legal/${dir}${page.file}`);
  }
}
