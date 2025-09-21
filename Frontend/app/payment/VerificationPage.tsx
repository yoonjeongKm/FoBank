import VerificationScreen from '@/features/shared/page/VerificationScreen';

export default function VerificationPage() {
  return <VerificationScreen onSuccessRoute={'/payment/PayCompletePage'} />;
}
