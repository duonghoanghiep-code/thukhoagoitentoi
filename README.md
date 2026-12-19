# Thủ Khoa Gọi Tên Tôi

Website học tập cho một nhóm bạn: theo dõi điểm và rèn luyện, ôn tập theo môn với lặp lại ngắt quãng, giữ streak mỗi ngày.

**Trạng thái:** Giai đoạn 1 đã xong: khung giao diện, đăng ký có mã mời, đăng nhập, onboarding, trang quản trị mã mời. Tracking, nội dung ôn tập và streak thật sẽ có ở các giai đoạn sau.

---

## Chạy thử trên máy

Cần Node.js 22 trở lên.

```bash
npm install
npm run dev        # mở http://localhost:5173
```

Chưa có tệp `.env` thì web chạy ở **chế độ xem thử**: nhập gì cũng vào được, dữ liệu chỉ lưu trên trình duyệt. Muốn kết nối dữ liệu thật thì làm các bước dưới đây.

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy bản phát triển |
| `npm run build` | Build bản chính thức vào `dist/` |
| `npm test` | Chạy unit test |
| `npm run lint` / `npm run typecheck` | Kiểm tra mã |

---

## Đưa web lên mạng (làm một lần)

### Bước 1. Tạo cơ sở dữ liệu trên Supabase

1. Vào https://supabase.com, đăng nhập bằng GitHub, bấm **New project**.
   - Đặt tên: `thu-khoa-goi-ten-toi`
   - Region: **Southeast Asia (Singapore)** cho nhanh nhất.
   - Lưu lại mật khẩu database ở nơi an toàn (web không cần mật khẩu này).
2. Khi project đã sẵn sàng, mở **SQL Editor → New query**. Dán toàn bộ nội dung tệp `supabase/migrations/20261219000001_init.sql` vào rồi bấm **Run**. Thấy "Success" là xong.
3. Mở **Project Settings → API**, chép hai giá trị:
   - **Project URL**, dùng làm `VITE_SUPABASE_URL`
   - **anon public** key, dùng làm `VITE_SUPABASE_ANON_KEY`

   Khoá `anon` được phép nằm trong mã phía trình duyệt, vì dữ liệu đã được bảo vệ bằng Row Level Security. **Không bao giờ** dùng khoá `service_role` trong web này.

### Bước 2. Deploy lên Vercel từ GitHub

1. Vào https://vercel.com, đăng nhập bằng tài khoản GitHub `duonghoanghiep-code`.
2. Bấm **Add New… → Project**, chọn repo `thukhoagoitentoi`, bấm **Import**.
3. **Project Name:** nhập `thu-khoa-goi-ten-toi` để địa chỉ web là `thu-khoa-goi-ten-toi.vercel.app`.
4. Framework Preset sẽ tự nhận **Vite**. Giữ nguyên Build Command và Output Directory.
5. Mở **Environment Variables**, thêm hai biến ở Bước 1.3 (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
6. Bấm **Deploy**. Từ giờ, mỗi lần mã được đẩy lên nhánh `main`, Vercel tự deploy lại. Mỗi pull request có một đường link xem thử riêng.

> Thêm hoặc sửa biến môi trường sau khi đã deploy thì phải vào **Deployments → ⋯ → Redeploy** mới có hiệu lực.

### Bước 3. Cho Supabase biết địa chỉ web

Trong Supabase, mở **Authentication → URL Configuration**:

- **Site URL:** `https://thu-khoa-goi-ten-toi.vercel.app`
- **Redirect URLs:** thêm
  - `https://thu-khoa-goi-ten-toi.vercel.app/**`
  - `https://thu-khoa-goi-ten-toi-*.vercel.app/**` (cho các bản preview)
  - `http://localhost:5173/**` (khi chạy trên máy)

Bước này cần để liên kết trong thư xác nhận email và thư đặt lại mật khẩu mở đúng trang.

Tuỳ chọn: ở **Authentication → Providers → Email**, nếu muốn bạn bè vào được ngay không cần xác nhận email thì tắt **Confirm email**. Giữ bật thì an toàn hơn.

### Bước 4. Tạo tài khoản quản trị và mời bạn bè

1. Mở web, vào **Đăng ký**. **Tài khoản đầu tiên** không cần mã mời và tự động thành quản trị viên. Hãy đăng ký ngay sau khi deploy để không ai đăng ký trước bạn.
2. Vào **Quản trị** (trên điện thoại: **Cài đặt → Quản trị**), tạo mã mời, chép và gửi cho bạn bè. Mỗi mã có số lượt dùng và số ngày hiệu lực.

---

## Cấu trúc mã nguồn

```
src/
  app/App.tsx              Định tuyến và chặn quyền truy cập
  components/              Thành phần dùng chung (AppShell, Flame, ui…)
  content/subjects.ts      Danh sách môn (BAS, ELT1, TTHCM, Ling2)
  features/
    auth/                  Đăng nhập, đăng ký, mã mời, quên mật khẩu
    onboarding/            3 bước làm quen
    home/ tracking/ study/ streak/ profile/ admin/
  lib/
    appConfig.ts           Quy tắc có thể chỉnh: streak, đóng băng, mốc…
    studyDay.ts            Ngày học bắt đầu lúc 01:00 (có test)
    supabase.ts            Kết nối Supabase
  styles/index.css         Design tokens: theme hổ phách, sáng/tối
supabase/migrations/       Lược đồ cơ sở dữ liệu và chính sách bảo mật
```

Lý do của từng lựa chọn kỹ thuật xem trong [`DECISIONS.md`](./DECISIONS.md).

## Phím tắt

`g` rồi `h` để về Trang chủ, `g t` mở Tracking, `g s` mở Học tập, `g k` mở Streak, `g c` mở Cài đặt.
