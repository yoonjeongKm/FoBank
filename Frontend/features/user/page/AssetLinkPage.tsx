// import { useState, useEffect } from 'react';
// import { Text, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
//
// import FoFoSvg from '@/features/shared/components/ui/FoFo/FoFo';
// import LoadingPage from '@/features/shared/page/loading/LoadingPage';
// import { Button } from '@/features/shared/components/ui/button/Button';
//
// import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
// import AgreementModal from '@/features/user/components/layout/AgreementModal';
// //import { ASSET_AGREEMENTS } from '@/features/user/constants/asset.agreements';
// //import { useAssetLinkStore } from '@/features/user/store/useAssetLinkStore';
//
// export default function AssetLinkPage() {
//   const agreements = useAssetLinkStore((s) => s.agreements);
//   const setAgreements = useAssetLinkStore((s) => s.setAgreements);
//   const toggleAgreement = useAssetLinkStore((s) => s.toggleAgreement);
//   const toggleAllAgreements = useAssetLinkStore((s) => s.toggleAllAgreements);
//
//   const [isAgreementVisible, setAgreementVisible] = useState(false);
//
//   // 7번 약관만 가져오기
//   const onlyGeneralAssetAgreement = [ASSET_AGREEMENTS.find((a) => a.agrmId === 7)!];
//
//   useEffect(() => {
//     // 항상 7번 하나만 세팅
//     setAgreements(onlyGeneralAssetAgreement);
//   }, [setAgreements]);
//
//   const nextPath = '/user/ConnectAllAssetsPage' as const;
//
//   return (
//     <SafeAreaView className="flex-1 bg-white">
//       <LoadingPage
//         content={'ooo님의 자산\n한번에 찾아볼게요'}
//         components={
//           <View className="flex-1 w-full items-center justify-center px-6 space-y-8">
//             <FoFoSvg />
//             <View className="w-full">
//               <Button
//                 variant="primary"
//                 size="md"
//                 fullWidth
//                 onPress={() => setAgreementVisible(true)}
//               >
//                 <Text className="text-white body-md-medium">자산 연결하기</Text>
//               </Button>
//             </View>
//           </View>
//         }
//       />
//
//       <ModalBottom
//         isVisible={isAgreementVisible}
//         onClose={() => setAgreementVisible(false)}
//         title="약관 동의"
//       >
//         <AgreementModal
//           agreements={agreements}
//           onChange={toggleAgreement}
//           onChangeAll={toggleAllAgreements}
//           nextRoute={nextPath}
//           onComplete={() => setAgreementVisible(false)}
//         />
//       </ModalBottom>
//     </SafeAreaView>
//   );
// }
