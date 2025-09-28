import LoadingPage from '@/features/shared/page/loading/LoadingPage';
import FoFoSvg from '@/features/shared/components/ui/FoFo/FoFo';
import { useAuthStore } from '@/features/shared/store/authStore';

export default function LoadingScreen() {
  // Zustand에서 user.fullNm 가져오기
  const fullNm = useAuthStore((s) => s.user?.fullNm);
  const displayName = fullNm || '사용자';

  return (
    <LoadingPage
      content={`${displayName}님의 신분증이 맞는지\n 확인하고 있어요`}
      components={<FoFoSvg />} // JSX 형태로 전달
    />
  );
}
