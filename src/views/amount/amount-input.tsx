import { ThemedText, Pressable } from '@/components';
import { useThemeColor } from '@/hooks/use-theme-colors';
import { type I18n, useI18n } from '@/i18n';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  TextInput,
  type TextInputInstance,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  cancelAnimation,
  FadeIn,
  FadeInDown,
  FadeOut,
  FadeOutDown,
  LayoutAnimationConfig,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

// Максимум цифр у гривнях (до 999 999 ₴) і в копійках
const MAX_INTEGER_DIGITS = 6;
const MAX_FRACTION_DIGITS = 2;

// Тривалість появи, зникнення й зсуву символів суми (FR-012, FR-013: ≤ 0,25 с)
const SYMBOL_DURATION = 220;
// Відступи центру екрана суми з боків: доступна ширина для масштабу довгої суми
const SCREEN_PADDING = 20;
// Проміжки між сумою, курсором і «₴» та ширина курсора
const ROW_GAP = 6;
const CARET_WIDTH = 3;

// Символи, курсор і «₴» сховані від доступності: суму цілою читає рядок
// з accessibilityLabel (інакше при масштабі iOS показував окремий «₴»)
const hiddenFromAccessibility = {
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;

const symbolEntering = FadeInDown.duration(SYMBOL_DURATION);
const symbolExiting = FadeOutDown.duration(SYMBOL_DURATION);
const symbolLayout = LinearTransition.duration(SYMBOL_DURATION);

type Separators = I18n['separators'];

type AmountInputProps = {
  // Сума у вигляді поля вводу: «125,70» / «125.70», «125,», «» — лише цифри й
  // дробовий роздільник мови, без роздільника тисяч
  value: string;
  onChangeValue: (value: string) => void;
  autoFocus?: boolean;
  accessibilityLabel?: string;
  // testID видимого блоку суми: прихований інпут (opacity 0) iOS не показує
  // в дереві доступності. UI-перевірка: `tap id=…`, потім `keys 125.70`
  // (крапка й кома однаково стають дробовим роздільником мови)
  testID?: string;
  // Вміст під сумою (підказка). Тап по ньому теж відкриває клавіатуру
  children?: ReactNode;
};

// Велика сума з курсором і «₴» по центру екрана. Цифри набираються з
// системної цифрової клавіатури через прихований інпут
export function AmountInput({
  value,
  onChangeValue,
  autoFocus = false,
  accessibilityLabel,
  testID,
  children,
}: AmountInputProps) {
  const { separators } = useI18n();
  const inputRef = useRef<TextInputInstance>(null);
  const [isFocused, setIsFocused] = useState(autoFocus);
  const isEmpty = value === '';
  const display = `${isEmpty ? '0' : formatAmountDisplay(value, separators)} ₴`;

  // Дописування чи стирання одного символу анімує лише цей символ. Будь-яка
  // інша зміна (підстановка з чипа, «0» → «5», «» → «0,») — новий generation:
  // уся сума змінюється одним переходом. Попереднє значення — похідний стан
  const [previous, setPrevious] = useState(value);
  const [generation, setGeneration] = useState(0);
  if (previous !== value) {
    setPrevious(value);
    if (!isSingleStep(previous, value)) setGeneration((g) => g + 1);
  }

  // Довга сума зменшується, щоб уміститися в ширину (замість adjustsFontSizeToFit,
  // який не працює для окремих символів): природна ширина — з прихованого тексту
  const { width: windowWidth } = useWindowDimensions();
  const [naturalWidth, setNaturalWidth] = useState(0);
  const available = windowWidth - SCREEN_PADDING * 2;
  const scale =
    naturalWidth > available && naturalWidth > 0 ? available / naturalWidth : 1;

  return (
    <Pressable
      guarded={false}
      onPress={() => inputRef.current?.focus()}
      accessible={false}
      testID={testID}
      style={styles.container}
    >
      <View
        accessible
        accessibilityLabel={display}
        style={[styles.row, { transform: [{ scale }] }]}
      >
        {/* Відкриття екрана — без анімації появи (FR-014) */}
        <LayoutAnimationConfig skipEntering>
          <Animated.View
            key={generation}
            {...hiddenFromAccessibility}
            entering={FadeIn.duration(SYMBOL_DURATION)}
            exiting={FadeOut.duration(SYMBOL_DURATION)}
            layout={symbolLayout}
            style={styles.symbols}
          >
            {/* Після підстановки символи не зʼявляються поодинці */}
            <LayoutAnimationConfig skipEntering>
              {toAmountSymbols(value, separators).map((symbol) => (
                <Animated.View
                  key={symbol.key}
                  entering={symbolEntering}
                  exiting={symbolExiting}
                  layout={symbolLayout}
                >
                  <ThemedText
                    font='amountInput'
                    color={symbol.key === 'placeholder' ? 'faint' : 'ink'}
                  >
                    {symbol.char}
                  </ThemedText>
                </Animated.View>
              ))}
            </LayoutAnimationConfig>
          </Animated.View>
        </LayoutAnimationConfig>
        <Animated.View layout={symbolLayout} {...hiddenFromAccessibility}>
          <Caret visible={isFocused} />
        </Animated.View>
        <Animated.View layout={symbolLayout} {...hiddenFromAccessibility}>
          <ThemedText font='amountInput' color={isEmpty ? 'faint' : 'ink'}>
            ₴
          </ThemedText>
        </Animated.View>
      </View>
      {/* Вимірювання природної ширини суми з «₴» для масштабу */}
      <View
        style={styles.measure}
        pointerEvents='none'
        {...hiddenFromAccessibility}
      >
        <ThemedText
          font='amountInput'
          onLayout={(e) =>
            setNaturalWidth(
              e.nativeEvent.layout.width + ROW_GAP * 2 + CARET_WIDTH,
            )
          }
        >
          {display}
        </ThemedText>
      </View>
      {children}

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) =>
          onChangeValue(sanitizeAmount(text, separators.decimal))
        }
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        autoFocus={autoFocus}
        keyboardType='decimal-pad'
        caretHidden
        contextMenuHidden
        autoComplete='off'
        accessibilityLabel={accessibilityLabel}
        style={styles.input}
      />
    </Pressable>
  );
}

