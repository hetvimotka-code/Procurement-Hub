import {
  useGetDashboardSummary, getGetDashboardSummaryQueryKey,
  useGetSpendByMonth, getGetSpendByMonthQueryKey,
  useGetSpendByCategory, getGetSpendByCategoryQueryKey,
  useGetRecentActivity, getGetRecentActivityQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Users, FileText, CheckSquare, ShoppingCart, Receipt, DollarSign, Percent, TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

const CATEGORY_COLORS = ["#0ea5e9", "#6366f1", "#8b5cf6", "#f59e0b", "#10b981", "#f43f5e"];

function activityStatusBadge(status: string) {
  if (status === "success") return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 text-xs">Success</Badge>;
  if (status === "warning") return <Badge variant="secondary" className="text-xs">Pending</Badge>;
  return <Badge variant="outline" className="text-xs">{status}</Badge>;
}

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary({ query: { queryKey: getGetDashboardSummaryQueryKey() } });
  const { data: spendByMonth, isLoading: spendLoading } = useGetSpendByMonth({ query: { queryKey: getGetSpendByMonthQueryKey() } });
  const { data: spendByCategory, isLoading: catLoading } = useGetSpendByCategory({ query: { queryKey: getGetSpendByCategoryQueryKey() } });
  const { data: recentActivity, isLoading: activityLoading } = useGetRecentActivity({ query: { queryKey: getGetRecentActivityQueryKey() } });

  const kpis = summary ? [
    { title: "Total Vendors", value: summary.totalVendors, icon: Users, color: "text-primary" },
    { title: "Active RFQs", value: summary.activeRfqs, icon: FileText, color: "text-indigo-500" },
    { title: "Pending Approvals", value: summary.pendingApprovals, icon: CheckSquare, color: "text-amber-500" },
    { title: "Open POs", value: summary.openPurchaseOrders, icon: ShoppingCart, color: "text-emerald-500" },
    { title: "Unpaid Invoices", value: summary.unpaidInvoices, icon: Receipt, color: "text-rose-500" },
    { title: "MTD Spend", value: `$${summary.totalSpendMtd.toLocaleString()}`, icon: DollarSign, color: "text-primary" },
    { title: "Savings", value: `${summary.savingsPercent}%`, icon: Percent, color: "text-emerald-500" },
    { title: "On-time Delivery", value: `${summary.onTimeDeliveryRate}%`, icon: TrendingUp, color: "text-primary" },
  ] : [];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryLoading
          ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-xl" />)
          : kpis.map((kpi, i) => (
            <Card key={i} data-testid={`card-kpi-${i}`}>
              <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 pt-4 px-5">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{kpi.title}</CardTitle>
                <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
              </CardHeader>
              <CardContent className="px-5 pb-4">
                <div className="text-2xl font-bold">{kpi.value}</div>
              </CardContent>
            </Card>
          ))
        }
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spend by Month - spans 2 cols */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Monthly Spend vs Budget</CardTitle>
          </CardHeader>
          <CardContent>
            {spendLoading ? (
              <Skeleton className="h-52 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={spendByMonth} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid hsl(var(--border))" }}
                    formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
                  />
                  <Bar dataKey="budget" fill="hsl(var(--muted))" radius={[3, 3, 0, 0]} name="Budget" maxBarSize={24} />
                  <Bar dataKey="spend" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} name="Spend" maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Spend by Category */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Spend by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {catLoading ? (
              <Skeleton className="h-52 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={spendByCategory}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="45%"
                    outerRadius={70}
                    innerRadius={35}
                  >
                    {spendByCategory?.map((_, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid hsl(var(--border))" }}
                    formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : recentActivity?.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No recent activity.</p>
          ) : (
            <div className="space-y-0 divide-y divide-border">
              {recentActivity?.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between py-3" data-testid={`activity-item-${activity.id}`}>
                  <div>
                    <p className="text-sm font-medium">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                  {activityStatusBadge(activity.status)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
