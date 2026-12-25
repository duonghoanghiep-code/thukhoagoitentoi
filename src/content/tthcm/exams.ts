/**
 * Trong lời đề: `*…*` in nghiêng, `\n` xuống đoạn.
 * Đề thi thật (thang 4-4-2) dựng từ tài liệu "Ngân hàng đề thi" của dự án. Lời hỏi theo ngân hàng,
 * có thể khác đề gốc đôi chữ. `code` là mã mục của bài mẫu dùng để so.
 */
export type Question = { text: string; points: number; code?: string };
export type Exam = {
  id: string;
  school: string;
  term: string;
  year: string;
  openBook?: boolean;
  audience?: string;
  questions: Question[];
};

const q = (code: string, text: string): Question => ({ text, points: 4, code });
const point = (code: string, claim: string) => q(code, `Hãy phân tích luận điểm *“${claim}”*.`);

const thucTien = q('2.1', 'Phân tích cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh.');
const lyLuan = q('2.2', 'Phân tích cơ sở lý luận hình thành tư tưởng Hồ Chí Minh.');
const quaTrinh = q(
  '2.4',
  'Trình bày khái quát quá trình hình thành và phát triển tư tưởng Hồ Chí Minh.',
);
const dinhNghia = q(
  '1.1',
  'Trình bày định nghĩa tư tưởng Hồ Chí Minh; ý nghĩa của việc học tập học phần.',
);
const chuanMuc = q('6.3', 'Phân tích quan điểm Hồ Chí Minh về các chuẩn mực đạo đức cách mạng.');
const nguyenTac = q(
  '6.4',
  'Phân tích quan điểm Hồ Chí Minh về những nguyên tắc xây dựng đạo đức cách mạng.',
);
const lucLuong = q(
  '5.2',
  'Trình bày quan điểm Hồ Chí Minh về vai trò và lực lượng của khối đại đoàn kết toàn dân tộc.',
);
const doanKet = q(
  '5.1',
  'Trình bày nội dung cơ bản tư tưởng Hồ Chí Minh về đại đoàn kết toàn dân tộc.',
);
const dang = q('4.1', 'Trình bày tính tất yếu và vai trò lãnh đạo của Đảng Cộng sản Việt Nam.');
const danChu = q('4.5', 'Trình bày tư tưởng Hồ Chí Minh về Nhà nước dân chủ.');
const gpdt = q(
  '3.6',
  'Trình bày nội dung cơ bản tư tưởng Hồ Chí Minh về cách mạng giải phóng dân tộc.',
);
const voSan = point(
  '3.7',
  'Cách mạng giải phóng dân tộc muốn thắng lợi phải đi theo con đường cách mạng vô sản',
);
const chuDong = point(
  '3.10',
  'Cách mạng giải phóng dân tộc cần chủ động, sáng tạo, có khả năng giành thắng lợi trước cách mạng vô sản ở chính quốc',
);
const lanhDao = point(
  '3.8',
  'Cách mạng giải phóng dân tộc, trong điều kiện của Việt Nam, muốn thắng lợi phải do Đảng Cộng sản lãnh đạo',
);
const lienMinh = point(
  '3.9',
  'Cách mạng giải phóng dân tộc phải dựa trên lực lượng đại đoàn kết toàn dân tộc, lấy liên minh công - nông làm nền tảng',
);
const thiengLieng = q(
  '3.2',
  'Phân tích quan điểm *“Độc lập, tự do là quyền thiêng liêng, bất khả xâm phạm của tất cả các dân tộc”*.',
);

const APPLY =
  'Anh/Chị hiểu và vận dụng luận điểm trên như thế nào vào việc xây dựng đất nước Việt Nam hiện nay?';
const c3 = (source: string, quote: string): Question => ({
  text: `${source}, Chủ tịch Hồ Chí Minh có đoạn *“${quote}”*.\n${APPLY}`,
  points: 2,
});

