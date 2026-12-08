import {
  DropdownMenu,
  DropdownMenuItem,
  Host,
  RNHostView,
  Text,
} from '@expo/ui/jetpack-compose';
import { Pressable } from '@/components';
import { useI18n } from '@/i18n';
import { useState } from 'react';
import {
  getQuickActionObjectLabel,
  QuickActionObjectRowContent,
  quickActionObjectRowStyles,
  type QuickActionObjectRowProps,
} from './quick-action-object-row-content';

// Випадаюче меню Android від рядка; поточний варіант позначений галочкою
export function QuickActionObjectRow({
  objects,
  value,
  onChange,
}: QuickActionObjectRowProps) {
  const [expanded, setExpanded] = useState(false);
  const i18n = useI18n();
  const { t } = i18n;
  const options = [
    { id: null, title: t.quickActions.lastAdded },
    ...objects.map((object) => ({ id: object.id, title: object.name })),
  ];

  const pick = (objectId: string | null) => {
    setExpanded(false);
    onChange(objectId);
  };

  return (
    <Host
      matchContents={{ vertical: true }}
      style={quickActionObjectRowStyles.host}
    >
      <DropdownMenu
        expanded={expanded}
        onDismissRequest={() => setExpanded(false)}
      >
        <DropdownMenu.Trigger>
          <RNHostView matchContents={{ vertical: true }}>
            <Pressable
              accessibilityRole='button'
              accessibilityLabel={t.quickActions.a11y(
                getQuickActionObjectLabel(i18n, objects, value),
              )}
              testID='profile.quickActionObject'
              onPress={() => setExpanded(true)}
            >
              <QuickActionObjectRowContent objects={objects} value={value} />
            </Pressable>
          </RNHostView>
        </DropdownMenu.Trigger>
        <DropdownMenu.Items>
          {options.map((option) => (
            <DropdownMenuItem
              key={option.id ?? 'last-added'}
              onClick={() => pick(option.id)}
            >
              <DropdownMenuItem.Text>
                <Text>
                  {option.id === value
                    ? `✓  ${option.title}`
                    : `     ${option.title}`}
                </Text>
              </DropdownMenuItem.Text>
            </DropdownMenuItem>
          ))}
        </DropdownMenu.Items>
      </DropdownMenu>
    </Host>
  );
}
