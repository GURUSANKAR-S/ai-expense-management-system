import { useState, useEffect } from "react";
import { useAuth } from "../App";
import {
  Plus,
  Target,
  TrendingUp,
  TrendingDown,
  X,
  Edit2,
  Trash2,
  AlertTriangle,
} from "lucide-react";

interface Budget {
  id: number;
  category: string;
  amount: number;
  period: string;
  spent?: number;
  percentage?: number;
}

const CATEGORIES = [
  "food",
  "transport",
  "shopping",
  "entertainment",
  "bills",
  "healthcare",
  "travel",
  "education",
  "personal",
  "other",
];

const Budgets = () => {
  const { token } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [formData, setFormData] = useState({
    category: "",
    amount: "",
    period: "monthly",
  });

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      const response = await fetch("/api/budgets", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setBudgets(data.budgets || []);
    } catch (error) {
      console.error("Error fetching budgets:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = editingBudget
      ? `/api/budgets/${editingBudget.id}`
      : "/api/budgets";

    const method = editingBudget ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowModal(false);
        setEditingBudget(null);
        resetForm();
        fetchBudgets();
      }
    } catch (error) {
      console.error("Error saving budget:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this budget?")) return;

    try {
      await fetch(`/api/budgets/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchBudgets();
    } catch (error) {
      console.error("Error deleting budget:", error);
    }
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setFormData({
      category: budget.category || "",
      amount: budget.amount.toString(),
      period: budget.period,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      category: "",
      amount: "",
      period: "monthly",
    });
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
      all: "🎯",
    };
    return icons[category || "other"] || "💰";
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return "from-red-500 to-red-600";
    if (percentage >= 80) return "from-amber-500 to-orange-500";
    return "from-emerald-500 to-teal-500";
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + (b.spent || 0), 0);

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden p-6">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh opacity-50" />
      <div className="dot-pattern opacity-20" />
      <div className="noise-overlay" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              Budgets
              <span className="text-2xl">🎯</span>
            </h1>
            <p className="text-slate-400 mt-1">Track your spending limits</p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setEditingBudget(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 px-6 py-3 rounded-xl font-semibold text-white transition-all transform hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/25 btn-shine"
          >
            <Plus className="w-5 h-5" />
            Add Budget
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Budget */}
          <div className="glass-strong rounded-2xl p-6 card-hover animate-slide-left stagger-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-slate-400 text-sm">Total Budget</p>
            <p className="text-2xl font-bold text-white mt-1 gradient-text">
              {formatCurrency(totalBudget)}
            </p>
          </div>

          {/* Total Spent */}
          <div className="glass-strong rounded-2xl p-6 card-hover animate-slide-left stagger-2">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-slate-400 text-sm">Total Spent</p>
            <p className="text-2xl font-bold text-white mt-1">
              {formatCurrency(totalSpent)}
            </p>
          </div>

          {/* Remaining */}
          <div className="glass-strong rounded-2xl p-6 card-hover animate-slide-left stagger-3">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-slate-400 text-sm">Remaining</p>
            <p
              className={`text-2xl font-bold mt-1 ${totalBudget - totalSpent >= 0 ? "text-emerald-400" : "text-red-400"}`}
            >
              {formatCurrency(totalBudget - totalSpent)}
            </p>
          </div>
        </div>

        {/* Budget List */}
        <div className="space-y-4">
          {loading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="glass rounded-xl p-6 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-slate-700 rounded-xl" />
                  <div className="flex-1 space-y-3">
                    <div className="h-5 bg-slate-700 rounded w-1/4" />
                    <div className="h-3 bg-slate-700 rounded w-full" />
                  </div>
                </div>
              </div>
            ))
          ) : budgets.length > 0 ? (
            budgets.map((budget, index) => {
              const percentage = budget.percentage || 0;
              const remaining = budget.amount - (budget.spent || 0);

              return (
                <div
                  key={budget.id}
                  className="glass-strong rounded-2xl p-6 animate-slide-left card-hover"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-slate-700 to-slate-600 rounded-xl flex items-center justify-center text-2xl transform hover:scale-110 transition-transform">
                        {getCategoryIcon(budget.category)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white capitalize">
                          {budget.category || "Overall Budget"}
                        </h3>
                        <p className="text-sm text-slate-400">
                          {budget.period?.charAt(0).toUpperCase() +
                            budget.period?.slice(1)}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(budget)}
                        className="p-2 hover:bg-indigo-500/20 text-slate-400 hover:text-indigo-400 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(budget.id)}
                        className="p-2 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">
                        {formatCurrency(budget.spent || 0)} spent
                      </span>
                      <span
                        className={`font-medium ${percentage >= 100 ? "text-red-400" : percentage >= 80 ? "text-amber-400" : "text-emerald-400"}`}
                      >
                        {formatCurrency(remaining)} left
                      </span>
                    </div>
                    <div className="relative h-3 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`absolute inset-y-0 left-0 bg-gradient-to-r ${getProgressColor(percentage)} rounded-full transition-all duration-1000`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">
                        {Math.round(percentage)}% used
                      </span>
                      <span className="text-slate-500">
                        Budget: {formatCurrency(budget.amount)}
                      </span>
                    </div>
                  </div>

                  {/* Warning */}
                  {percentage >= 100 && (
                    <div className="mt-4 flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2">
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                      <span className="text-sm text-red-400">
                        You've exceeded this budget by{" "}
                        {formatCurrency(Math.abs(remaining))}
                      </span>
                    </div>
                  )}
                  {percentage >= 80 && percentage < 100 && (
                    <div className="mt-4 flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <span className="text-sm text-amber-400">
                        Approaching budget limit ({Math.round(percentage)}%
                        used)
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="glass-strong rounded-2xl p-12 text-center animate-fade-in">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                No budgets set
              </h3>
              <p className="text-slate-400 mb-6">
                Create budgets to track your spending limits
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 px-6 py-3 rounded-xl transition-all transform hover:scale-105"
              >
                <Plus className="w-5 h-5" />
                Create Your First Budget
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative z-10 w-full max-w-md glass-strong rounded-2xl p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">
                {editingBudget ? "Edit Budget" : "Create New Budget"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full appearance-none bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 pr-10 text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">Overall Budget</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {getCategoryIcon(cat)}{" "}
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Budget Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    $
                  </span>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    className="w-full pl-8 pr-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700 focus:border-emerald-500 focus:outline-none text-white placeholder-slate-500"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              {/* Period */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Period
                </label>
                <div className="flex gap-2">
                  {["weekly", "monthly", "yearly"].map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setFormData({ ...formData, period })}
                      className={`flex-1 py-3 rounded-xl border transition-all ${
                        formData.period === period
                          ? "bg-emerald-600 border-emerald-500 text-white"
                          : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      {period.charAt(0).toUpperCase() + period.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl font-semibold text-white transition-all transform hover:scale-[1.02] hover:shadow-lg hover:shadow-emerald-500/25"
              >
                {editingBudget ? "Update Budget" : "Create Budget"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
