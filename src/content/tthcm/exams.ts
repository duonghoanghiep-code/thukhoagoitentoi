/**
 * Trong lời đề: `*…*` in nghiêng, `\n` xuống đoạn.
 * 24 đề thi thật, chép theo mục "Nguyên văn đề thi thật" của tài liệu "Ngân hàng đề thi" trong dự án
 * (bản 26/12/2026). `code` là mã mục của bài mẫu dùng để so.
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

/** Câu 1, 2: mã mục của bài mẫu, lời hỏi nguyên văn trên đề. */
const q = (code: string, text: string, points = 4): Question => ({
  code,
  points,
  // đề in điểm ở cuối câu, chuyển lên đầu thì trả lại dấu chấm
  text: /[.?]$/.test(text) ? text : `${text}.`,
});
const c3 = (text: string): Question => ({ text, points: 2 });

const CMGPDT = 'Cách mạng giải phóng dân tộc';
const VO_SAN = `*“${CMGPDT} muốn thắng lợi phải đi theo con đường cách mạng vô sản”*`;
const CHU_DONG = `*“${CMGPDT} cần chủ động, sáng tạo, có khả năng giành thắng lợi trước cách mạng vô sản ở chính quốc”*`;
const NXB = 'Nhà xuất bản Chính trị quốc gia, Hà Nội';
const HIEU =
  'Anh/Chị hiểu và vận dụng luận điểm trên như thế nào vào việc xây dựng đất nước Việt Nam hiện nay?';
const PHAT_TRIEN =
  'Anh/Chị hiểu và vận dụng luận điểm trên như thế nào vào việc xây dựng và phát triển đất nước Việt Nam hiện nay?';

/* ---------- Câu 3 dùng lại ở nhiều đề ---------- */
const diChuc = (verb: string) =>
  `Trong *Di chúc*, Hồ Chí Minh ${verb} *“Điều mong muốn cuối cùng của tôi là: Toàn Đảng toàn dân ta đoàn kết phấn đấu, xây dựng một nước Việt Nam hoà bình, thống nhất, độc lập, dân chủ và giàu mạnh, và góp phần xứng đáng vào sự nghiệp cách mạng thế giới”* [Hồ Chí Minh (2011), Toàn tập, Tập 15, ${NXB}, tr. 614]. Anh/Chị hiểu và vận dụng luận điểm trên như thế nào?`;

const CUU_QUOC =
  '*“Hỡi đồng bào yêu quý! Việc cứu quốc là việc chung. Ai là người Việt Nam đều phải kề vai gánh vác một phần trách nhiệm: Người có tiền góp tiền, người có của góp của, người có sức góp sức, người có tài năng góp tài năng”*';

const giauGiem = (cite: string) =>
  `*“Một Đảng mà giấu giếm khuyết điểm của mình là một Đảng hỏng. Một Đảng có gan thừa nhận khuyết điểm của mình, vạch rõ những cái đó, vì đâu mà có khuyết điểm đó, xét rõ hoàn cảnh sinh ra khuyết điểm đó, rồi tìm kiếm mọi cách để sửa chữa khuyết điểm đó. Như thế là một Đảng tiến bộ, mạnh dạn, chắc chắn, chân chính”* (${cite}).`;

const DOT = c3(
  'Trong phiên họp đầu tiên của Chính phủ lâm thời nước Việt Nam dân chủ cộng hòa (nay là Cộng hòa Xã hội chủ nghĩa Việt Nam), ngày 3-9-1945, khi đề cập đến những nhiệm vụ cấp bách của Nhà nước Việt Nam Dân chủ Cộng hòa, Chủ tịch Hồ Chí Minh đã đưa ra sáu vấn đề, trong đó Người khẳng định *“Một dân tộc dốt là một dân tộc yếu”* (Hồ Chí Minh: Toàn tập, Nxb. Chính trị quốc gia, H.2011, t.4, tr.7). Qua luận điểm trên anh/chị hãy:\n- Trình bày hiểu biết của mình về nội dung luận điểm;\n- Vận dụng như thế nào quan điểm trên vào cuộc sống.',
);

