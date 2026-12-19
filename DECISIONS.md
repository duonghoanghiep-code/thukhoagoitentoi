# Các quyết định kỹ thuật

| # | Quyết định | Lý do |
|---|---|---|
| 1 | React 18 + Vite + TypeScript, HashRouter (`#/...`) | Giống dự án FLF3001 cũ; không cần cấu hình rewrite trên Vercel. |
| 2 | Tailwind CSS v4, design tokens bằng CSS variables (`src/styles/index.css`) | Theme hổ phách sáng/tối nhất quán, đổi màu ở một chỗ. |
| 3 | Lexend tự host qua `@fontsource/lexend` (300/400/500/600) | Không phụ thuộc Google Fonts, tải nhanh, có đủ dấu tiếng Việt. |
| 4 | Supabase (Postgres + Auth + RLS) | Miễn phí cho nhóm nhỏ; quyền riêng tư được thực thi ở cơ sở dữ liệu. |
| 5 | Auth dùng PKCE flow | Luồng mặc định (implicit) đặt token vào `#...`, xung đột với HashRouter. |
| 6 | Mã mời kiểm tra trong trigger `handle_new_user` | Không thể lách bằng cách gọi API trực tiếp; form chỉ kiểm tra trước để báo lỗi sớm. |
| 7 | Tài khoản đầu tiên tự thành admin, không cần mã mời | Không phải chạy SQL thủ công để có admin. **Hãy đăng ký ngay sau khi deploy.** |
| 8 | Học viên chỉ được sửa một số cột của `profiles` (column grants) | Không ai tự nâng quyền thành admin. Đổi quyền qua RPC `admin_set_role`. |
| 9 | Ngày học bắt đầu 01:00 giờ Việt Nam; bản chuẩn là hàm SQL `public.study_day()` | Không tin đồng hồ máy khách. Bản JS trong `src/lib/studyDay.ts` chỉ để hiển thị. |
| 10 | Mọi quy tắc có thể đổi (streak, đóng băng, mốc) nằm trong `src/lib/appConfig.ts` | Một nơi duy nhất để chỉnh. Sẽ đồng bộ với bảng `app_settings` ở các giai đoạn sau. |
| 11 | Chế độ xem thử khi thiếu biến môi trường Supabase | Xem giao diện ngay trên máy hoặc bản preview mà chưa cần backend. |
