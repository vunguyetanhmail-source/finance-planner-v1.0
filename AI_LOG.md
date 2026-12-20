# AI_LOG – Nhật ký sử dụng AI

> Mức AI của bài này: Mức 3 (AI cộng tác).
> Khai báo trung thực không bị trừ điểm. Không khai báo = vi phạm liêm chính học thuật.

| Ngày | Công cụ | Việc nhờ AI | Prompt (tóm tắt) | Kết quả dùng thế nào | Mình đã kiểm chứng / sửa gì | Commit/PR |
|---|---|---|---|---|---|---|

## Tự đánh giá cuối bài

- Phần mình tự làm hoàn toàn:
- Phần AI giúp nhiều nhất và mình đã hiểu nó thế nào:
- Một lần AI sai và cách mình phát hiện:

| 2026-12-11 | ChatGPT | Hướng dẫn khởi tạo Next.js và Git | Giải thích quy trình khởi tạo dự án theo yêu cầu PHY10615 | Thực hiện khởi tạo project trên máy local | Kiểm tra Next.js 16.4.6, lint, build và localhost; tắt Cache Components và Partial Prefetching theo slide tuần 7 | Chưa commit |

| 2026-12-11 | ChatGPT | Thiết lập testing và CI | Giải thích lint, typecheck, Vitest, unit test và GitHub Actions | Thiết lập scripts, calculateBalance, 4 unit test và CI workflow | Xử lý ERESOLVE do @types/node không tương thích; cố tình đổi phép trừ thành phép cộng khiến 3 test fail, khôi phục thì 4 test pass; lint, typecheck và build thành công | Chưa commit/push |

| 2026-12-11 | ChatGPT | FP1.1 — Database Connection | Hướng dẫn kết nối Neon, thiết lập Prisma ORM 7 và xử lý lỗi dependency | Cấu hình .env, prisma.config.ts; cài Prisma 7.10.1 và sử dụng overrides để cập nhật effect lên 3.22.1 | Kiểm tra phiên bản dependencies, Prisma validate, direct và pooled connection thành công; sửa lỗi PowerShell; npm audit giảm từ 3 cảnh báo High xuống 0 | Chưa commit/push |

| 2026-12-11 | ChatGPT | FP1.2 — Database Schema & Migration | Hướng dẫn thiết kế ERD, Prisma schema, migration và Prisma Client theo đề bài | Khai báo enum, model, quan hệ, index; tạo migration, sinh Prisma Client, thiết lập lib/prisma.ts và cập nhật CI | Prisma validate thành công; 1 migration đã đồng bộ với Neon; sửa cấu trúc YAML; kiểm tra .gitignore; lint, typecheck, 4 unit test và build đều đạt; npm audit báo 0 vulnerabilities | Đã commit |

| 2026-12-11 | ChatGPT | FP1.3 — Seed Data | Hướng dẫn tạo dữ liệu mẫu, seed script, idempotency và kiểm chứng SQL | Tạo 30 giao dịch trong hai tháng và 3 wishlist; sử dụng upsert, createMany và skipDuplicates để tránh trùng dữ liệu | Chạy seed hai lần thành công, không sinh bản ghi trùng; SQL xác nhận tổng thu 14.000.000 VND, tổng chi 7.250.000 VND, số dư 6.750.000 VND; lint, typecheck, 4/4 unit test và build đạt; npm audit báo 0 vulnerabilities | Nhánh feat/database |

| 2026-12-11 | ChatGPT | FP1.4 — Read-only Dashboard | Hướng dẫn Server Component, Prisma aggregate, groupBy, Promise.all và định dạng VND | Xây dựng dashboard chỉ đọc, truy vấn theo demo user, hiển thị tổng thu, tổng chi, số dư và chi tiêu theo danh mục; bổ sung 3 unit test formatVND | Kiểm tra SQL trên Neon, xác nhận kết quả phân nhóm chi tiêu; phát hiện và sửa lỗi comment trong JSX; Dashboard khớp với SQL; lint, typecheck, 7/7 unit test và build đều đạt; npm audit báo 0 vulnerabilities | Nhánh feat/database |

| 2026-12-11 | ChatGPT | FP1.5 — Verification & Release | Hướng dẫn nghiệm thu FP1, chuẩn hóa tài liệu, kiểm tra bảo mật và quy trình Git | Cập nhật README, AI_LOG và chuẩn bị phát hành milestone fp1 | Bổ sung kết quả kiểm thử và rà soát thực tế trước khi commit | Nhánh feat/database |

| 2026-12-12 | ChatGPT | FP2.1 — Transaction Validation & Zod | Hướng dẫn xây dựng validation schema, FormState, readValues và unit test theo đề bài và slide Tuần 9 | Cài đặt Zod 4.6.7; xây dựng lib/validation.ts và tests/validation.test.ts; tái sử dụng enum Prisma và kiểm tra giới hạn số tiền theo kiểu Int | Kiểm tra phiên bản Zod; npm audit báo 0 vulnerabilities; Prisma generate, 26/26 unit test, lint, typecheck và build đều đạt theo kết quả kiểm thử local | feat/transactions — feat(validation): Kiểm tra dữ liệu giao dịch bằng Zod 4 |

