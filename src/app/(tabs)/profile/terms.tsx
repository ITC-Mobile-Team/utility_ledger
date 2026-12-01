import { termsOfUse } from '@/constants/legal';
import { LegalDocument } from '@/views/profile';

export default function TermsScreen() {
  return <LegalDocument document={termsOfUse} testID='terms.screen' />;
}
