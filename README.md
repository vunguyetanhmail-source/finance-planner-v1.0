# Finance Planner

Đồ án cá nhân môn PHY10615 – Phát triển ứng dụng web.

Finance Planner là ứng dụng web quản lý tài chính cá nhân,
hỗ trợ theo dõi thu chi, phân tích chi tiêu và lập mục tiêu tiết kiệm.

**Production:** https://finance-planner-v1-0.vercel.app

## Ảnh chụp

### Dashboard

![Trang Dashboard với số dư, biểu đồ so sánh thu chi và chi tiêu theo danh mục](dashboard-light.png)

### Giao dịch

![Trang Giao dịch với form thêm, bộ lọc và danh sách giao dịch](transactions.png)

### Wishlist

![Trang Wishlist với form thêm và tiến độ tiết kiệm từng món](wishlist.png)

## Công nghệ

- Next.js 16.4.6 – App Router
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui (Radix)
- Recharts
- next-themes
- PostgreSQL – Neon
- Prisma ORM 7.10.1
- Better Auth 1.7.30
- Zod 4
- Sonner
- Node.js 24
- Vitest 5.1.2
- GitHub Actions
- React Testing Library
- jsdom

## Chạy dự án trên máy local

### 1. Clone repository

```bash
git clone https://github.com/vunguyetanhmail-source/finance-planner-v1.0.git
cd finance-planner-v1.0
```

### 2. Cài đặt dependencies

```bash
npm ci
```

### 3. Cấu hình biến môi trường

Tạo file `.env` dựa trên `.env.example`.

| Biến | Mục đích |
|---|---|
| DATABASE_URL | Kết nối pooled tới PostgreSQL |
| DATABASE_URL_UNPOOLED | Kết nối trực tiếp cho Prisma CLI |
| BETTER_AUTH_SECRET | Secret của hệ thống xác thực |
| BETTER_AUTH_URL | Base URL của ứng dụng |
| DEMO_PASSWORD | Mật khẩu dùng khi thiết lập tài khoản demo |
| GITHUB_CLIENT_ID | Client ID của GitHub OAuth App |
| GITHUB_CLIENT_SECRET | Client Secret của GitHub OAuth App |

Đối với môi trường local:

```env
BETTER_AUTH_URL=http://localhost:3000
```

Cấu hình callback URL của GitHub OAuth App:

```text
http://localhost:3000/api/auth/callback/github
```

Không commit file `.env` hoặc các secret lên GitHub.

### 4. Thiết lập database

Chỉ chạy các lệnh sau trên database development.

```bash
npx prisma migrate dev
npx prisma generate
npx prisma db seed
npx tsx prisma/seed-demo-auth.ts
```

### 5. Khởi động ứng dụng

```bash
npm run dev
```

- Đăng nhập: http://localhost:3000/login
- Dashboard: http://localhost:3000/dashboard
- Giao dịch: http://localhost:3000/transactions
- Wishlist: http://localhost:3000/wishlist

## Tài khoản demo

### Development

- Email: demo@phy10615.vn
- Mật khẩu: cấu hình qua DEMO_PASSWORD khi thiết lập demo credential.

### Production

- Đăng nhập: https://finance-planner-v1-0.vercel.app/login
- Email: demo@phy10615.vn
- Mật khẩu: cung cấp riêng trong thông tin nộp bài.

Dữ liệu demo là dữ liệu giả lập, không phải dữ liệu tài chính thật.

## Triển khai Production

- Hosting: Vercel.
- Database: Neon PostgreSQL, project production độc lập với development.
- Install Command: `npm ci`.
- Build Command: `npx prisma generate && npm run build`.
- Migration production: `npx prisma migrate deploy`.
- GitHub OAuth sử dụng OAuth App riêng cho production.
- Các biến môi trường nhạy cảm được cấu hình trên Vercel.

Kết quả nghiệm thu FP3 ngày 20/12/2026:

