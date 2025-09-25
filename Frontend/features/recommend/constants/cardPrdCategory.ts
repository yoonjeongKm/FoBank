interface CardCategory {
  id: number;
  engName: string;
}
interface BankCategory {
  bankCode: string;
  bankNmEn: string;
}

export const cardCategories: CardCategory[] = [
  {
    id: 1,
    engName: 'Fuel',
  },
  {
    id: 2,
    engName: 'Hypermarket',
  },
  {
    id: 3,
    engName: 'Transportation',
  },
  {
    id: 4,
    engName: 'Education/Childcare',
  },
  {
    id: 5,
    engName: 'Telecommunications',
  },
  {
    id: 6,
    engName: 'International',
  },
  {
    id: 7,
    engName: 'General',
  },
];

export const bankCategories: BankCategory[] = [
  { bankCode: '001', bankNmEn: 'Korea' },
  { bankCode: '002', bankNmEn: 'KoreaDevelopment' },
  { bankCode: '003', bankNmEn: 'IBK' },
  { bankCode: '004', bankNmEn: 'KB' },
  { bankCode: '011', bankNmEn: 'NongHyup' },
  { bankCode: '020', bankNmEn: 'Woori' },
  { bankCode: '023', bankNmEn: 'SC' },
  { bankCode: '027', bankNmEn: 'Citi' },
  { bankCode: '032', bankNmEn: 'Daegu' },
  { bankCode: '034', bankNmEn: 'Kwangju' },
  { bankCode: '035', bankNmEn: 'Jeju' },
  { bankCode: '037', bankNmEn: 'Jeonbuk' },
  { bankCode: '039', bankNmEn: 'Kyongnam' },
  { bankCode: '045', bankNmEn: 'KFCC' },
  { bankCode: '081', bankNmEn: 'Hana' },
  { bankCode: '088', bankNmEn: 'Shinhan' },
  { bankCode: '090', bankNmEn: 'Kakao' },
];
