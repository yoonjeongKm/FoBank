import LoadingPage from '@/features/shared/page/LoadingPage';
import FoFoSvg from '@/features/shared/components/ui/FoFo';

export default function LoadingScreen() {
  return (
    <LoadingPage content={'ooo님의 신분증이 맞는지\n 확인하고 있어요'} components={FoFoSvg()} />
  );
}
