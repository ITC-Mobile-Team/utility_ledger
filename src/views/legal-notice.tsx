import { StyleSheet, type TextProps } from 'react-native';
import { useRouter } from 'expo-router';
import { guardPress, ThemedText } from '@/components';

export const LegalNotice = ({ style }: TextProps) => {
  return (
    <ThemedText color='muted' font='footnote' align='center' style={style}>
      Продовжуючи, ви приймаєте <TextLink href='/terms'>умови</TextLink> й{' '}
      <TextLink href='/privacy'>політику приватності</TextLink>.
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
