import { getSession } from "../../../lib/dal";
import { getDateRange } from "../../../lib/finance";
import { transactionFilterSchema } from "../../../lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
  };

  try {
    const session = await getSession();

    if (!session) {
      return Response.json(
        { error: "Chưa đăng nhập" },
        { status: 401, headers },
      );
    }

    const url = new URL(request.url);

    const parsed = transactionFilterSchema.safeParse(
      Object.fromEntries(url.searchParams),
    );

    if (!parsed.success) {
      return Response.json(
        { error: "Bộ lọc không hợp lệ" },
        { status: 400, headers },
      );
    }

    const { range, type, category } = parsed.data;

    const { prisma } = await import("../../../lib/prisma");

    const transactions = await prisma.transaction.findMany({
      where: {
        userId: session.user.id,
        date: getDateRange(range),
        type,
        category,
      },
      orderBy: [
        { date: "desc" },
        { createdAt: "desc" },
      ],
      select: {
        id: true,
        type: true,
        amount: true,
        description: true,
        category: true,
        date: true,
      },
    });

    return Response.json(transactions, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Get transactions failed", error);

    return Response.json(
      { error: "Không thể lấy dữ liệu giao dịch" },
      { status: 500, headers },
    );
  }
}