const anNo = c3(
  'Tại cuộc họp Ủy ban Nghiên cứu kế hoạch kiến quốc năm 1946',
  'Chúng ta tranh được tự do, độc lập rồi mà dân cứ chết đói, chết rét, thì tự do, độc lập cũng không làm gì. Dân chỉ biết rõ giá trị của tự do, của độc lập khi mà dân được ăn no, mặc đủ',
);
const hanhPhuc = c3(
  'Trong *Thư gửi Ủy ban nhân dân các kỳ, tỉnh, huyện và làng* năm 1945',
  'Nếu nước độc lập mà dân không hưởng hạnh phúc tự do, thì độc lập cũng chẳng có nghĩa lý gì',
);
const cuuQuoc = c3(
  'Trong *Kính cáo đồng bào* năm 1941',
  'Việc cứu quốc là việc chung. Ai là người Việt Nam đều phải kề vai gánh vác một phần trách nhiệm: Người có tiền góp tiền, người có của góp của, người có sức góp sức, người có tài năng góp tài năng',
);
const daiDoanKet = c3(
  'Tại Đại hội đại biểu Mặt trận Tổ quốc Việt Nam lần thứ II năm 1961',
  'Đoàn kết, đoàn kết, đại đoàn kết. Thành công, thành công, đại thành công',
);
const congBoc = c3(
  'Trên *Báo Cứu quốc* ngày 19-9-1945',
  'Chính phủ là công bộc của dân vậy. [...] Việc gì có lợi cho dân thì làm. Việc gì có hại cho dân thì phải tránh',
);
const baiMien = c3(
  'Trong *Báo cáo về Dự thảo Hiến pháp sửa đổi* năm 1959',
  'Nhân dân có quyền bãi miễn đại biểu Quốc hội và đại biểu Hội đồng nhân dân nếu những đại biểu ấy tỏ ra không xứng đáng với sự tín nhiệm của nhân dân. Nguyên tắc ấy bảo đảm quyền kiểm soát của nhân dân đối với đại biểu của mình',
);
const bonDuc = c3(
  'Trong tác phẩm *Cần, kiệm, liêm, chính* năm 1949',
  'Trời có bốn mùa: Xuân, Hạ, Thu, Đông. Đất có bốn phương: Đông, Tây, Nam, Bắc. Người có bốn đức: Cần, Kiệm, Liêm, Chính. Thiếu một mùa, thì không thành trời. Thiếu một phương, thì không thành đất. Thiếu một đức, thì không thành người',
);
const giauGiem = c3(
  'Trong tác phẩm *Sửa đổi lối làm việc* năm 1947',
  'Một Đảng mà giấu giếm khuyết điểm của mình là một Đảng hỏng. Một Đảng có gan thừa nhận khuyết điểm của mình, vạch rõ những cái đó [...] Như thế là một Đảng tiến bộ, mạnh dạn, chắc chắn, chân chính',
);
const diChuc = c3(
  'Trong *Di chúc*',
  'Điều mong muốn cuối cùng của tôi là: Toàn Đảng toàn dân ta đoàn kết phấn đấu, xây dựng một nước Việt Nam hoà bình, thống nhất, độc lập, dân chủ và giàu mạnh, và góp phần xứng đáng vào sự nghiệp cách mạng thế giới',
);
const lenin = c3(
  'Trong bài *Con đường dẫn tôi đến chủ nghĩa Lênin*',
  'Lúc đầu, chính là chủ nghĩa yêu nước, chứ chưa phải chủ nghĩa cộng sản đã đưa tôi tin theo Lênin, tin theo Quốc tế thứ ba',
);
const dot = c3(
  'Tại phiên họp đầu tiên của Chính phủ lâm thời ngày 3-9-1945',
  'Một dân tộc dốt là một dân tộc yếu',
);

// ngắt dòng như tiêu đề in trên đề
const XHNV = 'Trường Đại học Khoa học\nXã hội và Nhân văn';
const NN = 'Trường Đại học Ngoại ngữ';
const LUAT = 'Trường Đại học Luật';
const UET = 'Trường Đại học Công nghệ';
const HUS = 'Trường Đại học Khoa học Tự nhiên';

