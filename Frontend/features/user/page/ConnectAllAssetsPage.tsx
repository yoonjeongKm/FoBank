// import { useState, useEffect } from 'react';
// import { Pressable, Text, View } from 'react-native';
// import { router } from 'expo-router';
// import { Banknote, CreditCard } from 'lucide-react-native';
//
// import SignupLayout from '@/features/user/components/layout/SignupLayout';
// import MyAssetItem from '@/features/mypage/components/ui/MyAssetItem';
// import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
//
// // 타입 import
// import type { Accounts } from '@/features/mypage/types/account/myAcct.model';
//
// // 약관 관련 import
// import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
// import AgreementModal from '@/features/user/components/layout/AgreementModal';
// import { useTransferAgreementStore } from '@/features/user/store/useTransferAgreementStore';
// import { TRANSFER_AGREEMENTS } from '@/features/user/constants/payment-transfer.agreements';
//
// // 로딩 & 완료 화면
// import LoadingPage from '@/features/shared/page/loading/LoadingPage';
// import CompletePage from '@/features/shared/page/complete/CompletePage';
// import FoFoSvg from '@/features/shared/components/ui/FoFo/FoFo';

import { View } from 'react-native';

export default function ConnectAllAssetsPage() {
  return <View></View>;
  // const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  // const [selectedCard, setSelectedCard] = useState<string | null>(null);
  //
  // // 로딩 & 성공 상태
  // const [loading, setLoading] = useState(false);
  // const [success, setSuccess] = useState(false);
  //
  // // 실제 API로 불러온 데이터
  // const [accounts, setAccounts] = useState<Accounts[]>([]);
  // const [cards, setCards] = useState<{ id: string; name: string; number: string }[]>([]);
  //
  // // 약관 상태 (store)
  // const agreements = useTransferAgreementStore((s) => s.agreements);
  // const setAgreements = useTransferAgreementStore((s) => s.setAgreements);
  // const toggleAgreement = useTransferAgreementStore((s) => s.toggleAgreement);
  // const toggleAllAgreements = useTransferAgreementStore((s) => s.toggleAllAgreements);
  //
  // // 약관 모달 상태
  // const [isAgreementVisible, setAgreementVisible] = useState(false);
  //
  // // 계좌 불러오기 (mock data)
  // useEffect(() => {
  //   setAccounts([
  //     {
  //       acctNo: '536202-01-2222',
  //       acctNick: '',
  //       acctPrdNm: 'NH 주거래 통장',
  //       acctBalance: '1200000',
  //       bank: [{ bankNmEn: 'NongHyup', bankLogoUrl: null }],
  //     },
  //     {
  //       acctNo: '1002-333-444444',
  //       acctNick: '급여통장',
  //       acctPrdNm: 'Woori 자유입출금',
  //       acctBalance: '530000',
  //       bank: [{ bankNmEn: 'WooriBank', bankLogoUrl: null }],
  //     },
  //   ]);
  //
  //   setCards([
  //     { id: 'card1', name: '국민은행 카드', number: '9412-1212-1231-1231' },
  //     { id: 'card2', name: '신한은행 카드', number: '4444-5555-6666-7777' },
  //   ]);
  // }, []);
  //
  // // 약관 세팅
  // useEffect(() => {
  //   setAgreements(TRANSFER_AGREEMENTS);
  // }, [setAgreements]);
  //
  // // 성공 시 2초 뒤 홈("/") 이동
  // useEffect(() => {
  //   if (success) {
  //     const timer = setTimeout(() => {
  //       router.push('/');
  //     }, 2000);
  //     return () => clearTimeout(timer);
  //   }
  // }, [success]);
  //
  // // 연결 버튼
  // const handleConnect = () => {
  //   setAgreementVisible(true);
  // };
  //
  // // 로딩 화면
  // if (loading) {
  //   return <LoadingPage content={'자산을 연결하고 있어요'} components={<FoFoSvg />} />;
  // }
  //
  // // 성공 화면
  // if (success) {
  //   return <CompletePage content={'자산 연결이 완료되었어요.'} />;
  // }
  //
  // return (
  //   <>
  //     <SignupLayout
  //       title="내 모든 자산을 연결할게요"
  //       subTitle="대표로 사용할 계좌와 카드를 선택해주세요."
  //       buttonText="연결하기"
  //       onPress={handleConnect}
  //       isButtonDisabled={!selectedAccount || !selectedCard}
  //     >
  //       {/* 계좌 리스트 */}
  //       <View className="mb-6">
  //         <Text className="title-md-bold mb-3 text-black">은행</Text>
  //         {accounts.map((acc) => (
  //           <Pressable
  //             key={acc.acctNo}
  //             onPress={() => setSelectedAccount(acc.acctNo)}
  //             className="mb-2 flex-row items-center justify-between rounded-lg border border-customGray2 p-3"
  //           >
  //             <MyAssetItem
  //               image={<Banknote size={24} color="black" />}
  //               title={acc.acctNick || acc.acctPrdNm}
  //               amount={acc.acctNo}
  //             />
  //             <CheckBox
  //               checked={selectedAccount === acc.acctNo}
  //               onToggle={() => setSelectedAccount(acc.acctNo)}
  //             />
  //           </Pressable>
  //         ))}
  //       </View>
  //
  //       {/* 카드 리스트 */}
  //       <View>
  //         <Text className="title-md-bold mb-3 text-black">카드</Text>
  //         {cards.map((card) => (
  //           <Pressable
  //             key={card.id}
  //             onPress={() => setSelectedCard(card.id)}
  //             className="mb-2 flex-row items-center justify-between rounded-lg border border-customGray2 p-3"
  //           >
  //             <MyAssetItem
  //               image={<CreditCard size={24} color="black" />}
  //               title={card.name}
  //               amount={card.number}
  //             />
  //             <CheckBox
  //               checked={selectedCard === card.id}
  //               onToggle={() => setSelectedCard(card.id)}
  //             />
  //           </Pressable>
  //         ))}
  //       </View>
  //     </SignupLayout>
  //
  //     {/* 약관 동의 모달 */}
  //     <ModalBottom
  //       isVisible={isAgreementVisible}
  //       onClose={() => setAgreementVisible(false)}
  //       title="약관 동의"
  //     >
  //       <AgreementModal
  //         agreements={agreements}
  //         onChange={toggleAgreement}
  //         onChangeAll={toggleAllAgreements}
  //         nextRoute="/"
  //         onComplete={() => {
  //           setAgreementVisible(false);
  //           // 👉 약관 동의 완료 시: 로딩 → 성공 (라우팅은 useEffect에서 처리)
  //           setLoading(true);
  //           setTimeout(() => {
  //             setLoading(false);
  //             setSuccess(true);
  //           }, 1500);
  //         }}
  //       />
  //     </ModalBottom>
  //   </>
  // );
}