| 2026-12-12 | ChatGPT | FP2.2 — Read & Create Transaction | Hướng dẫn xây dựng Server Action, form useActionState, trang danh sách giao dịch và unit test theo slide Tuần 9 | Xây dựng trang transactions, chức năng thêm giao dịch, validation phía server, xử lý lỗi và revalidatePath cho transactions và dashboard; bổ sung 5 unit test sử dụng mock Prisma | 31/31 unit test, lint, typecheck và build đều đạt; kiểm tra giao dịch thử 50.000 VND, Dashboard hiển thị tổng thu 14.000.000 VND, tổng chi 7.300.000 VND và số dư 6.700.000 VND đúng dự kiến | Nhánh feat/transactions |

| 2026-12-12 | ChatGPT | FP2.3 — Update & Delete Transaction | Hướng dẫn hoàn thiện CRUD, validate ID, tái sử dụng form và kiểm thử Server Actions theo đề bài và slide Tuần 9–10 | Xây dựng updateTransaction, deleteTransaction; sử dụng updateMany/deleteMany với id và userId; tái sử dụng TransactionForm; bổ sung hộp xác nhận xóa và 9 unit test | 40/40 unit test, lint, typecheck và build đạt; kiểm thử sửa, validation, hủy xóa, xóa, reload và đối chiếu Dashboard với dữ liệu dự kiến; khôi phục baseline FP1 | Nhánh feat/transactions |

| 2026-12-13 | ChatGPT | FP2.4 — URL Filters | Hướng dẫn xây dựng URL state, Zod filter schema, getDateRange và truy vấn Prisma theo slide Tuần 9 | Triển khai bộ lọc thời gian, loại và danh mục bằng searchParams; xử lý khoảng thời gian theo UTC+7; bổ sung 11 unit test | Kiểm thử các tổ hợp bộ lọc, reload, chia sẻ URL, URL không hợp lệ và CRUD đều đạt; cố tình đổi logic lùi một tháng thành hai tháng khiến đúng 2 test thất bại, khôi phục code thì 51/51 test pass; lint, typecheck và build đạt | Nhánh feat/transactions |

| 2026-12-13 | ChatGPT | FP2.5 — Verification & Release | Rà soát đề bài và slide Tuần 9, bổ sung spendingByCategory, Sonner và chuẩn hóa tài liệu | Bổ sung hàm tổng hợp chi tiêu, 4 unit test, toast cho CRUD; cập nhật README và AI_LOG | 55/55 unit test, lint, typecheck, build đạt; kiểm thử thông báo CRUD, bộ lọc URL và đối chiếu số liệu Dashboard; kiểm tra npm audit | Nhánh feat/transactions |

| 2026-12-13 | ChatGPT | FP3.1 — Authentication Foundation | Hướng dẫn tích hợp Better Auth 1.7, Prisma Auth schema, migration an toàn, Auth Route Handler và seed demo credential theo đề bài và slide Tuần 10 | Cài Better Auth 1.7.30 và Prisma Adapter; cấu hình biến môi trường, auth handler; mở rộng schema; tạo migration và script seed credential sử dụng hashPassword | Kiểm tra peer dependencies; review migration SQL; xác nhận giữ nguyên User ID, 31 giao dịch và 3 wishlist sau migration; sửa lỗi cú pháp PowerShell bằng Join-Path; kiểm tra credential bằng SQL và idempotency; Auth API trả 200 OK và null khi chưa đăng nhập; lint, typecheck, 55/55 unit test và build đạt; npm audit báo 0 vulnerabilities | Nhánh feat/auth |

| 2026-12-13 | ChatGPT | FP3.2 — Authentication Flow | Hướng dẫn xây dựng Auth Client, giao diện đăng ký/đăng nhập, quản lý session, GitHub OAuth và debug Account Linking | Triển khai authClient, trang login, đăng xuất, GitHub Provider và Explicit Account Linking | Kiểm thử email/mật khẩu, tài khoản demo, session persistence và GitHub OAuth; phân tích lỗi account_not_linked bằng SQL và DevTools Network; xử lý bằng linkSocial mà không vô hiệu hóa cơ chế bảo mật; xác nhận hai phương thức đăng nhập liên kết cùng User ID | Nhánh feat/auth |

| 2026-12-20 | ChatGPT | FP3.3 — Data Access Layer & Authorization | Hướng dẫn triển khai requireUser, phân quyền theo session và kiểm thử IDOR theo slide Tuần 10 | Thay thế người dùng demo bằng session user, cập nhật Dashboard và CRUD giao dịch, bổ sung 5 unit test bảo mật | 60/60 unit test, lint, typecheck, build và npm audit đạt; kiểm thử thủ công bằng hai tài khoản, xác nhận phân tách dữ liệu và từ chối sửa/xóa giao dịch trái phép; kiểm tra truy cập sau đăng xuất | Nhánh feat/auth |

