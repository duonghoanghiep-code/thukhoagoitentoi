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

Mỗi lần đẩy mã lên nhánh `main`, Vercel tự deploy lại.
