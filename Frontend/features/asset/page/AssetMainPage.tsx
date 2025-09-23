// import { AntDesign, FontAwesome5 } from '@expo/vector-icons';
// import { router } from 'expo-router';
// import React, { useState } from 'react';
// import { Image, Pressable, ScrollView, Text, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
//
// import { dummyAccountList } from '@/features/asset/api/accountData.mock';
// import { dummyCardList } from '@/features/asset/api/cardData.mock';
// import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
// import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
// import Section from '@/features/shared/components/layout/section/Section';
// import SettingModal from '@/features/shared/components/layout/SettingModal';
// import { useMyCardList } from '@/features/qr/hooks/useCardQuery';
// import { useMyAssetList } from '@/features/asset/hooks/useAccountQuery';
// import type { GetMyAccountListResponse } from '@/features/asset/types/account/myAcct.response.dto';
//
// // 전체 계좌 잔고
// const totalBalance = dummyAccountList.totalBalance.toLocaleString('ko-KR');
// // 계좌 더미 데이터
// // const accountMockData = dummyAccountList.accounts.sort(
// //   (a, b) => Number(b.acctBalance) - Number(a.acctBalance),
// // ); // 카드 더미 데이터
// //
// // const cardMockData = dummyCardList.cardList;
//
// export default function AssetMainPage() {
//   const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);
//   const closeMenuModal = () => setIsMenuModalVisible(false);
//
//   const { data, isLoading, isError } = useMyAssetList({}, {});
//
//   return (
//     <SafeAreaView className={'flex-1 bg-white'} edges={['top']}>
//       <ScrollView>
//         <MainHeader
//           mainTitle={<Text className={'title-xl-bold'}>Assets</Text>}
//           icon={
//             <Pressable onPress={() => setIsMenuModalVisible(true)}>
//               <FontAwesome5 name="ellipsis-h" size={24} />
//             </Pressable>
//           }
//           onPress={() => router.push('/test/TestPage')}
//         />
//         <Section title={'My Overview'}>
//           <Text className={'text-customGray1 body-md-bold'}>Net Assets of Hong Gil-dong</Text>
//           <Text className={'text-primaryBlue1 title-xl-bold'}>{totalBalance} KRW</Text>
//         </Section>
//         <Section
//           title={'Account'}
//           titleStyleClassName={'text-customGray1 body-md-bold border-b border-customGray1 py-1'}
//           titleTextClassName={'text-customGray1 body-md-bold'}
//           rightIcon={
//             <Pressable onPress={() => router.push('/asset/my-account/MyAccountPage')}>
//               <AntDesign name={'right'}></AntDesign>
//             </Pressable>
//           }
//           className={'pt-2'}
//         >
//           <View className={'flex gap-2 py-3'}>
//             {data?.accounts.accounts.slice(0, 5).map((account: GetMyAccountListResponse) => (
//               <Pressable
//                 key={account.data.accounts.acctNo}
//                 onPress={() =>
//                   router.push({
//                     pathname: '/asset/my-account-detail/[id]',
//                     params: { id: account.acctNo.toString() },
//                   })
//                 }
//               >
//                 <MyAssetItem
//                   image={
//                     accountMockDatum.bank?.[0]?.bankLogoUrl ? (
//                       <Image source={accountMockDatum.bank[0].bankLogoUrl} />
//                     ) : null
//                   }
//                   title={accountMockDatum.acctPrdNm}
//                   amount={`${Number(accountMockDatum.acctBalance).toLocaleString('ko-KR')} KRW`}
//                 />
//               </Pressable>
//             ))}
//           </View>
//         </Section>
//
//         <Section
//           title={'Card'}
//           titleStyleClassName={'text-customGray1 body-md-bold border-b border-customGray1 py-1'}
//           titleTextClassName={'text-customGray1 body-md-bold'}
//           rightIcon={
//             <Pressable onPress={() => router.push('/asset/my-card/MyCardPage')}>
//               <AntDesign name={'right'} />
//             </Pressable>
//           }
//           className={'pt-2'}
//         >
//           {cardMockData.slice(0, 5).map((cardMockDatum) => (
//             <Pressable
//               key={cardMockDatum.cardNo}
//               onPress={() =>
//                 router.push({
//                   pathname: '/asset/my-card-detail/[id]',
//                   params: { id: cardMockDatum.cardNo.toString() },
//                 })
//               }
//             >
//               <MyAssetItem
//                 image={
//                   <Image
//                     source={cardMockDatum.cardPrdImgUrl!}
//                     style={{ width: 40, height: 80, resizeMode: 'contain' }}
//                   />
//                 }
//                 title={cardMockDatum.cardNick}
//                 amount={cardMockDatum.wthdDate}
//                 className={'ml-2'}
//               />
//             </Pressable>
//           ))}
//         </Section>
//       </ScrollView>
//
//       <SettingModal
//         isVisible={isMenuModalVisible}
//         onClose={closeMenuModal}
//         setTitle={'자산 연결하기'}
//       >
//         <Pressable
//           onPress={() => {
//             setIsMenuModalVisible(false);
//
//             const successRoute = '/asset/my-account-link/MyAccountLinkPage';
//             console.log('✅ VerificationPage 호출 → successRoute:', successRoute);
//
//             router.push({
//               pathname: '/payment/VerificationPage',
//               params: {
//                 successRoute: '/asset/my-account-link/MyAccountLinkPage',
//                 from: 'tabs',
//               },
//             });
//           }}
//         >
//           <View className="py-3">
//             <Text>계좌 연결하기</Text>
//           </View>
//         </Pressable>
//
//         <Pressable
//           onPress={() => {
//             setIsMenuModalVisible(false);
//
//             const successRoute = '/asset/my-account-link/MyAccountLinkPage';
//             console.log('✅ VerificationPage 호출 → successRoute:', successRoute);
//
//             router.push({
//               pathname: '/payment/VerificationPage',
//               params: {
//                 successRoute: '/asset/my-card-link/MyCardLinkPage',
//                 from: 'tabs',
//               },
//             });
//           }}
//         >
//           <View className="py-3">
//             <Text>카드 연결하기</Text>
//           </View>
//         </Pressable>
//       </SettingModal>
//     </SafeAreaView>
//   );
// }
