import { useState, useEffect } from "react";
import { useAuth } from "../App";
import {
  Wallet,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Target,
  Calendar,
  ChevronRight,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Link } from "react-router-dom";

interface Summary {
  total: number;
  monthly: number;
  budget: number;
  categoryBreakdown: { category: string; total: number }[];
}

const COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#10b981",
  "#f59e0b",
  "#06b6d4",
  "#ef4444",
  "#84cc16",
  "#f97316",
  "#14b8a6",
];

const Dashboard = () => {
  const { token } = useAuth();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentExpenses, setRecentExpenses] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [summaryRes, recentRes] = await Promise.all([
        fetch("/api/analytics/summary", { headers }),
        fetch("/api/expenses?limit=5&sortBy=date&sortOrder=DESC", { headers }),
      ]);

      const summaryData = await summaryRes.json();
      const recentData = await recentRes.json();

      setSummary(summaryData);
      setRecentExpenses(recentData.expenses || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount || 0);
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      food: "🍕",
      transport: "🚗",
      shopping: "🛒",
      entertainment: "🎬",
      bills: "📄",
      healthcare: "🏥",
      travel: "✈️",
      education: "📚",
      personal: "💆",
      other: "📦",
    };
    return icons[category] || "💰";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-indigo-500/30 rounded-full" />
            <div className="absolute top-0 left-0 w-20 h-20 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin" />
          </div>
          <p className="mt-4 text-slate-400 animate-pulse">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 gradient-mesh opacity-50" />
      <div className="dot-pattern opacity-20" />
      <div className="noise-overlay" />

      <div className="relative z-10 p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              Dashboard
              <span className="text-2xl animate-bounce-slow">📊</span>
            </h1>
            <p className="text-slate-400 mt-1">
              Welcome back! Here's your financial overview
            </p>
          </div>
          <div className="flex items-center gap-2 glass rounded-xl px-4 py-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-sm text-slate-300">AI Powered</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Spent */}
          <div className="glass-strong rounded-2xl p-6 card-hover animate-slide-left stagger-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <span className="text-emerald-400 flex items-center text-sm font-medium">
                <ArrowUpRight className="w-4 h-4" />
                +12.5%
              </span>
            </div>
            <p className="text-slate-400 text-sm">Total Spent</p>
            <p className="text-2xl font-bold text-white mt-1 gradient-text">
              {formatCurrency(summary?.total || 0)}
            </p>
          </div>

          {/* Monthly Spending */}
          <div className="glass-strong rounded-2xl p-6 card-hover animate-slide-left stagger-2">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <span className="text-red-400 flex items-center text-sm font-medium">
                <ArrowDownRight className="w-4 h-4" />
                -3.2%
              </span>
            </div>
            <p className="text-slate-400 text-sm">This Month</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatCurrency(summary?.monthly || 0)}
            </p>
          </div>

          {/* Budget */}
          <div className="glass-strong rounded-2xl p-6 card-hover animate-slide-left stagger-3">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <PiggyBank className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-slate-400 text-sm">Monthly Budget</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatCurrency(summary?.budget || 2000)}
            </p>
            <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-1000"
                style={{
                  width: `${Math.min(((summary?.monthly || 0) / (summary?.budget || 2000)) * 100, 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Savings */}
          <div className="glass-strong rounded-2xl p-6 card-hover animate-slide-left stagger-4">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-slate-400 text-sm">Remaining</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatCurrency(
                Math.max(
                  (summary?.budget || 2000) - (summary?.monthly || 0),
                  0,
                ),
              )}
            </p>
            <p className="text-emerald-400 text-xs mt-2">On track! 🎯</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Breakdown */}
          <div className="glass-strong rounded-2xl p-6 animate-slide-left stagger-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">
                Spending by Category
              </h2>
              <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse" />
            </div>
            <div className="h-64">
              {summary?.categoryBreakdown &&
              summary.categoryBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary.categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="total"
                    >
                      {summary.categoryBreakdown.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: "12px",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-5xl mb-3">📊</div>
                    <p className="text-slate-400">No expenses yet</p>
                    <p className="text-slate-500 text-sm">
                      Add your first expense to see analytics
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top Categories Bar Chart */}
          <div className="glass-strong rounded-2xl p-6 animate-slide-left stagger-3">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">
                Top Categories
              </h2>
              <Link
                to="/expenses"
                className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1 group"
              >
                View All
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="h-64">
              {summary?.categoryBreakdown &&
              summary.categoryBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={summary.categoryBreakdown.slice(0, 5)}
                    layout="vertical"
                  >
                    <XAxis type="number" stroke="#64748b" />
                    <YAxis
                      type="category"
                      dataKey="category"
                      stroke="#64748b"
                      width={80}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: "12px",
                      }}
                    />
                    <Bar dataKey="total" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-5xl mb-3">📈</div>
                    <p className="text-slate-400">Start tracking</p>
                    <p className="text-slate-500 text-sm">
                      Your spending trends will appear here
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-strong rounded-2xl p-6 animate-fade-in stagger-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">
              Recent Transactions
            </h2>
            <Link
              to="/expenses"
              className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1 group"
            >
              See All
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {recentExpenses.length > 0 ? (
            <div className="space-y-3">
              {recentExpenses.map((expense, index) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-colors group animate-slide-left"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-600 rounded-xl flex items-center justify-center text-lg">
                      {getCategoryIcon(expense.category)}
                    </div>
                    <div>
                      <p className="font-medium text-white">
                        {expense.merchant ||
                          expense.description ||
                          expense.category}
                      </p>
                      <p className="text-sm text-slate-400">
                        {expense.category} •{" "}
                        {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white">
                      -{formatCurrency(expense.amount)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {expense.payment_method || "Card"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4 animate-bounce-slow">💸</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                No transactions yet
              </h3>
              <p className="text-slate-400 mb-4">
                Start tracking your expenses to see them here
              </p>
              <Link
                to="/expenses"
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl transition-all hover:scale-105"
              >
                Add Expense
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
