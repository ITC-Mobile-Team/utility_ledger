import { privacyPolicy } from '@/constants/legal';
import { LegalDocument } from '@/views/profile';

export default function PrivacyScreen() {
  return <LegalDocument document={privacyPolicy} testID='privacy.screen' />;
}
