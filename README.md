# Thủ Khoa Gọi Tên Tôi

Website ôn thi bốn môn: BAS, ELT1, TTHCM, Ling2.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # bản chính thức trong dist/
```

Nội dung các môn nằm trong `src/content/subjects.ts`: mỗi môn có danh sách phần, theo cấu trúc đề thi.

BAS Part 1 (luyện tập, thi thử) nằm trong `src/features/bas/`. Ngân hàng đề được chuyển từ file Word, cần `pandoc`:

```bash
python3 scripts/build-bas-part1.py "BAS_Question_Bank_Part_1.docx"
```

ELT1 Part 1 dùng chung khung luyện tập, thi thử với BAS (`src/features/bas/course.tsx`); mỗi môn chỉ khai báo ngân hàng đề và cách bốc đề (`src/features/elt1/elt1.ts`). Ngân hàng ELT1:

```bash
python3 scripts/build-elt1-part1.py ELT1_Question_Bank_Part_1.md
```

Một phần câu BAS Part 1 nằm ở `src/content/bas/extra.json` dưới dạng mã hóa. Cách mở và khóa lại ghi ở đầu `scripts/seal.mjs`. Đổi mật khẩu web thì phải mở bằng mật khẩu cũ rồi khóa lại bằng mật khẩu mới.

TTHCM nằm trong `src/features/tthcm/`. Bài mẫu mỗi mã là một file `src/content/tthcm/<mã>.txt` (dòng `# ` là chủ đề lớn, `## ` là đề mục, `*…*` in nghiêng); sơ đồ tư duy tự dựng nguyên văn từ file đó. Bài mẫu chỉ dùng để chấm (chưa mở trang học) nằm ở `src/content/tthcm/mau/`; đề thi thử ở `src/content/tthcm/exams.ts`.

Mỗi lần đẩy mã lên nhánh `main`, Vercel tự deploy lại.

Đoạn trích BAS_WEAPON dưới mỗi câu sửa ở `src/content/bas/weapon.txt`, bảng ở `weapon-tables.txt` cùng thư mục.

BAS Part 2 (đọc, học thuộc 6 essay) nằm trong `src/features/bas/essay/`. Nội dung sửa trực tiếp ở `src/content/bas/part2.txt`.

Mật khẩu vào web được so bằng mã băm trong `src/components/Gate.tsx`. Đây chỉ là lớp che ở trình duyệt, không bảo vệ nội dung trong repo.
