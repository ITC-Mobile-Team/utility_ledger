import { Host, Label, Menu, Picker, RNHostView } from '@expo/ui/swift-ui';
import {
  accessibilityIdentifier,
  accessibilityLabel,
  pickerStyle,
  tag,
} from '@expo/ui/swift-ui/modifiers';
import { useI18n } from '@/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import {
  getQuickActionObjectLabel,
  LAST_ADDED,
  QuickActionObjectRowContent,
  quickActionObjectRowStyles,
  type QuickActionObjectRowProps,
} from './quick-action-object-row-content';

// Нативне меню iOS від рядка: `Picker` з inline-стилем сам ставить галочку
// біля вибраного варіанта й закриває меню після вибору
export function QuickActionObjectRow({
  objects,
  value,
  onChange,
}: QuickActionObjectRowProps) {
  const i18n = useI18n();
  const { t } = i18n;
  // Ширина картки, виміряна в RN, передається вмісту меню явно: нативне меню
  // міряє вміст без обмеження ширини й не перераховує розмір після першого
  // виміру, тож меню рендериться лише з відомою шириною й заново при її зміні
  const [width, setWidth] = useState<number>();
  return (
    <View
      style={quickActionObjectRowStyles.host}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width !== undefined && (
        <Host
          key={width}
          matchContents={{ vertical: true }}
          style={quickActionObjectRowStyles.host}
        >
          <Menu
            label={
              <RNHostView matchContents={{ vertical: true }}>
                <QuickActionObjectRowContent
                  objects={objects}
                  value={value}
                  width={width}
                />
              </RNHostView>
            }
            modifiers={[
              accessibilityIdentifier('profile.quickActionObject'),
              accessibilityLabel(
                t.quickActions.a11y(
                  getQuickActionObjectLabel(i18n, objects, value),
                ),
              ),
            ]}
          >
            <Picker
              selection={value ?? LAST_ADDED}
              onSelectionChange={(next: string) =>
                onChange(next === LAST_ADDED ? null : next)
              }
              modifiers={[pickerStyle('inline')]}
            >
              <Label
                title={t.quickActions.lastAdded}
                systemImage='clock'
                modifiers={[tag(LAST_ADDED)]}
              />
              {objects.map((object) => (
                <Label
                  key={object.id}
                  title={object.name}
                  systemImage={object.apartment ? 'building.2' : 'house'}
                  modifiers={[tag(object.id)]}
                />
              ))}
            </Picker>
          </Menu>
        </Host>
      )}
    </View>
  );
}