- 9/9 test case production đạt.
- Đăng ký, đăng nhập, GitHub OAuth, duy trì session và đăng xuất đạt.
- CRUD giao dịch và phân tách dữ liệu giữa hai tài khoản đạt.
- API trả HTTP 401 khi chưa đăng nhập.

## API

### GET /api/transactions

Trả về danh sách giao dịch thuộc người dùng đang đăng nhập.

Tham số URL:

| Tham số | Giá trị |
|---|---|
| range | this-month, last-month, all |
| type | INCOME, EXPENSE |
| category | Danh mục hợp lệ |

HTTP status:

- 200: Thành công.
- 400: Bộ lọc không hợp lệ.
- 401: Chưa đăng nhập.
- 500: Lỗi phía server.

## Kiểm thử

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm audit
```

Kết quả kiểm thử Wishlist trên local (20/12/2026):

- 104/104 unit tests passed.
- 6/6 dashboard integration test cases passed.
- 5/5 authorization test cases passed.
- Lint, typecheck và production build đạt.
- npm audit: 0 vulnerabilities.

Kết quả kiểm thử biểu đồ chi tiêu trên local (20/12/2026):

- 108/108 unit tests passed.
- 8/8 test case kiểm thử thủ công đạt (C01–C08).
- Lint, typecheck và production build đạt.
- npm audit: 0 vulnerabilities.

Kết quả kiểm thử thông báo mốc tiết kiệm trên local (21/12/2026):

- 125/125 tests passed (13 test files).
- Kiểm thử thủ công toast các mốc 50%, 75%, 100%,
  chống lặp thông báo và phân tách dữ liệu người dùng đạt.
- Kiểm thử thông báo nhiều mốc trong một toast đạt.
- Production build thành công.

Kết quả kiểm thử Monthly Comparison trên local (21/12/2026):

- 136/136 tests passed (14 test files).
- 11/11 unit test cho logic báo cáo theo tháng.
- 8/8 hạng mục kiểm thử thủ công đạt.
- Kiểm thử đồng bộ dữ liệu sau CRUD giao dịch đạt.
- Kiểm thử Empty State, phân quyền và trường hợp chi tiêu tháng trước bằng 0 đạt.
- Lint, typecheck, production build và git diff --check đạt.

Kết quả kiểm thử Component Testing trên local (21/12/2026):

- 141/141 tests passed (15 test files).
- 5/5 component tests cho WishlistItem.
- Kiểm tra hiển thị tên, giá và mức độ ưu tiên.
- Kiểm tra tiến độ tiết kiệm và cập nhật khi props thay đổi.
- Kiểm tra số dư âm và giới hạn tiến độ 0–100%.
- Cố tình tạo lỗi thanh tiến độ: 3 tests failed, 2 tests passed.
- Khôi phục code đúng: 5/5 component tests passed.
- Component Testing đáp ứng yêu cầu mục A.5 của đề bài.

Kết quả kiểm thử Light/Dark Mode và dependency trên local (22/12/2026):

- 145/145 tests passed (16 test files), gồm 4 component tests mới cho ThemeSelector.
- Kiểm thử ba lựa chọn Sáng, Tối, Hệ thống; xác nhận bộ chọn hiển thị preference hiện tại và gọi setTheme đúng.
- 8/8 hạng mục nghiệm thu thủ công được xác nhận trên localhost, gồm duy trì theme sau reload, điều hướng, các trang chính, form, toast, biểu đồ, tiến độ tiết kiệm và thao tác bàn phím.
- Giữ nguyên Prisma 7.10.1; cập nhật dependency gián tiếp mysql2 lên 3.25.0 bằng npm overrides để xử lý cảnh báo GHSA-f763-mv98-7rv9.
- npm audit và npm audit --omit=dev: 0 vulnerabilities tại thời điểm kiểm tra.
- Prisma validate, Prisma generate, production build và git diff --check đều đạt.

Kết quả kiểm thử sửa lỗi form và giao diện mới trên local (26/12/2026):

- 158/158 tests passed (20 test files).
- 4 regression test cho lỗi ô chọn tự về mặc định sau khi gửi form.
- 1 component test cho menu chung và 4 unit test cho hàm bỏ các tháng trống ở đầu biểu đồ.
- Kiểm tra thủ công ở theme Sáng, Tối và khung 390px: không tràn ngang, menu dưới không che nội dung.
- Kiểm tra bằng bàn phím: di chuyển bằng Tab, Enter và luôn thấy viền focus.
- Lint, typecheck và production build đạt.

## Checklist tính năng

### FP1 – Database

- [x] PostgreSQL trên Neon.
- [x] Prisma schema và migration.
- [x] Seed dữ liệu mẫu.
- [x] Dashboard chỉ đọc.
- [x] Tổng thu, tổng chi và số dư.
- [x] Chi tiêu theo danh mục.
- [x] Định dạng tiền VND.

### FP2 – Transactions

- [x] CRUD giao dịch.
- [x] Server Actions.
- [x] Validation phía server bằng Zod.
- [x] Hiển thị lỗi validation.
- [x] Xác nhận xóa giao dịch.
- [x] Bộ lọc theo thời gian, loại và danh mục.
- [x] Lưu trạng thái lọc trên URL.
- [x] Thông báo bằng Sonner.
- [x] Unit test.

### FP3 – Authentication & Authorization

- [x] Đăng ký và đăng nhập bằng email/mật khẩu.
- [x] Đăng nhập bằng GitHub.
- [x] Liên kết tài khoản GitHub.
- [x] Quản lý session và đăng xuất.
- [x] Data Access Layer.
- [x] Bảo vệ Dashboard và Transactions.
- [x] Phân quyền dữ liệu theo userId từ session.
- [x] Chống IDOR khi sửa và xóa giao dịch.
- [x] Protected API Route Handler.
- [x] Kiểm thử bảo mật bằng hai tài khoản.
- [x] Triển khai FP3 trên Vercel production.
- [x] Kiểm thử thủ công FP3 trên production.

### v1.0 – Final Release

- [x] CRUD Wishlist.
- [x] Validation và phân quyền Wishlist.
- [x] Thanh tiến độ tiết kiệm.
- [x] Tích hợp Wishlist vào Dashboard.
- [x] Kiểm thử Wishlist trên development.
- [x] Kiểm thử Wishlist trên production.
- [x] Biểu đồ chi tiêu theo danh mục.
- [x] Bảng số liệu thay thế cho biểu đồ.
- [x] Thông báo mốc tiết kiệm 50%, 75%, 100%.
- [x] Kiểm thử thông báo mốc tiết kiệm trên development.
- [x] Kiểm thử thông báo mốc tiết kiệm trên production.
- [x] Tính năng mở rộng: Monthly Comparison & Spending Trends.
- [x] Kiểm thử Monthly Comparison trên development.
- [x] Kiểm thử Monthly Comparison trên production.
- [x] Tích hợp shadcn/ui (Radix).
- [x] Component Testing bằng React Testing Library.
- [x] Light/Dark Mode bằng next-themes.
- [x] Kiểm thử Light/Dark Mode trên development.
- [x] Giao diện mới: menu chung, bố cục hai cột và hỗ trợ màn hình điện thoại.
- [ ] Kiểm thử Light/Dark Mode trên production.
- [x] Rà soát Accessibility.
- [x] Hoàn thiện README.md và AI_LOG.md.
- [ ] Kiểm thử nghiệm thu v1.0 trên production.
- [x] GitHub Actions CI xanh cho bản phát hành cuối.
- [x] Git tag v1.0.

## Quyết định kỹ thuật

- Sử dụng số nguyên để lưu tiền VND.
- Sử dụng Prisma Client singleton.
- Sử dụng seed data có ID cố định để tránh trùng dữ liệu.
- Sử dụng Server Component để truy vấn database.
- Sử dụng Server Actions cho thao tác ghi.
- Validate input bằng Zod phía server.
- Sử dụng Better Auth để xác thực người dùng.
- Tập trung logic kiểm tra session trong Data Access Layer.
- Mọi truy vấn giao dịch giới hạn theo userId từ session.
- Sử dụng updateMany/deleteMany với id và userId.
- Lưu trạng thái bộ lọc bằng URL searchParams.
- Xử lý khoảng thời gian theo múi giờ UTC+7.
- Sử dụng Sonner cho thông báo.
- API dữ liệu cá nhân sử dụng Cache-Control: private, no-store.
- Tiến độ tiết kiệm là dữ liệu dẫn xuất từ số dư hiện tại và giá món đồ, không lưu trực tiếp trong database.
- Tái sử dụng WishlistItem trên trang Wishlist và Dashboard.
- Đóng form sửa khi cập nhật thành công.
- Làm mới các route phụ thuộc bằng revalidatePath sau thao tác ghi.
- Sử dụng shadcn/ui (Radix – Nova) và Recharts.
- Tính tỷ lệ chi tiêu từ dữ liệu giao dịch trong tháng hiện tại.
- Sử dụng chung dữ liệu cho biểu đồ và bảng HTML hỗ trợ accessibility.
- Xác định mốc tiết kiệm bằng hàm thuần có unit test.
- Lưu mốc thông báo cao nhất trong lastNotifiedMilestone để duy trì trạng thái qua reload, đăng xuất và nhiều thiết bị.
- Sử dụng updateMany với điều kiện theo userId và mốc cũ để hạn chế thông báo lặp khi có nhiều yêu cầu đồng thời.
- Sử dụng Controlled Components kết hợp onSubmit và startTransition cho TransactionForm và WishlistForm, để ô chọn không bị React 19 reset sau khi gửi form.
- Sử dụng sslmode=verify-full cho kết nối Neon.
- Tổng hợp thu nhập và chi tiêu theo 6 tháng lịch gần nhất, sử dụng múi giờ Việt Nam UTC+7.
- Truy vấn dữ liệu theo userId từ session.
- Tái sử dụng shadcn Chart và Recharts để hiển thị biểu đồ cột.
- Tính xu hướng chi tiêu giữa tháng hiện tại và tháng trước.
- Không tính tỷ lệ thay đổi khi chi tiêu tháng trước bằng 0.
- Không thay đổi database schema cho tính năng Monthly Comparison.
- Dùng next-themes trong Root Layout; hỗ trợ Sáng, Tối, Hệ thống (mặc định), đồng bộ Sonner với theme đang áp dụng và xử lý khác biệt SSR/hydration của bộ chọn.
- Dùng npm overrides để ghim mysql2 3.25.0, không nâng hoặc hạ major version Prisma.
- Dùng font Be Vietnam Pro qua next/font để hiển thị tốt tiếng Việt.
- Khai báo màu bằng token trong globals.css cho cả hai theme, không gắn màu trực tiếp trong từng trang.
- Dùng AppShell và AppNav làm menu chung: thanh bên trên màn hình rộng, thanh dưới trên điện thoại.

## Giới hạn hiện tại

- Tài khoản email hiện có cần thực hiện liên kết GitHub khi không thể liên kết tự động.
- Nếu kết nối bị gián đoạn sau khi database ghi nhận mốc nhưng trước khi client nhận kết quả, toast có thể không xuất hiện.
- Monthly Comparison sử dụng phạm vi cố định 6 tháng gần nhất.
- Số liệu tháng hiện tại chưa phản ánh một tháng hoàn chỉnh.
- Lựa chọn theme lưu theo trình duyệt, không đồng bộ theo tài khoản trên các thiết bị.
- Form giao dịch và Wishlist cần JavaScript để gửi dữ liệu.

## Nhật ký sử dụng AI

Xem [AI_LOG.md](./AI_LOG.md).
