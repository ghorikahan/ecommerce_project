import { connectToDatabase } from "@/lib/mongodb";
import { getDashboardDateRanges } from "@/lib/date-ranges";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

export interface AdminDashboardStats {
  orders: {
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
    cancelledOrRejected: number;
    returnRequested: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    total: number;
    last7Days: Array<{ date: string; label: string; amount: number }>;
  };
  inventory: {
    totalProducts: number;
    totalCustomers: number;
    lowStockProducts: ReturnType<typeof serializeProduct>[];
  };
  recentOrders: ReturnType<typeof serializeOrder>[];
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await connectToDatabase();
  const ranges = getDashboardDateRanges();

  const [
    statusCounts,
    revenueSummary,
    dailyRevenueAgg,
    totalProducts,
    totalCustomers,
    lowStockDocs,
    recentOrderDocs,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    RevenueEntry.aggregate<{
      today: number;
      yesterday: number;
      thisWeek: number;
      lastWeek: number;
      total: number;
    }>([
      {
        $group: {
          _id: null,
          today: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", ranges.todayStart] },
                    { $lte: ["$createdAt", ranges.now] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          yesterday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", ranges.yesterdayStart] },
                    { $lt: ["$createdAt", ranges.todayStart] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          thisWeek: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", ranges.thisWeekStart] },
                    { $lte: ["$createdAt", ranges.now] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          lastWeek: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", ranges.lastWeekStart] },
                    { $lt: ["$createdAt", ranges.lastWeekEnd] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          total: { $sum: "$amount" },
        },
      },
    ]),
    RevenueEntry.aggregate<{ _id: string; amount: number }>([
      { $match: { createdAt: { $gte: ranges.sevenDaysAgoStart } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const countMap = new Map(statusCounts.map((s) => [s._id, s.count]));
  const totalOrders = statusCounts.reduce((acc, s) => acc + s.count, 0);

  const dailyMap = new Map(dailyRevenueAgg.map((d) => [d._id, d.amount]));
  const last7Days: Array<{ date: string; label: string; amount: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(ranges.todayStart);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    last7Days.push({
      date: key,
      label: d.toLocaleDateString("en-IN", { weekday: "short" }),
      amount: dailyMap.get(key) ?? 0,
    });
  }

  const rev = revenueSummary[0];

  return {
    orders: {
      total: totalOrders,
      pending: countMap.get("PENDING") ?? 0,
      inProgress:
        (countMap.get("CONFIRMED") ?? 0) + (countMap.get("SHIPPED") ?? 0),
      delivered: countMap.get("DELIVERED") ?? 0,
      cancelledOrRejected:
        (countMap.get("CANCELLED") ?? 0) + (countMap.get("REJECTED") ?? 0),
      returnRequested: countMap.get("RETURN_REQUESTED") ?? 0,
    },
    revenue: {
      today: rev?.today ?? 0,
      yesterday: rev?.yesterday ?? 0,
      thisWeek: rev?.thisWeek ?? 0,
      lastWeek: rev?.lastWeek ?? 0,
      total: rev?.total ?? 0,
      last7Days,
    },
    inventory: {
      totalProducts,
      totalCustomers,
      lowStockProducts: lowStockDocs.map((doc) => serializeProduct(doc)),
    },
    recentOrders: recentOrderDocs.map((doc) => serializeOrder(doc)),
  };
}
