export const EMAIL = "demo@phy10615.vn";

const MONTHLY_TEMPLATE = [
  { day: 1, type: "INCOME", category: "SALARY", amount: 6_000_000, description: "Lương tháng" },
  { day: 1, type: "EXPENSE", category: "BILLS", amount: 1_800_000, description: "Tiền trọ" },
  { day: 2, type: "EXPENSE", category: "FOOD", amount: 45_000, description: "Ăn trưa" },
  { day: 2, type: "EXPENSE", category: "FOOD", amount: 30_000, description: "Ăn sáng" },
  { day: 3, type: "EXPENSE", category: "TRANSPORT", amount: 120_000, description: "Đổ xăng" },
  { day: 3, type: "EXPENSE", category: "SHOPPING", amount: 250_000, description: "Mua quần áo" },
  { day: 4, type: "EXPENSE", category: "ENTERTAINMENT", amount: 150_000, description: "Xem phim" },
  { day: 4, type: "EXPENSE", category: "FOOD", amount: 80_000, description: "Ăn tối" },
  { day: 5, type: "EXPENSE", category: "BILLS", amount: 200_000, description: "Tiền Internet" },
  { day: 5, type: "INCOME", category: "OTHER", amount: 1_000_000, description: "Thu nhập làm thêm" },
  { day: 6, type: "EXPENSE", category: "TRANSPORT", amount: 60_000, description: "Di chuyển" },
  { day: 7, type: "EXPENSE", category: "FOOD", amount: 100_000, description: "Mua thực phẩm" },
  { day: 8, type: "EXPENSE", category: "ENTERTAINMENT", amount: 90_000, description: "Cà phê cùng bạn" },
  { day: 9, type: "EXPENSE", category: "INVESTMENT", amount: 500_000, description: "Đầu tư" },
  { day: 10, type: "EXPENSE", category: "OTHER", amount: 75_000, description: "Chi phí phát sinh" },
] as const;

const MONTHS = ["2026-11", "2026-12"];

export const ROWS = MONTHS.flatMap((month) =>
  MONTHLY_TEMPLATE.map(({ day, ...row }, index) => {
    let amount: number = row.amount;

    if (month === "2026-12") {
      if (row.category === "SHOPPING") {
        amount += 100_000;
      }

      if (row.category === "INVESTMENT") {
        amount += 150_000;
      }
    }

    const date = new Date(
      `${month}-${String(day).padStart(2, "0")}T12:00:00+07:00`
    );

    return {
      ...row,
      id: `seed-${month}-${index + 1}`,
      amount,
      date,
    };
  })
);

export const WISHLIST = [
  {
    id: "seed-headphones",
    name: "Tai nghe",
    cost: 2_000_000,
    priority: "LOW",
  },
  {
    id: "seed-tablet",
    name: "Máy tính bảng",
    cost: 8_000_000,
    priority: "MEDIUM",
  },
  {
    id: "seed-laptop",
    name: "Laptop",
    cost: 20_000_000,
    priority: "HIGH",
  },
] as const;