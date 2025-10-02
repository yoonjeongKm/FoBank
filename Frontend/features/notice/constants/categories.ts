interface categoryType {
  ctgId: number | undefined;
  ctgNm: string;
  tagColor: string; // 태그용 진한 배경색 (300)
  bgColor: string; // 연한 배경색 (100)
  borderColor: string; // 테두리색
}

export const categories: categoryType[] = [
  {
    ctgId: undefined,
    ctgNm: 'ALL',
    tagColor: 'bg-primaryBlue1',
    bgColor: 'bg-primaryBlue1/10', // 커스텀은 투명도로 연하게 처리
    borderColor: 'border-primaryBlue1',
  },
  {
    ctgId: 1,
    ctgNm: 'Visa',
    tagColor: 'bg-red-300',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-300',
  },
  {
    ctgId: 2,
    ctgNm: 'Healthcare',
    tagColor: 'bg-yellow-300',
    bgColor: 'bg-yellow-100',
    borderColor: 'border-yellow-300',
  },
  {
    ctgId: 3,
    ctgNm: 'Tax',
    tagColor: 'bg-orange-300',
    bgColor: 'bg-orange-100',
    borderColor: 'border-orange-300',
  },
  {
    ctgId: 4,
    ctgNm: 'Safety',
    tagColor: 'bg-green-300',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-300',
  },
  {
    ctgId: 5,
    ctgNm: 'Housing',
    tagColor: 'bg-customGray1',
    bgColor: 'bg-customGray1/10', // 커스텀 색은 연하게
    borderColor: 'border-customGray1',
  },
  {
    ctgId: 6,
    ctgNm: 'Jobs',
    tagColor: 'bg-purple-300',
    bgColor: 'bg-purple-100',
    borderColor: 'border-purple-300',
  },
  {
    ctgId: 7,
    ctgNm: 'Others',
    tagColor: 'bg-pink-300',
    bgColor: 'bg-pink-100',
    borderColor: 'border-pink-300',
  },
];