/* ---------- Trường: ngắt dòng như tiêu đề in trên đề ---------- */
const XHNV = 'Trường Đại học Khoa học\nXã hội và Nhân văn';
const NN = 'Trường Đại học Ngoại ngữ';
const LUAT = 'Trường Đại học Luật';
const UET = 'Trường Đại học Công nghệ';
const HUS = 'Trường Đại học Khoa học Tự nhiên';
const YD = 'Trường Đại học Y Dược';
const SIS = 'Trường Quốc tế';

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
  /* ---------- Thang 4-4-2 ---------- */
  exam(XHNV, 'kỳ I', '2026 - 2027', [
    q('2.4', 'Hãy trình bày khái quát quá trình hình thành và phát triển tư tưởng Hồ Chí Minh?'),
    q(
      '3.8',
      `Anh/Chị hãy phân tích luận điểm *“${CMGPDT}, trong điều kiện của Việt Nam, muốn thắng lợi phải do Đảng Cộng sản lãnh đạo”* trong tư tưởng Hồ Chí Minh về ${CMGPDT}.`,
    ),
    c3(
      `Trong bài phát biểu tại cuộc họp đầu tiên của Ủy ban Nghiên cứu kế hoạch kiến quốc năm 1946 có đoạn: *“Chúng ta tranh được tự do, độc lập rồi mà dân cứ chết đói, chết rét, thì tự do, độc lập cũng không làm gì. Dân chỉ biết rõ giá trị của tự do, của độc lập khi mà dân được ăn no, mặc đủ”*. (Hồ Chí Minh (2011), Toàn tập, tập 4, ${NXB}, tr. 175).\nAnh/Chị hiểu và vận dụng phát biểu trên như thế nào vào việc xây dựng đất nước Việt Nam hiện nay?`,
    ),
  ]),
  exam(XHNV, 'kỳ I', '2026 - 2027', [
    q('2.1', 'Hãy phân tích cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh?'),
    q('3.7', `Hãy phân tích luận điểm ${VO_SAN} trong nội dung tư tưởng Hồ Chí Minh về ${CMGPDT}.`),
    c3(
      `Trong *thư gửi Ủy ban Nhân dân các Kỳ, Tỉnh, Huyện và Làng* năm 1945 có đoạn: *“Nếu nước độc lập mà dân không hưởng hạnh phúc tự do, thì độc lập cũng chẳng có nghĩa lý gì”* (Hồ Chí Minh (2011), Toàn tập, tập 4, ${NXB}, tr. 64).\nAnh/Chị hiểu và vận dụng luận điểm trên như thế nào vào việc bảo vệ và xây dựng đất nước Việt Nam hiện nay?`,
    ),
  ]),
  exam(XHNV, 'kỳ II', '2025 - 2026', [
    q(
      '1.1',
      'Hãy phân tích khái niệm “Tư tưởng Hồ Chí Minh” và ý nghĩa của việc học tập môn học Tư tưởng Hồ Chí Minh?',
    ),
    q(
      '3.2',
      'Hãy phân tích luận điểm *“Độc lập, tự do là quyền thiêng liêng, bất khả xâm phạm của tất cả các dân tộc”* trong nội dung tư tưởng Hồ Chí Minh về vấn đề độc lập dân tộc.',
    ),
    c3(
      `Trong bài *Kính cáo đồng bào* năm 1941 có đoạn ${CUU_QUOC} (Hồ Chí Minh (2011), Toàn tập, tập 3, ${NXB}, tr. 230).\n${PHAT_TRIEN}`,
    ),
  ]),
  exam(XHNV, 'kỳ II', '2025 - 2026', [
    q('6.3', 'Hãy phân tích quan điểm của Hồ Chí Minh về những chuẩn mực đạo đức cách mạng.'),
    q(
      '3.10',
      `Hãy phân tích luận điểm ${CHU_DONG} trong nội dung tư tưởng Hồ Chí Minh về ${CMGPDT}.`,
    ),
    c3(
      `Trong Bài nói chuyện tại Đại hội đại biểu Mặt trận Tổ quốc Việt Nam lần thứ II năm 1961, Chủ tịch Hồ Chí Minh đã nói: *“Đoàn kết, đoàn kết, đại đoàn kết. Thành công, thành công, đại thành công”* (Hồ Chí Minh (2011), Toàn tập, tập 13, ${NXB}, tr. 120).\nAnh/Chị hiểu và vận dụng phát biểu trên như thế nào vào việc xây dựng đất nước Việt Nam hiện nay?`,
    ),
  ]),
  exam(NN, 'kỳ II', '2025 - 2026', [
    q('2.2', 'Cơ sở lý luận hình thành tư tưởng Hồ Chí Minh'),
    q(
      '3.2',
      '*“Độc lập, tự do là quyền thiêng liêng, bất khả xâm phạm của các dân tộc”*. Phân tích quan điểm này trong tư tưởng Hồ Chí Minh về độc lập dân tộc',
    ),
    c3(
      'Trong bài *“Chính phủ là công bộc của dân”* đăng trên Báo Cứu quốc số 46, ngày 19/9/1945, Chủ tịch Hồ Chí Minh nêu rõ: *“Chính phủ là công bộc của dân vậy. Các công việc của Chính phủ làm phải nhằm vào một mục đích duy nhất là mưu tự do hạnh phúc cho mọi người. Cho nên Chính phủ nhân dân bao giờ cũng phải đặt quyền lợi dân lên trên hết thảy. Việc gì có lợi cho dân thì làm. Việc gì có hại cho dân thì phải tránh…”*.\nPhân tích câu trên và vận dụng vào việc xây dựng đội ngũ cán bộ Việt Nam hiện nay.',
    ),
  ]),
  // theo ảnh đề: trường XH&NV ra cho sinh viên Ngoại ngữ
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
        `Hãy phân tích luận điểm ${CHU_DONG} trong nội dung tư tưởng Hồ Chí Minh về ${CMGPDT}.`,
      ),
      c3(
        `Trong bài *Ba mươi năm hoạt động của Đảng*, đăng trên Báo Nhân dân năm 1960 của Chủ tịch Hồ Chí Minh có đoạn *“Nói một cách tóm tắt, mộc mạc, chủ nghĩa xã hội trước hết nhằm làm cho nhân dân lao động thoát nạn bần cùng, làm cho mọi người có công ăn việc làm, được ấm no và sống một đời hạnh phúc”* (Hồ Chí Minh (2011), Toàn tập, tập 12, ${NXB}, tr. 415).\n${HIEU}`,
      ),
    ],
    { audience: 'Sinh viên hệ chính quy    Trường ĐH Ngoại ngữ' },
  ),
  exam(XHNV, 'kỳ I', '2025 - 2026', [
    q('2.1', 'Hãy phân tích cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh?'),
    q(
      '5.2',
      'Hãy phân tích quan điểm của Hồ Chí Minh về vai trò và lực lượng của khối đại đoàn kết toàn dân tộc.',
    ),
    c3(
      `Trong *Báo cáo về Dự thảo Hiến pháp sửa đổi* tại Kỳ họp thứ 11 Quốc hội khóa I nước Việt Nam Dân chủ Cộng hòa năm 1959 có đoạn: *“Nhân dân có quyền bãi miễn đại biểu Quốc hội và đại biểu Hội đồng nhân dân nếu những đại biểu ấy tỏ ra không xứng đáng với sự tín nhiệm của nhân dân. Nguyên tắc ấy bảo đảm quyền kiểm soát của nhân dân đối với đại biểu của mình”* (Hồ Chí Minh (2011), Toàn tập, Tập 12, ${NXB}, tr. 375).\n${HIEU}`,
    ),
  ]),
  exam(LUAT, 'kỳ I', '2025 - 2026', [
    q('2.2', 'Hãy phân tích cơ sở lý luận hình thành tư tưởng Hồ Chí Minh.'),
    q(
      '5.2',
      'Hãy phân tích quan điểm của Hồ Chí Minh về vai trò và lực lượng của khối đại đoàn kết toàn dân tộc.',
    ),
    c3(
      `Trong bài viết *Cần, kiệm, liêm, chính* năm 1949, Chủ tịch Hồ Chí Minh đã viết: *“Trời có bốn mùa: Xuân, Hạ, Thu, Đông. Đất có bốn phương: Đông, Tây, Nam, Bắc. Người có bốn đức: Cần, Kiệm, Liêm, Chính. Thiếu một mùa, thì không thành trời. Thiếu một phương, thì không thành đất. Thiếu một đức, thì không thành người”* (Hồ Chí Minh (2011), Toàn tập, tập 6, ${NXB}, tr. 117).\nAnh/Chị hiểu và vận dụng luận điểm trên như thế nào vào việc xây dựng con người Việt Nam hiện nay?`,
    ),
  ]),
  exam(XHNV, 'kỳ hè', '2023 - 2024', [
    q('2.1', 'Hãy phân tích cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh.'),
    q(
      '3.7',
      `Hãy phân tích luận điểm ${VO_SAN} trong tư tưởng Hồ Chí Minh về cách mạng giải phóng dân tộc.`,
    ),
    c3(
      `Trong tác phẩm *Sửa đổi lối làm việc* viết năm 1947 có đoạn ${giauGiem('Hồ Chí Minh: Toàn tập, Nxb. Chính trị quốc gia, H.2011, t.5, tr.301')}\nAnh/Chị hiểu và vận dụng luận điểm trên như thế nào vào việc xây dựng, chỉnh đốn Đảng hiện nay?`,
    ),
  ]),
  exam(XHNV, 'kỳ II', '2023 - 2024', [
    q('2.1', 'Anh/chị hãy phân tích cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh'),
    q(
      '3.7',
      `Anh/Chị hãy phân tích luận điểm ${VO_SAN} trong tư tưởng Hồ Chí Minh về cách mạng giải phóng dân tộc`,
    ),
    c3(diChuc('viết')),
  ]),
  exam(LUAT, 'kỳ I', '2023 - 2024', [
    q('4.5', 'Anh/Chị hãy phân tích quan điểm Hồ Chí Minh về Nhà nước dân chủ'),
    q(
      '3.9',
      `Anh/Chị hãy phân tích luận điểm *“${CMGPDT} phải dựa trên lực lượng đại đoàn kết toàn dân, lấy liên minh công - nông làm nền tảng”* trong tư tưởng Hồ Chí Minh về cách mạng giải phóng dân tộc.`,
    ),
    c3(
      `Trong *Sửa đổi lối làm việc* năm 1947 có đoạn ${giauGiem(`Hồ Chí Minh (2011), Toàn tập, Tập 5, ${NXB}, tr. 301`)}`,
    ),
  ]),
  exam(UET, 'kỳ II', '2022 - 2023', [
    q('2.1', 'Anh/Chị hãy phân tích cơ sở thực tiễn đối với sự hình thành tư tưởng Hồ Chí Minh'),
    q(
      '3.7',
      `Anh/Chị hãy phân tích quan điểm của Hồ Chí Minh: ${CMGPDT} muốn thắng lợi phải đi theo con đường cách mạng vô sản`,
    ),
    c3(diChuc('viết')),
  ]),
  exam(HUS, 'kỳ II', '2022 - 2023', [
    q('4.5', 'Anh/Chị hãy trình bày quan điểm Hồ Chí Minh về Nhà nước dân chủ'),
    q('2.1', 'Anh/chị hãy phân tích cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh'),
    c3(
      `Trong *Con đường dẫn tôi đến chủ nghĩa Lênin* có đoạn *“Lúc đầu, chính là chủ nghĩa yêu nước, chứ chưa phải chủ nghĩa cộng sản đã đưa tôi tin theo Lênin, tin theo Quốc tế thứ ba”* [Hồ Chí Minh (2011), Toàn tập, Tập 12, ${NXB}, tr. 563]. Anh/Chị hiểu luận điểm trên như thế nào?`,
    ),
  ]),
  exam(YD, 'kỳ II', '2022 - 2023', [
    q(
      '5.2',
      'Anh/Chị hãy trình bày quan điểm Hồ Chí Minh về vai trò và lực lượng của khối đại đoàn kết toàn dân tộc',
    ),
    q(
      '6.4',
      'Anh/Chị hãy phân tích quan điểm Hồ Chí Minh về những nguyên tắc xây dựng đạo đức cách mạng.',
    ),
    c3(diChuc('viết:')),
  ]),
  // chưa có ảnh đề, lời lấy theo đề Y Dược cùng kỳ
  exam(SIS, 'kỳ II', '2022 - 2023', [
    q(
      '5.2',
      'Anh/Chị hãy trình bày quan điểm Hồ Chí Minh về vai trò và lực lượng của khối đại đoàn kết toàn dân tộc',
    ),
    q(
      '6.4',
      'Anh/Chị hãy phân tích quan điểm Hồ Chí Minh về những nguyên tắc xây dựng đạo đức cách mạng',
    ),
    c3(diChuc('viết:')),
  ]),
  exam(NN, 'kỳ I', '2022 - 2023', [
    q(
      '1.1',
      'Anh/chị hãy trình bày định nghĩa tư tưởng Hồ Chí Minh; ý nghĩa của việc học tập học phần Tư tưởng Hồ Chí Minh',
    ),
    q(
      '3.7',
      `Anh/Chị hãy phân tích luận điểm ${VO_SAN} trong tư tưởng Hồ Chí Minh về cách mạng giải phóng dân tộc`,
    ),
    c3(
      `Trong *Kính cáo đồng bào* năm 1941 có đoạn: ${CUU_QUOC} [Hồ Chí Minh (2011), Toàn tập, Tập 3, ${NXB}, tr. 230].\n${PHAT_TRIEN}`,
    ),
  ]),
  exam(HUS, 'kỳ hè', '2021 - 2022', [
    q(
      '1.1',
      'Anh/chị hãy trình bày định nghĩa tư tưởng Hồ Chí Minh; ý nghĩa của việc học tập môn học Tư tưởng Hồ Chí Minh',
    ),
    q(
      '3.6',
      'Anh/chị hãy trình bày nội dung cơ bản tư tưởng Hồ Chí Minh về cách mạng giải phóng dân tộc',
    ),
    DOT,
  ]),
  exam(
    UET,
    'kỳ II',
    '2021 - 2022',
    [
      q('6.3', 'Anh/Chị hãy phân tích quan điểm Hồ Chí Minh về những chuẩn mực đạo đức cách mạng'),
      q(
        '3.10',
        `Anh/Chị hãy phân tích luận điểm ${CHU_DONG} trong tư tưởng Hồ Chí Minh về cách mạng giải phóng dân tộc`,
      ),
      c3(diChuc('viết')),
    ],
    { openBook: true },
  ),
  exam(
    HUS,
    'kỳ II',
    '2021 - 2022',
    [
      q(
        '4.1',
        'Anh/chị hãy phân tích quan điểm của Hồ Chí Minh về tính tất yếu và vai trò của Đảng Cộng sản Việt Nam',
      ),
      q('2.1', 'Anh/chị hãy phân tích cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh'),
      c3(
        `Trong *Kính cáo đồng bào* năm 1941 có đoạn: ${CUU_QUOC} [Hồ Chí Minh (2011), Toàn tập, Tập 3, ${NXB}, tr. 230].\n${PHAT_TRIEN}`,
      ),
    ],
    { openBook: true },
  ),
  exam(
    XHNV,
    'kỳ I',
    '2020 - 2021',
    [
      q(
        '5.2',
        'Anh/Chị hãy trình bày quan điểm Hồ Chí Minh về vai trò và lực lượng của khối đại đoàn kết toàn dân tộc',
      ),
      q(
        '6.4',
        'Anh/Chị hãy phân tích quan điểm Hồ Chí Minh về những nguyên tắc xây dựng đạo đức cách mạng',
      ),
      c3(diChuc('viết')),
    ],
    { audience: 'Sinh viên Trường ĐH Ngoại ngữ' },
  ),
  exam(XHNV, 'kỳ I', '2020 - 2021', [
    q('5.1', 'Anh/chị hãy trình bày nội dung cơ bản tư tưởng Hồ Chí Minh về đại đoàn kết dân tộc'),
    q('2.1', 'Anh/chị hãy phân tích cơ sở thực tiễn hình thành tư tưởng Hồ Chí Minh'),
    DOT,
  ]),

  /* ---------- Thang 5-3-2 ---------- */
  exam(XHNV, 'kỳ I', '2023 - 2024', [
    q('2.1', 'Anh/Chị hãy phân tích cơ sở thực tiễn đối với sự hình thành tư tưởng Hồ Chí Minh', 5),
    q(
      '3.7',
      `Anh/Chị hãy phân tích quan điểm của Hồ Chí Minh: ${CMGPDT} muốn thắng lợi phải đi theo con đường cách mạng vô sản`,
      3,
    ),
    c3(diChuc('viết')),
  ]),
  exam(XHNV, 'kỳ II', '2022 - 2023', [
    q('6.3', 'Anh/Chị hãy phân tích quan điểm Hồ Chí Minh về chuẩn mực đạo đức cách mạng', 5),
    q(
      '3.10',
      `Anh/Chị hãy phân tích quan điểm của Hồ Chí Minh: ${CMGPDT} cần tiến hành chủ động, có khả năng giành thắng lợi trước cách mạng vô sản ở chính quốc`,
      3,
    ),
    c3(
      `${diChuc('viết')}\n- Giải thích câu nói. (1.0 điểm)\n- Vận dụng vào định hướng phát triển đất nước Việt Nam hiện nay. (1.0 điểm)\n- (Sinh viên có thể bình luận theo quan điểm riêng của mình)`,
    ),
  ]),
  exam(LUAT, 'kỳ I', '2022 - 2023', [
    q(
      '5.1',
      'Anh/chị hãy trình bày nội dung cơ bản tư tưởng Hồ Chí Minh về đại đoàn kết dân tộc',
      5,
    ),
    q(
      '6.4',
      'Anh/chị hãy phân tích quan niệm của Hồ Chí Minh về các nguyên tắc xây dựng đạo đức',
      3,
    ),
    DOT,
  ]),
];
