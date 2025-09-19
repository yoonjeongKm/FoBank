export const mockNoticeDetails: {
  noticeId: number;
  title: string;
  smryText: string;
  contentText: string;
  noticeCreatedAt: string;
  updatedAt: string;
  ctgId: number;
  ctgNm: string;
  srcUrl: string;
  attchCnt: number;
  attchList: {
    attchId: number;
    fileNm: string;
    url: string;
    fileExt: string;
    fileSizeBytes: number;
  }[];
}[] = [
  {
    noticeId: 1,
    title: 'Notice 1 Title',
    smryText: 'Summary for notice 1',
    contentText:
      'This is the detailed content of notice 1. It contains a long description to simulate a real notice. ' +
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. ' +
      'Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum. ' +
      'Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla. ' +
      'Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos.' +
      'This is the detailed content of notice 1. It contains a long description to simulate a real notice. ' +
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. ' +
      'Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum. ' +
      'Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla. ' +
      'Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos.',
    noticeCreatedAt: '2025-01-01T10:00:00',
    updatedAt: '2025-01-02T12:00:00',
    ctgId: 1,
    ctgNm: 'general',
    srcUrl: 'https://example.com/notice/1',
    attchCnt: 3,
    attchList: [
      {
        attchId: 101,
        fileNm: 'attachment_1.pdf',
        url: 'https://example.com/files/1.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 1024,
      },
      {
        attchId: 121,
        fileNm: 'attachment_1.pdf',
        url: 'https://example.com/files/1.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 1024,
      },
      {
        attchId: 131,
        fileNm: 'attachment_1.pdf',
        url: 'https://example.com/files/1.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 1024,
      },
    ],
  },
  {
    noticeId: 2,
    title: 'Notice 2 Title',
    smryText: 'Summary for notice 2',
    contentText:
      'This is the detailed content of notice 2. ' +
      'In this notice, we provide extensive details about the latest policy changes and their impact on students. ' +
      'The policy will be applied starting from the next semester and will influence various aspects of campus life. ' +
      'Please make sure to review the entire document and attend the orientation session for more information. ' +
      'Failure to comply with the updated guidelines may result in penalties or restrictions.',
    noticeCreatedAt: '2025-01-03T10:00:00',
    updatedAt: '2025-01-04T12:00:00',
    ctgId: 2,
    ctgNm: 'visa',
    srcUrl: 'https://example.com/notice/2',
    attchCnt: 1,
    attchList: [
      {
        attchId: 102,
        fileNm: 'attachment_2.pdf',
        url: 'https://example.com/files/2.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 2048,
      },
    ],
  },
  {
    noticeId: 3,
    title: 'Notice 3 Title',
    smryText: 'Summary for notice 3',
    contentText:
      'This is the detailed content of notice 3. ' +
      'The healthcare system has introduced new benefits for international students. ' +
      'This includes extended coverage for preventive care, annual health checkups, and additional support for emergencies. ' +
      'Students are strongly encouraged to register with the updated healthcare portal to access these benefits. ' +
      'If you have questions, please contact the healthcare office at the student center.',
    noticeCreatedAt: '2025-01-05T10:00:00',
    updatedAt: '2025-01-06T12:00:00',
    ctgId: 3,
    ctgNm: 'healthcare',
    srcUrl: 'https://example.com/notice/3',
    attchCnt: 1,
    attchList: [
      {
        attchId: 103,
        fileNm: 'attachment_3.pdf',
        url: 'https://example.com/files/3.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 3072,
      },
    ],
  },
  {
    noticeId: 4,
    title: 'Notice 4 Title',
    smryText: 'Summary for notice 4',
    contentText:
      'This is the detailed content of notice 4. ' +
      'The finance department has announced updates regarding tuition fee payment schedules. ' +
      'Payments are now divided into three installments instead of two, with due dates spread more evenly across the semester. ' +
      'Students can check the payment portal for specific dates and instructions. ' +
      'Make sure to set reminders and avoid late payment charges.',
    noticeCreatedAt: '2025-01-07T10:00:00',
    updatedAt: '2025-01-08T12:00:00',
    ctgId: 4,
    ctgNm: 'finance',
    srcUrl: 'https://example.com/notice/4',
    attchCnt: 1,
    attchList: [
      {
        attchId: 104,
        fileNm: 'attachment_4.pdf',
        url: 'https://example.com/files/4.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 4096,
      },
    ],
  },
  {
    noticeId: 5,
    title: 'Notice 5 Title',
    smryText: 'Summary for notice 5',
    contentText:
      'This is the detailed content of notice 5. ' +
      'The housing office will conduct a scheduled maintenance of dormitory facilities. ' +
      'During this period, water and electricity supply may be temporarily disrupted in certain buildings. ' +
      'Students should prepare accordingly and follow the posted guidelines for alternative arrangements. ' +
      'We apologize for any inconvenience and appreciate your cooperation.',
    noticeCreatedAt: '2025-01-09T10:00:00',
    updatedAt: '2025-01-10T12:00:00',
    ctgId: 5,
    ctgNm: 'housing',
    srcUrl: 'https://example.com/notice/5',
    attchCnt: 1,
    attchList: [
      {
        attchId: 105,
        fileNm: 'attachment_5.pdf',
        url: 'https://example.com/files/5.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 5120,
      },
    ],
  },
  {
    noticeId: 6,
    title: 'Notice 6 Title',
    smryText: 'Summary for notice 6',
    contentText: 'This is the detailed content of notice 6.',
    noticeCreatedAt: '2025-01-11T10:00:00',
    updatedAt: '2025-01-12T12:00:00',
    ctgId: 1,
    ctgNm: 'general',
    srcUrl: 'https://example.com/notice/6',
    attchCnt: 1,
    attchList: [
      {
        attchId: 106,
        fileNm: 'attachment_6.pdf',
        url: 'https://example.com/files/6.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 6144,
      },
    ],
  },
  {
    noticeId: 7,
    title: 'Notice 7 Title',
    smryText: 'Summary for notice 7',
    contentText: 'This is the detailed content of notice 7.',
    noticeCreatedAt: '2025-01-13T10:00:00',
    updatedAt: '2025-01-14T12:00:00',
    ctgId: 2,
    ctgNm: 'visa',
    srcUrl: 'https://example.com/notice/7',
    attchCnt: 1,
    attchList: [
      {
        attchId: 107,
        fileNm: 'attachment_7.pdf',
        url: 'https://example.com/files/7.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 7168,
      },
    ],
  },
  {
    noticeId: 8,
    title: 'Notice 8 Title',
    smryText: 'Summary for notice 8',
    contentText: 'This is the detailed content of notice 8.',
    noticeCreatedAt: '2025-01-15T10:00:00',
    updatedAt: '2025-01-16T12:00:00',
    ctgId: 3,
    ctgNm: 'healthcare',
    srcUrl: 'https://example.com/notice/8',
    attchCnt: 1,
    attchList: [
      {
        attchId: 108,
        fileNm: 'attachment_8.pdf',
        url: 'https://example.com/files/8.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 8192,
      },
    ],
  },
  {
    noticeId: 9,
    title: 'Notice 9 Title',
    smryText: 'Summary for notice 9',
    contentText: 'This is the detailed content of notice 9.',
    noticeCreatedAt: '2025-01-17T10:00:00',
    updatedAt: '2025-01-18T12:00:00',
    ctgId: 4,
    ctgNm: 'finance',
    srcUrl: 'https://example.com/notice/9',
    attchCnt: 1,
    attchList: [
      {
        attchId: 109,
        fileNm: 'attachment_9.pdf',
        url: 'https://example.com/files/9.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 9216,
      },
    ],
  },
  {
    noticeId: 10,
    title: 'Notice 10 Title',
    smryText: 'Summary for notice 10',
    contentText: 'This is the detailed content of notice 10.',
    noticeCreatedAt: '2025-01-19T10:00:00',
    updatedAt: '2025-01-20T12:00:00',
    ctgId: 5,
    ctgNm: 'housing',
    srcUrl: 'https://example.com/notice/10',
    attchCnt: 1,
    attchList: [
      {
        attchId: 110,
        fileNm: 'attachment_10.pdf',
        url: 'https://example.com/files/10.pdf',
        fileExt: '.pdf',
        fileSizeBytes: 10240,
      },
    ],
  },
  // … 같은 패턴으로 11~20까지 이어서 작성 …
];
