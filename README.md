# Finance Planner

Đồ án cá nhân môn PHY10615 – Phát triển ứng dụng web.

Finance Planner là ứng dụng web quản lý tài chính cá nhân,
hỗ trợ theo dõi thu chi, phân tích chi tiêu và lập mục tiêu
tiết kiệm.

## Tiến độ

Milestone hiện tại: FP3 – Authentication & Authorization.

Đang triển khai: FP3.1 – Authentication Foundation.
## Công nghệ

- Next.js 16.4.6 – App Router
- React 19
- TypeScript
- Tailwind CSS 4
- PostgreSQL – Neon
- Prisma ORM 7.10.1
- Node.js 24
- Vitest 5.1.2
- GitHub Actions
- Zod 4
- Sonner 2
- Better Auth 1.7.30
- Better Auth Prisma Adapter 1.7.30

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

Tạo file .env từ .env.example và điền thông tin
kết nối PostgreSQL của môi trường phát triển.

| Biến | Mục đích |
|---|---|
| DATABASE_URL | Kết nối pooled dành cho ứng dụng |
| DATABASE_URL_UNPOOLED | Kết nối trực tiếp cho Prisma CLI |
| BETTER_AUTH_SECRET | Khóa bí mật phục vụ xác thực |
| BETTER_AUTH_URL | Địa chỉ gốc của ứng dụng |
| DEMO_PASSWORD | Mật khẩu dành riêng cho tài khoản demo |
| GITHUB_CLIENT_ID | Định danh GitHub OAuth App |
| GITHUB_CLIENT_SECRET | Khóa bí mật GitHub OAuth App |

Không commit file .env lên GitHub.

### 4. Thiết lập database

Chỉ thực hiện trên database development.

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

Dashboard: http://localhost:3000/dashboard

## Kiểm thử

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm audit
```

## Checklist tính năng

### FP1 – Database

- [x] Kết nối PostgreSQL trên Neon.
- [x] Prisma schema và migration.
- [x] Seed 30 giao dịch trong hai tháng.
- [x] Seed 3 món wishlist.
- [x] Dashboard chỉ đọc.
- [x] Hiển thị tổng thu, tổng chi và số dư.
- [x] Hiển thị chi tiêu theo danh mục.
- [x] Định dạng tiền VND.

### FP2 – Transactions

### FP2 – Transactions

- [x] CRUD giao dịch.
- [x] Server Actions.
- [x] Validation bằng Zod 4 phía server.
- [x] Hiển thị lỗi dưới từng trường.
- [x] Hộp xác nhận xóa giao dịch.
- [x] Bộ lọc thời gian, loại và danh mục.
- [x] Trạng thái bộ lọc lưu trên URL.
- [x] Lọc dữ liệu phía server.
- [x] Thông báo bằng Sonner.
- [x] Unit test cho logic và validation.

### FP3 – Authentication

### FP3 – Authentication & Authorization

- [x] Tích hợp Better Auth 1.7.
- [x] Prisma Auth schema và migration.
- [x] Auth Route Handler.
- [x] Bổ sung credential cho tài khoản demo.
- [x] Đăng ký và đăng nhập bằng email/mật khẩu.
- [x] Đăng nhập bằng GitHub.
- [x] Hiển thị tên người dùng và đăng xuất.
- [x] Liên kết tài khoản GitHub với tài khoản hiện có.
- [ ] Data Access Layer – requireUser().
- [ ] Phân quyền dữ liệu theo người dùng.
- [ ] API giao dịch được bảo vệ.

### Final

- [ ] CRUD wishlist.
- [ ] Biểu đồ chi tiêu.
- [ ] Tiến độ tiết kiệm.
- [ ] Thông báo mốc tiết kiệm.
- [ ] Tính năng mở rộng.
- [ ] Light/Dark mode.
- [ ] Component test.
- [ ] Triển khai Vercel production.

## Dữ liệu mẫu

- Người dùng: demo@phy10615.vn
- Số giao dịch: 30
- Số món wishlist: 3
- Tổng thu: 14.000.000 VND
- Tổng chi: 7.250.000 VND
- Số dư: 6.750.000 VND

Đây là dữ liệu giả lập, không phải dữ liệu tài chính thật.
Tài khoản demo đã được tạo credential bằng Better Auth.
Luồng đăng nhập thực tế sẽ được kiểm chứng tại FP3.2.
## Quyết định kỹ thuật

- Sử dụng số nguyên để lưu tiền VND.
- Sử dụng Prisma Client singleton.
- Sử dụng ID cố định và skipDuplicates cho seed data.
- Sử dụng Server Component để truy vấn database.
- Giới hạn truy vấn nghiệp vụ theo userId.
- Sử dụng npm overrides cho effect@3.22.1 để xử lý cảnh báo bảo mật dependency mà vẫn giữ Prisma 7.
- Sử dụng Zod 4 để kiểm tra dữ liệu tại runtime.
- Sử dụng Server Actions cho các thao tác ghi.
- Sử dụng updateMany/deleteMany với id và userId.
- Lưu trạng thái bộ lọc bằng URL searchParams.
- Xác định khoảng thời gian theo múi giờ UTC+7.
- Sử dụng Sonner cho thông báo kết quả thao tác.
- Sử dụng Better Auth với Prisma Adapter để quản lý xác thực và session.
- Giữ nguyên bảng User và các quan hệ dữ liệu khi mở rộng schema xác thực.
- Review migration SQL trước khi áp dụng vào database.
- Sử dụng cơ chế băm mật khẩu của Better Auth.
- Tách script tạo demo credential khỏi script seed dữ liệu nghiệp vụ.
- Sử dụng dynamic import trong Auth Route Handler để tránh khởi tạo database không cần thiết khi build.

## Giới hạn hiện tại

- Dashboard và giao dịch hiện sử dụng người dùng demo.
- Chưa có xác thực và phân quyền theo session.
- Chưa có Route Handler được bảo vệ bằng authentication.
- Không sử dụng phiên bản FP2 công khai để lưu dữ liệu cá nhân.
- Đã tích hợp nền tảng Better Auth nhưng chưa hoàn thiện giao diện đăng nhập.
- Dashboard và Transactions vẫn sử dụng người dùng demo.
- Chưa kiểm tra quyền truy cập dữ liệu theo session.
- Chưa có Route Handler giao dịch được bảo vệ.
- Chưa triển khai GitHub OAuth.
- Không triển khai công khai khi chưa hoàn thiện phân quyền.

## Nhật ký sử dụng AI

Xem [AI_LOG.md](./AI_LOG.md).