const exam = (
  school: string,
  term: string,
  year: string,
  questions: Question[],
  extra?: Partial<Exam>,
): Exam => ({
  id: `${school}|${term}|${year}|${questions[0].code}`,
  school,
  term,
  year,
  questions,
  ...extra,
});

export const exams: Exam[] = [
  exam(XHNV, 'kỳ I', '2026 - 2027', [quaTrinh, lanhDao, anNo]),
  exam(XHNV, 'kỳ I', '2026 - 2027', [thucTien, voSan, hanhPhuc]),
  exam(XHNV, 'kỳ II', '2025 - 2026', [dinhNghia, thiengLieng, cuuQuoc]),
  exam(XHNV, 'kỳ II', '2025 - 2026', [chuanMuc, chuDong, daiDoanKet]),
  exam(NN, 'kỳ II', '2025 - 2026', [lyLuan, thiengLieng, congBoc]),
  // đúng theo ảnh đề: trường XH&NV ra cho sinh viên Ngoại ngữ
  exam(
    XHNV,
    'kỳ II',
    '2024 - 2025',
    [
      q(
        '6.4',
        'Hãy phân tích quan điểm của Hồ Chí Minh về những nguyên tắc xây dựng đạo đức cách mạng?',
      ),
      q(
        '3.10',
        'Hãy phân tích luận điểm *“Cách mạng giải phóng dân tộc cần chủ động, sáng tạo, có khả năng giành thắng lợi trước cách mạng vô sản ở chính quốc”* trong nội dung tư tưởng Hồ Chí Minh về Cách mạng giải phóng dân tộc.',
      ),
      {
        points: 2,
        text:
          'Trong bài *Ba mươi năm hoạt động của Đảng*, đăng trên Báo Nhân dân năm 1960 của Chủ tịch Hồ Chí Minh có đoạn *“Nói một cách tóm tắt, mộc mạc, chủ nghĩa xã hội trước hết nhằm làm cho nhân dân lao động thoát nạn bần cùng, làm cho mọi người có công ăn việc làm, được ấm no và sống một đời hạnh phúc”* (Hồ Chí Minh (2011), Toàn tập, tập 12, Nhà xuất bản Chính trị quốc gia, Hà Nội, tr. 415).\n' +
          APPLY,
      },
    ],
    { audience: 'Sinh viên hệ chính quy    Trường ĐH Ngoại ngữ' },
  ),
  exam(XHNV, 'kỳ I', '2025 - 2026', [thucTien, lucLuong, baiMien]),
  exam(LUAT, 'kỳ I', '2025 - 2026', [lyLuan, lucLuong, bonDuc]),
  exam(XHNV, 'kỳ hè', '2023 - 2024', [thucTien, voSan, giauGiem]),
  exam(XHNV, 'kỳ II', '2023 - 2024', [thucTien, voSan, diChuc]),
  exam(LUAT, 'kỳ I', '2023 - 2024', [danChu, lienMinh, giauGiem]),
  exam(UET, 'kỳ II', '2022 - 2023', [thucTien, voSan, diChuc]),
  exam(HUS, 'kỳ II', '2022 - 2023', [danChu, thucTien, lenin]),
  exam('Trường Đại học Y Dược', 'kỳ II', '2022 - 2023', [lucLuong, nguyenTac, diChuc]),
  exam('Trường Quốc tế', 'kỳ II', '2022 - 2023', [lucLuong, nguyenTac, diChuc]),
  exam(NN, 'kỳ I', '2022 - 2023', [dinhNghia, voSan, cuuQuoc]),
  exam(HUS, 'kỳ hè', '2021 - 2022', [dinhNghia, gpdt, dot]),
  exam(UET, 'kỳ II', '2021 - 2022', [chuanMuc, chuDong, diChuc], { openBook: true }),
  exam(HUS, 'kỳ II', '2021 - 2022', [dang, thucTien, cuuQuoc], { openBook: true }),
  exam(XHNV, 'kỳ I', '2020 - 2021', [lucLuong, nguyenTac, diChuc], {
    audience: 'Sinh viên Trường ĐH Ngoại ngữ',
  }),
  exam(XHNV, 'kỳ I', '2020 - 2021', [doanKet, thucTien, dot]),
];
