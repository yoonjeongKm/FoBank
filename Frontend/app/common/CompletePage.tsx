import LoadingPage from '@/features/shared/page/loading/LoadingPage';
import CompletePage from '@/features/shared/page/complete/CompletePage';
import { useAuthStore } from '@/features/shared/store/authStore';

export default function CompleteScreen() {
  // Zustand에서 user.fullNm 가져오기
  const fullNm = useAuthStore((s) => s.user?.fullNm);
  const displayName = fullNm || '사용자';

  return <CompletePage content={`${displayName}님의 신분증을\n 모두 확인했어요.`} />;
}
