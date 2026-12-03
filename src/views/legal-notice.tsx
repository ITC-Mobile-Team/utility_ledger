import { StyleSheet, type TextProps } from 'react-native';
import { useRouter } from 'expo-router';
import { guardPress, ThemedText } from '@/components';
import { useI18n } from '@/i18n';

export const LegalNotice = ({ style }: TextProps) => {
  const { legal } = useI18n().t.auth;
  return (
    <ThemedText color='muted' font='footnote' align='center' style={style}>
      {legal.prefix}
      <TextLink href='/terms'>{legal.terms}</TextLink>
      {legal.and}
      <TextLink href='/privacy'>{legal.privacy}</TextLink>
      {legal.suffix}
    </ThemedText>
  );
};

// Документ відкривається на екрані документа застосунку — тому самому, що й у профілі
function TextLink({
  href,
  children,
}: {
  href: '/terms' | '/privacy';
  children: string;
}) {
  const router = useRouter();
  return (
    <ThemedText
      color='blueInk'
      font='footnote'
      style={styles.link}
      accessibilityRole='link'
      suppressHighlighting
      onPress={guardPress(() => router.push(href))}
    >
      {children}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  link: { fontWeight: '600' },
});