// Миготливий курсор між сумою і «₴»; без фокусу місце лишається, щоб сума не стрибала
function Caret({ visible }: { visible: boolean }) {
  const coral = useThemeColor('coral');
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!visible) {
      cancelAnimation(opacity);
      opacity.set(0);
      return;
    }
    opacity.set(1);
    opacity.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 500 }),
          withTiming(0, { duration: 0 }),
          withTiming(0, { duration: 500 }),
          withTiming(1, { duration: 0 }),
        ),
        -1,
      ),
    );
    return () => cancelAnimation(opacity);
  }, [opacity, visible]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View
      style={[styles.caret, { backgroundColor: coral }, style]}
      aria-hidden
    />
  );
}

// Символ суми для відображення зі стабільним ключем: цифра гривень — індекс
// у сирому значенні (`i0`…), дробовий роздільник — `comma` (ключ не залежить
// від гліфа: «,» українською, «.» англійською), цифра копійок — `f0`, `f1`,
// роздільник тисяч — `sep<номер групи справа>` (нерозривний пробіл
// українською, «,» англійською), порожньо — сірий `placeholder`.
// Дописування й стирання в кінці не змінюють ключів наявних символів
export type AmountSymbol = { key: string; char: string };

// Сире значення поля не має роздільника тисяч, тож і кома, і крапка в ньому —
// дріб (зокрема значення, введене до зміни мови)
const splitAmount = (value: string) => {
  const [integer = '', fraction] = value.split(/[.,]/);
  return { integer, fraction };
};

export const toAmountSymbols = (
  value: string,
  separators: Pick<Separators, 'decimal' | 'inputGroup'>,
): AmountSymbol[] => {
  if (value === '') return [{ key: 'placeholder', char: '0' }];
  const { integer, fraction } = splitAmount(value);
  const symbols: AmountSymbol[] = [];
  Array.from(integer).forEach((char, index) => {
    const fromRight = integer.length - index;
    if (index > 0 && fromRight % 3 === 0) {
      symbols.push({ key: `sep${fromRight / 3}`, char: separators.inputGroup });
    }
    symbols.push({ key: `i${index}`, char });
  });
  if (fraction !== undefined) {
    symbols.push({ key: 'comma', char: separators.decimal });
    Array.from(fraction).forEach((char, index) =>
      symbols.push({ key: `f${index}`, char }),
    );
  }
  return symbols;
};

// Чи нове значення — попереднє з одним дописаним або стертим символом у кінці
const isSingleStep = (previous: string, next: string) =>
  (next.length === previous.length + 1 && next.startsWith(previous)) ||
  (previous.length === next.length + 1 && previous.startsWith(next));

// «1234,5» → «1 234,5» / «1234.5» → «1,234.5»
export const formatAmountDisplay = (
  value: string,
  separators: Pick<Separators, 'decimal' | 'group'>,
) => {
  const { integer, fraction } = splitAmount(value);
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, separators.group);
  return fraction === undefined
    ? grouped
    : `${grouped}${separators.decimal}${fraction}`;
};

// Лишає лише цифри й один дробовий роздільник мови (введені «,» і «.»
// стають ним), до 6 цифр гривень і 2 копійок; «007» → «7», «,5» / «.5» →
// «0,5» / «0.5». Роздільника тисяч у полі немає ніколи
export const sanitizeAmount = (
  text: string,
  decimal: Separators['decimal'],
) => {
  const [integerRaw = '', ...rest] = text.replace(/[^\d.,]/g, '').split(/[.,]/);
  const hasComma = rest.length > 0;
  let integer = integerRaw
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAX_INTEGER_DIGITS);
  if (hasComma && integer === '') integer = '0';
  const fraction = rest.join('').slice(0, MAX_FRACTION_DIGITS);
  return hasComma ? `${integer}${decimal}${fraction}` : integer;
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ROW_GAP,
  },
  symbols: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Поза екраном і без обмеження ширини: текст міряється в один рядок
  measure: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 10000,
    flexDirection: 'row',
    opacity: 0,
  },
  caret: {
    width: CARET_WIDTH,
    height: 50,
    borderRadius: 2,
  },
  input: {
    padding: 0, // прибирає дефолтні відступи Android
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: 1,
    height: 1,
    opacity: 0,
    pointerEvents: 'none', // тапи ловить Pressable, інпут лише тримає фокус
  },
});