| 2026-12-20 | ChatGPT | FP3.4 — Protected API Route Handler | Hướng dẫn xây dựng GET /api/transactions, xác thực session, validate bộ lọc bằng Zod và kiểm thử API theo slide Tuần 10 | Triển khai Route Handler có phân quyền theo session.user.id, HTTP status code, Cache-Control và 7 unit test | Phát hiện và sửa lỗi đặt sai thư mục Route Handler; kiểm tra dữ liệu độc lập giữa hai tài khoản, bộ lọc hợp lệ và không hợp lệ; curl xác nhận HTTP 401 khi chưa đăng nhập; 67/67 unit test, lint, typecheck, build đạt; npm audit báo 0 vulnerabilities | Nhánh feat/auth |

| 2026-12-20 | ChatGPT | FP3.5 — Verification & Release | Đối chiếu yêu cầu đề bài, rà soát bảo mật và hướng dẫn chuẩn bị phát hành FP3 | Rà soát DAL, Server Actions, Route Handler, điều kiện userId và cập nhật README | Kiểm tra Git không theo dõi .env; rà soát các truy vấn nghiệp vụ và kết quả 67/67 unit test; đối chiếu kết quả kiểm thử IDOR và HTTP 401 | Nhánh feat/auth |

| 2026-12-20 | ChatGPT | FP3.6 — Production Deployment & Verification | Hướng dẫn thiết lập môi trường production, Neon database riêng, Prisma migration, cấu hình Vercel, GitHub OAuth và nghiệm thu | Triển khai FP3 trên Vercel; cấu hình biến môi trường production; sửa lỗi Output Directory; xử lý account_not_linked bằng explicit account linking; bổ sung chuyển hướng trang chủ bằng redirect | Hai migration thành công; Vercel Ready; 9/9 test case production đạt; kiểm thử chuyển hướng trang chủ trên localhost trong hai trạng thái đăng nhập đều đạt | Nhánh fix/production-entry |

| 2026-12-20 | ChatGPT | v1.0 – Wishlist Validation & Business Logic | Xây dựng Zod schema và hàm tính tiến độ Wishlist theo đề bài | Triển khai wishlistSchema, wishlistProgress và 22 unit test mới | Kiểm tra các trường hợp giá không hợp lệ, số dư âm và giới hạn 0–100% | b392b24 |
| 2026-12-20 | ChatGPT | v1.0 – Wishlist Server Actions & Authorization | Áp dụng kiến trúc Transaction CRUD cho Wishlist | Triển khai Create, Update, Delete với requireUser, Zod và userId; bổ sung 15 unit test | Xác nhận 104/104 unit test đạt, kiểm tra các trường hợp không có session, sai dữ liệu và sai quyền sở hữu | 6c4f25d |
| 2026-12-20 | ChatGPT | v1.0 – Wishlist UI | Xây dựng giao diện quản lý mục tiêu tiết kiệm | Tạo trang Wishlist, form, danh sách và thanh tiến độ | Phát hiện form sửa không tự đóng và mức ưu tiên hiển thị sai sau khi lưu; sửa bằng Controlled Components và callback onSaved; xử lý lỗi 404 do thiếu page.tsx | 5c57e88 |
| 2026-12-20 | ChatGPT | v1.0 – Wishlist Dashboard Integration Integration | Tích hợp Wishlist vào Dashboard và đồng bộ tiến độ khi giao dịch thay đổi | Tái sử dụng component WishlistItem, bổ sung truy vấn có userId và revalidation | Kiểm thử D01–D06 đạt; phát hiện hai assertion đặt sai trong test và sửa lại, xác nhận 104/104 test đạt | 9b88de1 |
| 2026-12-20 | ChatGPT | v1.0 – Wishlist Verification & Release | Rà soát bảo mật, kiểm thử và chuẩn bị phát hành Wishlist | Kiểm thử phân quyền, cập nhật README và AI_LOG | S01–S05 đạt; lint, typecheck, build đạt; npm audit báo 0 vulnerabilities; kiểm tra Git không theo dõi .env thật | Nhánh feat/wishlist |
| 2026-12-20 | ChatGPT | v1.0 – Wishlist Production Verification | Kiểm thử Wishlist trên production | Nghiệm thu CRUD, phân quyền và đồng bộ Dashboard | W01–W08 đạt | 892a76f |
| 2026-12-20 | ChatGPT | v1.0 – shadcn/ui Setup | Khởi tạo shadcn/ui theo yêu cầu đề bài | Cài đặt Radix – Nova và Chart; loại bỏ dangerouslySetInnerHTML | 104/104 unit test đạt; lint, typecheck, build đạt | ce40ade |
| 2026-12-20 | ChatGPT | v1.0 – Expense Chart | Xây dựng biểu đồ chi tiêu tháng hiện tại | Tính tỷ lệ, tích hợp Pie Chart và bảng số liệu | 108/108 unit test và C01–C08 đạt | 4e7f9c1 |