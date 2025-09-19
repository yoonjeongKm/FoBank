export const cardTxntList: {
  cardTxntUniqueNo: string;
  cardTxntBalance: string;
  cardTxntStatus: boolean;
  cardBillStatementsStatus: boolean;
  cardTxntCreatedAt: string;
  txntCtgNm: string;
  merchant: { mchtCtgNm: string; mchtNm: string }[];
}[] = [
  // 2025-09-01
  {
    cardTxntUniqueNo: '1',
    cardTxntBalance: '12000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-01 09:15:12',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '김밥천국 강남역점' }],
  },
  {
    cardTxntUniqueNo: '2',
    cardTxntBalance: '4500',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-01 12:32:44',
    txntCtgNm: '카페',
    merchant: [{ mchtCtgNm: '카페', mchtNm: '스타벅스 역삼역점' }],
  },
  {
    cardTxntUniqueNo: '3',
    cardTxntBalance: '30000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-01 18:50:10',
    txntCtgNm: '주유',
    merchant: [{ mchtCtgNm: '주유', mchtNm: 'S-OIL 주유소 논현점' }],
  },

  // 2025-09-02
  {
    cardTxntUniqueNo: '4',
    cardTxntBalance: '8000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-02 08:45:33',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '맥도날드 선릉점' }],
  },
  {
    cardTxntUniqueNo: '5',
    cardTxntBalance: '27000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-02 14:20:05',
    txntCtgNm: '쇼핑',
    merchant: [{ mchtCtgNm: '쇼핑', mchtNm: '무신사스토어 온라인' }],
  },

  // 2025-09-03
  {
    cardTxntUniqueNo: '6',
    cardTxntBalance: '15000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-03 07:30:55',
    txntCtgNm: '교통',
    merchant: [{ mchtCtgNm: '교통', mchtNm: '카카오T 택시' }],
  },
  {
    cardTxntUniqueNo: '7',
    cardTxntBalance: '9000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-03 11:18:21',
    txntCtgNm: '카페',
    merchant: [{ mchtCtgNm: '카페', mchtNm: '이디야커피 삼성점' }],
  },
  {
    cardTxntUniqueNo: '8',
    cardTxntBalance: '22000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-03 19:40:11',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '홍콩반점 0410 강남점' }],
  },

  // 2025-09-04
  {
    cardTxntUniqueNo: '9',
    cardTxntBalance: '13000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-04 09:10:45',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '봉추찜닭 신논현점' }],
  },
  {
    cardTxntUniqueNo: '10',
    cardTxntBalance: '7500',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-04 15:55:32',
    txntCtgNm: '생활',
    merchant: [{ mchtCtgNm: '생활', mchtNm: '올리브영 강남대로점' }],
  },

  // 2025-09-05
  {
    cardTxntUniqueNo: '11',
    cardTxntBalance: '5000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-05 08:12:14',
    txntCtgNm: '카페',
    merchant: [{ mchtCtgNm: '카페', mchtNm: '메가커피 강남역점' }],
  },
  {
    cardTxntUniqueNo: '12',
    cardTxntBalance: '26000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-05 19:22:10',
    txntCtgNm: '쇼핑',
    merchant: [{ mchtCtgNm: '쇼핑', mchtNm: '유니클로 코엑스점' }],
  },

  // 2025-09-06
  {
    cardTxntUniqueNo: '13',
    cardTxntBalance: '7000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-06 10:15:55',
    txntCtgNm: '교통',
    merchant: [{ mchtCtgNm: '교통', mchtNm: 'Tmoney 충전' }],
  },
  {
    cardTxntUniqueNo: '14',
    cardTxntBalance: '15000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-06 13:40:28',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '역전우동 선릉점' }],
  },
  {
    cardTxntUniqueNo: '15',
    cardTxntBalance: '33000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-06 20:05:47',
    txntCtgNm: '주유',
    merchant: [{ mchtCtgNm: '주유', mchtNm: '현대오일뱅크 주유소' }],
  },

  // 2025-09-07
  {
    cardTxntUniqueNo: '16',
    cardTxntBalance: '11000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-07 09:55:12',
    txntCtgNm: '생활',
    merchant: [{ mchtCtgNm: '생활', mchtNm: '다이소 강남점' }],
  },
  {
    cardTxntUniqueNo: '17',
    cardTxntBalance: '4800',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-07 17:32:44',
    txntCtgNm: '카페',
    merchant: [{ mchtCtgNm: '카페', mchtNm: '투썸플레이스 논현점' }],
  },

  // 2025-09-08
  {
    cardTxntUniqueNo: '18',
    cardTxntBalance: '25000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-08 12:30:20',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '교촌치킨 역삼점' }],
  },
  {
    cardTxntUniqueNo: '19',
    cardTxntBalance: '7000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-08 16:15:40',
    txntCtgNm: '교통',
    merchant: [{ mchtCtgNm: '교통', mchtNm: '서울메트로 2호선' }],
  },

  // 2025-09-09
  {
    cardTxntUniqueNo: '20',
    cardTxntBalance: '20000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-09 08:25:13',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '샐러디 강남역점' }],
  },
  {
    cardTxntUniqueNo: '21',
    cardTxntBalance: '12000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-09 19:40:12',
    txntCtgNm: '쇼핑',
    merchant: [{ mchtCtgNm: '쇼핑', mchtNm: 'ABC마트 신사점' }],
  },

  // 2025-09-10
  {
    cardTxntUniqueNo: '22',
    cardTxntBalance: '5000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-10 07:05:12',
    txntCtgNm: '카페',
    merchant: [{ mchtCtgNm: '카페', mchtNm: '할리스커피 선릉점' }],
  },
  {
    cardTxntUniqueNo: '23',
    cardTxntBalance: '30000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-10 18:50:22',
    txntCtgNm: '주유',
    merchant: [{ mchtCtgNm: '주유', mchtNm: 'SK에너지 주유소' }],
  },
  {
    cardTxntUniqueNo: '24',
    cardTxntBalance: '15000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-10 20:12:10',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '죠스떡볶이 강남점' }],
  },

  // 2025-09-11
  {
    cardTxntUniqueNo: '25',
    cardTxntBalance: '14000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-11 12:22:40',
    txntCtgNm: '생활',
    merchant: [{ mchtCtgNm: '생활', mchtNm: '쿠팡 로켓배송' }],
  },
  {
    cardTxntUniqueNo: '26',
    cardTxntBalance: '6200',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-11 14:35:15',
    txntCtgNm: '카페',
    merchant: [{ mchtCtgNm: '카페', mchtNm: '빽다방 강남역점' }],
  },

  // 2025-09-12
  {
    cardTxntUniqueNo: '27',
    cardTxntBalance: '30000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-12 09:45:12',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '본죽 강남역점' }],
  },
  {
    cardTxntUniqueNo: '28',
    cardTxntBalance: '6500',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-12 14:35:27',
    txntCtgNm: '주유',
    merchant: [{ mchtCtgNm: '주유', mchtNm: 'GS칼텍스 주유소' }],
  },

  // 2025-09-13
  {
    cardTxntUniqueNo: '29',
    cardTxntBalance: '8000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-13 10:45:12',
    txntCtgNm: '생활',
    merchant: [{ mchtCtgNm: '생활', mchtNm: '이마트24 역삼점' }],
  },
  {
    cardTxntUniqueNo: '30',
    cardTxntBalance: '12000',
    cardTxntStatus: true,
    cardBillStatementsStatus: false,
    cardTxntCreatedAt: '2025-09-13 18:20:47',
    txntCtgNm: '식사',
    merchant: [{ mchtCtgNm: '식사', mchtNm: '미정국수0410' }],
  },
];
