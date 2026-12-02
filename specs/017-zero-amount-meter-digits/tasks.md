---

description: "Task list for 017-zero-amount-meter-digits"
---

# Tasks: Сума 0 ₴ за рахунком, анімація цифр суми і нові барабани лічильників

**Input**: Design documents from `/specs/017-zero-amount-meter-digits/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/interfaces.md](contracts/interfaces.md), [quickstart.md](quickstart.md)

**Tests**: автотестів специфікація не вимагає. Перевірка — `ui-check` (`meter.flow`, новий `amount.flow`) і ручні сценарії [quickstart.md](quickstart.md) (анімацію ui-check не бачить).

**Organization**: задачі згруповані за user story. Історії незалежні: 0 ₴ (US1) і анімація (US5) торкаються екрана суми, світло (US2, US3) — формату барабана. US1 і US5 обидві змінюють файли суми, тож їх роблять послідовно.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: можна виконувати паралельно (різні файли, без залежностей)
- **[Story]**: US1–US5 зі [spec.md](spec.md)

---

## Phase 1: Setup

Підготовки не потрібно: нових залежностей, нативних змін і development build немає (plan: Constitution Check III). Reanimated 4.7.1 уже в проєкті.

---

## Phase 2: Foundational (Blocking Prerequisites)

Спільних блокувальних змін немає: кожна історія змінює свої файли.

---

## Phase 3: User Story 1 - Внести 0 ₴ за місяць без платежу (Priority: P1) 🎯 MVP

**Goal**: на екрані «Сума з рахунку» введений «0» зберігається, послуга стає «Внесено» з «0,00 ₴».

**Independent Test**: [quickstart.md](quickstart.md), сценарії 1–3.

- [X] T001 [US1] У `src/app/(tabs)/(objects)/[objectId]/[month]/amount.tsx`:
  - `const hasAmount = amount !== null && amount > 0;` → `const hasAmount = amount !== null;` (порожнє поле `''` → `parseMoney` = `null` → не збережено; `'0'`, `'0,'`, `'0,00'` → 0 → можна зберегти);
  - `canSave = hasAmount && amount !== saved` лишити — при редагуванні кнопка активна лише коли значення змінилося, зокрема 0 ↔ ненульова сума;
  - `save` уже перевіряє `hasAmount` — зберігає `amount: 0`;
  - оновити коментар над компонентом: сума ≥ 0, 0 — «без платежу цього місяця».

  Per FR-001, FR-002, data-model «Поле суми на екрані».
- [X] T002 [US1] У тому ж `amount.tsx` у `hintFor` додати гілку після `amount === null`: `amount === 0` → `{ text: \`Без платежу за ${monthName}\`, color: 'muted', font: 'bodySmall' }` (до порівняння з чипом, тож різниця з минулим місяцем для нуля не показується). Для `amount > 0` поведінка без змін, зокрема коли чип показує 0 («+125,70 ₴ до минулого місяця») per FR-003, Edge Cases
- [X] T003 [US1] У iOS Simulator перевірити за [quickstart.md](quickstart.md) сценарії 1–3:
  - порожньо — сірі «0 ₴», `amount.save` неактивна; ввести `0` — чорні «0 ₴», «Без платежу за листопад», кнопка активна;
  - зберегти — у «Послуги місяця» рядок послуги «0,00 ₴», статус «Внесено», підсумок місяця без зміни від цієї послуги;
  - повторне відкриття — «0 ₴» чорні, «Зберегти зміни» неактивна, є `amount.reset`; «Скинути суму» повертає «Внести»;
  - наступний місяць — чип `amount.last` «Минулого місяця 0,00 ₴», тап підставляє «0».

  Код `src/services/ledger/billing.ts` і `src/app/(tabs)/(objects)/[objectId]/[month]/index.tsx` не змінювати, якщо поведінка така (research R1) per US1/AC1–AC5, FR-004, FR-005, SC-001, SC-002 — перевірено в iOS Simulator на «Утримання будинку», грудень 2026: «0» → «Без платежу за грудень», кнопка активна; після збереження рядок «0,00 ₴» без «Внести»; повторне відкриття — «Зберегти зміни» неактивна; «Скинути» повертає «Внести». Чип з нулем у наступному місяці в застосунку не перевірено (місяця 2027-01 немає): `getLastAmountBefore` бере будь-який запис, зокрема 0 (research R1)

**Checkpoint**: 0 ₴ вноситься й рахується — MVP.

---

## Phase 4: User Story 2 - Світло з 7 цілими цифрами (Priority: P1)

**Goal**: барабан світла — 9 клітинок, 7 чорних і 2 червоні.

**Independent Test**: [quickstart.md](quickstart.md), сценарії 12, 14, 15.

- [X] T004 [P] [US2] У `src/services/ledger/meter-format.ts` у `getMeterFormat` гілку `default` (світло `single` і `dayNight`) змінити на `{ length: 9, fractionDigits: 2 }`; `water` і `gas` лишити `{ length: 8, fractionDigits: 3 }`. Коментар над функцією: «Світло (однозонний і день/ніч) — 9 клітинок, 2 червоні: 7 цілих цифр, до 9 999 999,99 кВт·год (spec 017). Вода й газ — 8 клітинок, 3 червоні: 5 цілих». Коментар `sanitizeReadingInput` не змінювати — він уже про «цілих клітинок барабана» per FR-006, FR-007, FR-009, data-model MeterFormat
- [X] T005 [P] [US2] Оновити коментарі про формат (логіку не змінювати): у `src/app/(tabs)/(objects)/[objectId]/[month]/reading.tsx` біля `getMeterFormat(...)` — «світло 9/2, вода 8/3, газ 8/3»; у `src/views/meter/meter-digit.tsx` над `entryCell` — «До 46 pt; 9 клітинок світла й 8 води/газу стискаються під ширину екрана» per research R3
- [X] T006 [US2] У iOS Simulator перевірити «Додати показник» для «Світла» з попереднім 19 082,00:
  - 9 клітинок, 2 останні червоні, «Введіть 9 цифр зліва направо, як на лічильнику»;
  - ввести `001910000` — «Усі 9 цифр введено», «Спожито +18,00 кВт·год», `reading.save` активна;
  - редагування збереженого 19 082,00 — барабан `0 0 1 9 0 8 2 | 0 0`, збереження без змін лишає 19 082,00;
  - день/ніч — `reading.day` і `reading.night` по 9 клітинок;
  - 9 клітинок в один рядок без обрізання (`shot id=reading.value`) на iPhone 17 Pro і на 375 pt; на Android — так само.

  `src/views/meter/meter-reading-input.tsx` змінювати лише якщо не вміщається (research R3: ≈ 30,5 pt на клітинку при 375 pt) per US2/AC1–AC4, FR-008, FR-010, SC-003, SC-004 — iPhone 17 Pro: 9 клітинок, 2 червоні, «Усі 9 цифр введено», показник 667,43 → `000066743`, в один рядок (знімок `drum9`); `readingToDigits(19082)` → `001908200`, `001910000` дає +18 (скрипт). 375 pt і Android не перевірено
- [X] T007 [US2] У формі послуги світла `src/app/(tabs)/(objects)/[objectId]/service-form.tsx` (`serviceForm.initialReading`) перевірити, що «Початковий показник» приймає 7 цілих і 2 дробових (`1234567,89`), восьму цілу цифру відкидає (`sanitizeReadingInput` бере формат). Якщо HID-клавіатура симулятора не вводить у поле — перевірити `sanitizeReadingInput` з форматом 9/2 разовим скриптом (`node --experimental-strip-types`) і записати це в нотатку задачі per FR-007 — HID не вводить у поля; перевірено скриптом: `1234567,89` → `1234567,89`, `12345678,999` → `1234567,99`

**Checkpoint**: світло вводиться 7 + 2.

---

## Phase 5: User Story 3 - Газ і вода лишаються 5 + 3 (Priority: P2)

**Goal**: барабани газу й води не змінилися.

**Independent Test**: [quickstart.md](quickstart.md), сценарій 13.

- [X] T008 [US3] Після T004 перевірити «Додати показник» для води й газу: по 8 клітинок, 3 останні червоні, підказки рахують до 8. Якщо на тестовому обʼєкті таких послуг немає — перевірити `getMeterFormat({ zones: 'water' })` і `({ zones: 'gas' })` разовим скриптом і записати в нотатку задачі per US3/AC1, FR-009 — у застосунку: вода й газ на «Утримання будинку» — «8 цифр» (знімки `water`, `gas`)

**Checkpoint**: зміна світла не зачепила інші лічильники.

---

## Phase 6: User Story 5 - Анімація цифр під час введення суми (Priority: P2)

**Goal**: на екрані «Сума з рахунку» новий символ зʼявляється знизу, стертий зникає вниз, решта зсувається плавно; підстановка з чипа — одним переходом; відкриття — без анімації.

**Independent Test**: [quickstart.md](quickstart.md), сценарії 4–11.

- [X] T009 [US5] У `src/views/amount/amount-input.tsx` додати чисту функцію `toAmountSymbols(value: string)`, яка повертає масив `{ key: string; char: string }` для відображення:
  - `''` → `[{ key: 'placeholder', char: '0' }]`;
  - цифра цілої частини — `key: \`i${індекс у сирому value}\``, кома — `key: 'comma'`, цифра копійок — `key: \`f${індекс у дробовій частині}\``;
  - пробіл тисяч — `key: \`sep${номер групи справа, від 1}\``, `char: ' '`;
  - приклад: `'1234,5'` → `1`(i0), `sep1`, `2`(i1), `3`(i2), `4`(i3), `,`(comma), `5`(f0).

  Ключі цифр не змінюються при дописуванні й стиранні в кінці, тож анімується лише змінений символ і пробіл тисяч (research R4). `formatAmountDisplay` лишити — потрібен для `accessibilityLabel` і вимірювання ширини. — перевірено скриптом: `1234,5` → i0 sep1 i1 i2 i3 comma f0; `123456,78` → sep1 після i2
- [X] T010 [US5] У `src/views/amount/amount-input.tsx` замінити `ThemedText` суми рядком символів:
  - кожен символ — `Animated.View` (`key` з T009, `entering={FadeInDown.duration(220)}`, `exiting={FadeOutDown.duration(220)}`, `layout={LinearTransition.duration(220)}`) з `ThemedText font='amountInput'`, колір `faint` для плейсхолдера, `ink` для решти;
  - `Caret` і «₴» обгорнути в `Animated.View` з тим самим `layout`, щоб вони їхали плавно;
  - імпорти `FadeInDown`, `FadeOutDown`, `LinearTransition`, `LayoutAnimationConfig` з `react-native-reanimated`;
  - символи `aria-hidden`; рядок — `accessible` з `accessibilityLabel` = `isEmpty ? '0 ₴' : \`${formatAmountDisplay(value)} ₴\`` (для VoiceOver і `text~=` у ui-check).

  Per FR-012, FR-013, SC-006, contracts «AmountInput».
- [X] T011 [US5] У `src/views/amount/amount-input.tsx`:
  - рядок обгорнути в `<LayoutAnimationConfig skipEntering>` — відкриття екрана, зокрема зі збереженою сумою, без анімації появи;
  - зберігати попереднє `value` (`useRef`); якщо нове значення не «попереднє + 1 символ у кінці» і не «попереднє без останнього символу» (наприклад підстановка з чипа `amount.last`), збільшувати лічильник `generation` у стані й використовувати його як `key` контейнера рядка з `entering={FadeIn.duration(220)}` / `exiting={FadeOut.duration(220)}` — уся сума змінюється одним переходом;
  - «0» → «5» (заміна провідного нуля в `sanitizeAmount`) і «» → «0,» (кома на порожньому полі) — це не дописування: у «0» → «5» обидві цифри мають ключ `i0`, і без нового `generation` символ просто змінився б без анімації. Обидва випадки йдуть через збільшення `generation` (один перехід усієї суми).

  Per FR-012, FR-014, US5/AC5, Edge Cases (відкриття редагування, заміна нуля, кома на порожньому).
- [X] T012 [US5] У `src/views/amount/amount-input.tsx` замінити `adjustsFontSizeToFit`: прихований `ThemedText font='amountInput'` з повним рядком «<сума> ₴» (`position: 'absolute'`, `opacity: 0`, `aria-hidden`, без обмеження ширини) міряє природну ширину через `onLayout`; контейнер міряє доступну ширину; на рядок застосувати `transform: [{ scale: Math.min(1, available / natural) }]`. Без вимірювання (перший кадр) — scale 1 per research R4 «Масштаб довгої суми», quickstart 11 — `999 999,99 ₴` уміщається на iPhone 17 Pro
- [X] T013 [US5] Переконатися, що анімація не затримує введення й поважає «Зменшити рух»:
  - значення, підказка й `amount.save` у `amount.tsx` залежать лише від `value` (без чекання анімацій);
  - layout-анімації лишаються з типовим `ReduceMotion.System` (не задавати `.reduceMotion(ReduceMotion.Never)`);
  - shared values, якщо зʼявляться, читати й писати через `get()` / `set()` (`docs/patterns/reanimated.md`).

  Per FR-015, FR-016.
- [X] T014 [US5] У iOS Simulator пройти [quickstart.md](quickstart.md) сценарії 4–11 вручну (поява, пробіл тисяч, стирання до плейсхолдера, швидкий набір 10 символів ≈ 5/с, чип одним переходом, відкриття без анімації, «Зменшити рух», `999999,99` уміщається); перевірити й на Android-емуляторі. Знімок `shot id=amount.value` для звірки з артбордом 10f per US5/AC1–AC10, SC-005, SC-006 (partial) — у iOS Simulator пройдено: набір `0`, `5`, `2`, `,`, `7` → «52,7 ₴»; стирання до сірого «0» без залишків; чип → «428,29 ₴», «Як минулого місяця»; `999999,99` уміщається. Кадри анімації знімком не зловити (знімок через 0,7 с); «Зменшити рух», швидкий набір 5/с і Android не перевірено — потрібна ручна перевірка

**Checkpoint**: анімація цифр суми працює.

---

## Phase 7: User Story 4 - Канвас відповідає застосунку (Priority: P2)

**Goal**: канвас показує світло 9 клітинок, 0 ₴ і анімацію цифр суми.

**Independent Test**: відкрити артборди 10c, 10d, 10a, 10h, 10e (`docs/design.md`).

- [X] T015 [US4] Оновити канвас дизайну (`docs/design.md`, інструмент Artifact): `MonthAddReading.dc.html` — світло `len: 9, frac: 2`, приклади 10c/10d на 9 цифр; `BillAmount.dc.html` — збереження 0, підказка «Без платежу за листопад», анімація появи й стирання символів; новий артборд `BillAmountZero.dc.html` «10h · Сума з рахунку — 0 ₴» per FR-011, FR-017 — виконано на етапі специфікації (версії канвасу 144–146)

**Checkpoint**: канвас актуальний.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T016 [P] Оновити `docs/patterns/amount-input.md`:
  - «Зберегти суму» / «Зберегти зміни» активна, коли поле не порожнє (зокрема «0») і сума відрізняється від збереженої; порожнє поле і «0» — різні стани;
  - підказка для нуля — «Без платежу за листопад»; 0 ₴ — «Внесено», «0,00 ₴», рахується в чипі;
  - анімація: символи окремо, поява знизу / зникнення вниз ≤ 0,22 с, плавний зсув, стабільні ключі (`i*`, `comma`, `f*`, `sep*`, `placeholder`), відкриття без анімації, підстановка — один перехід, «Зменшити рух» — без руху;
  - масштаб довгої суми замість `adjustsFontSizeToFit`;
  - макети: 10e, 10f, 10g, 10h.

  Per Constitution IV.
- [X] T017 [P] Оновити `docs/patterns/meter-reading.md`: світло (однозонний і день/ніч) — 9 клітинок, 2 червоні (7 цілих, до 9 999 999,99 кВт·год), вода й газ — 8 / 3 (5 цілих); «Цілих клітинок у кожного формату 5 (spec 011)» → «світло — 7 цілих (spec 017), вода й газ — 5»; «7 клітинок світла й 8 води та газу вміщуються» → «9 клітинок світла…»; приклад доповнення `27` у світла → `0000027,00`; «Початковий показник»: цілих — стільки, скільки цілих клітинок (світло 7, вода й газ 5) per Constitution IV
- [X] T018 [P] Оновити `.claude/skills/ui-check/flows/meter.flow`: шапка — «spec 017: у світла 9 клітинок, з них 2 червоні; старий цілий показник доповнюється до 0000027,00»; `see text~=7 цифр` → `see text~=9 цифр`. Запустити `.claude/skills/ui-check/scripts/ui run .claude/skills/ui-check/flows/meter.flow`, усі кроки `ok` — `meter.flow` PASS 13/13; крок `see ,00` замінено на `see Попередній` (у тестових даних листопада вже є дробовий показник)
- [X] T019 Створити `.claude/skills/ui-check/flows/amount.flow` (синтаксис як у `meter.flow`): шапка з передумовою (обʼєкт з послугою «сума з рахунку» без суми в листопаді 2026) і командою запуску; кроки: `launch` → картка обʼєкта → місяць `2026-11` → рядок послуги з сумою → `wait id=amount.value` → `check id=amount.save disabled` → `keys 0` → `see text~=Без платежу` → `check id=amount.save enabled` → `tap id=amount.save` → `wait id=month.screen` → `see text~=0,00` → знову відкрити суму → `tap id=amount.reset` і підтвердити (`tap label=Скинути` у системному вікні), щоб повернути тестові дані. Якщо ui-check не бачить кнопок системного вікна — прибрати цей крок, скинути суму вручну й записати це в шапці flow та нотатці задачі. testID рядка послуги взяти з `src/app/(tabs)/(objects)/[objectId]/[month]/index.tsx`. Запустити, усі кроки `ok` (залежить від T001–T002) (partial) — flow створено; повністю не запущено: HID-клавіатура симулятора в цій сесії не друкує (`keys` не доходить, потрібен перезапуск Simulator). Ті самі кроки пройдено вручну з екранною клавіатурою, системне вікно «Скинути» ui-check бачить
- [X] T020 У `specs/017-zero-amount-meter-digits/spec.md` поставити **Status**: Implemented і коротко українською підсумувати, що змінилося (0 ₴, світло 9/2, анімація цифр суми, патерни, flow) per конституція «Процес»
- [X] T021 Запустити `npx expo lint` і `npx tsc --noEmit`, виправити помилки per Constitution VI — `npx tsc --noEmit` і `npx expo lint` без помилок

---

## Dependencies & Execution Order

- **US1 (T001–T003)**: T001 → T002 (один файл) → T003.
- **US2 (T004–T007)**: T004 і T005 паралельно; T006, T007 — після T004.
- **US3 (T008)**: після T004.
- **US5 (T009–T014)**: послідовно в одному файлі `amount-input.tsx`; T013 перевіряє і `amount.tsx`, тож після T001–T002. US5 не залежить від US1 за логікою, але робити після US1, щоб не конфліктувати в `amount.tsx`.
- **US4 (T015)**: виконано.
- **Polish**: T016 — після US1 і US5; T017, T018 — після T004; T019 — після T001–T002; T020 — після всіх задач реалізації й перевірок; T021 — останньою.
- Коміт після кожної історії; патерн іде в тому ж коміті, що й код, який його змінює (Constitution IV): `meter-reading.md` + `meter.flow` з US2, `amount-input.md` з US5.

## Parallel Example

```text
Паралельно (різні файли):
  T004 src/services/ledger/meter-format.ts      (US2)
  T005 reading.tsx, meter-digit.tsx — коментарі  (US2)
  T001 amount.tsx                                (US1)
Після T004:
  T017 docs/patterns/meter-reading.md
  T018 .claude/skills/ui-check/flows/meter.flow
```

## Implementation Strategy

1. **MVP**: T001–T003 — 0 ₴ вноситься (одна умова й одна підказка).
2. T004–T008 + T017–T018 — світло 7 + 2, коміт з патерном і flow.
3. T009–T014 + T016 — анімація цифр суми, коміт з патерном.
4. T019 — UI-сценарій суми; T020 — статус Implemented у spec.md; T021 — lint і typecheck.

## Phase 9: Convergence

- [ ] T022 Перевірити анімацію цифр суми на око в iOS Simulator (`src/views/amount/amount-input.tsx`): повільно й у записі екрана пройти [quickstart.md](quickstart.md) сценарії 4–9 — нова цифра піднімається знизу з проявом, стерта зникає вниз і її місце стискається, «₴» і курсор їдуть плавно, пробіл тисяч на `9999` зсуває цифри, «0» → «5» і чип — одним переходом, відкриття збереженої суми — без анімації; кожна анімація ≤ 0,25 с per FR-012, FR-013, FR-014, SC-006 (partial)
- [ ] T023 Перевірити швидкий набір і стирання (≈ 5 дотиків/с, 10 символів) та «Зменшити рух» (Settings › Accessibility › Motion › Reduce Motion) на екрані «Сума з рахунку»: жоден дотик не губиться, показане значення точне; при «Зменшити рух» цифри змінюються миттєво. Якщо анімація при «Зменшити рух» грає — задати `.reduceMotion(ReduceMotion.System)` явно в `src/views/amount/amount-input.tsx` per FR-015, FR-016, SC-005, US5/AC6, US5/AC9–AC10 (partial)
- [ ] T024 Перевірити на Android-емуляторі: екран «Сума з рахунку» (0 ₴, анімація появи й стирання, масштаб `999999,99`) і барабан світла на 9 клітинок в один рядок (`src/views/meter/meter-reading-input.tsx`) per FR-010, US5 (T014), T006 (partial)
- [ ] T025 Перевірити барабан світла на симуляторі шириною 375 pt (напр. iPhone 16e / 13 mini): 9 клітинок в один рядок без обрізання (`shot id=reading.value`); змінювати `src/views/meter/meter-reading-input.tsx` лише якщо не вміщається per SC-004, US2/AC4 (partial)
- [ ] T026 Після перезапуску Simulator (HID-клавіатура зависла) запустити `.claude/skills/ui-check/scripts/ui run .claude/skills/ui-check/flows/amount.flow` і досягти PASS усіх кроків; виправити селектори flow, якщо щось не збігається per T019, quickstart «UI-сценарії» (partial)
- [ ] T027 Прибрати зайвий елемент доступності «₴»: коли довга сума масштабується (`transform: scale` у `src/views/amount/amount-input.tsx`), дерево доступності показувало окремий `text label=₴` поруч із рядком «999 999,99 ₴»; символи й «₴» мають бути приховані, видно лише рядок з `accessibilityLabel` (напр. `importantForAccessibility='no-hide-descendants'` / `accessibilityElementsHidden` на дочірніх) per contracts «AmountInput», plan R4 «Доступність» (partial)
- [ ] T028 Перевірити в застосунку чип з нулем: зберегти 0 ₴ за місяць і відкрити суму наступного місяця тієї ж послуги — чип «Минулого місяця 0,00 ₴», тап підставляє «0» і показує «Без платежу за …»; після перевірки скинути тестові суми per FR-005, US1 (T003) (partial)
