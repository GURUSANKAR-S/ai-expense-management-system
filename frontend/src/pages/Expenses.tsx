import { useState, useEffect } from "react";
import { useAuth } from "../App";
import {
  Plus,
  Search,
  Trash2,
  Edit2,
  ChevronDown,
  Calendar,
  CreditCard,
  Tag,
  ArrowUpDown,
  X,
  Check,
} from "lucide-react";

interface Expense {
  id: number;
  amount: number;
  category: string;
  description: string;
  merchant: string;
  date: string;
  payment_method: string;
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

const Expenses = () => {
  const { token } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("DESC");

  // Form state
  const [formData, setFormData] = useState({
    amount: "",
    category: "food",
    description: "",
    merchant: "",
    date: new Date().toISOString().split("T")[0],
    payment_method: "card",
  });

  useEffect(() => {
    fetchExpenses();
  }, [searchTerm, categoryFilter, sortBy, sortOrder]);

  const fetchExpenses = async () => {
    try {
      const params = new URLSearchParams({
        sortBy,
        sortOrder,
        ...(searchTerm && { search: searchTerm }),
        ...(categoryFilter && { category: categoryFilter }),
      });

      const response = await fetch(`/api/expenses?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setExpenses(data.expenses || []);
    } catch (error) {
      console.error("Error fetching expenses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = editingExpense
      ? `/api/expenses/${editingExpense.id}`
      : "/api/expenses";

    const method = editingExpense ? "PUT" : "POST";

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
        setEditingExpense(null);
        resetForm();
        fetchExpenses();
      }
    } catch (error) {
      console.error("Error saving expense:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    try {
      await fetch(`/api/expenses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchExpenses();
    } catch (error) {
      console.error("Error deleting expense:", error);
    }
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      amount: expense.amount.toString(),
      category: expense.category,
      description: expense.description || "",
      merchant: expense.merchant || "",
      date: expense.date,
      payment_method: expense.payment_method || "card",
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      amount: "",
      category: "food",
      description: "",
      merchant: "",
      date: new Date().toISOString().split("T")[0],
      payment_method: "card",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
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
              Expenses
              <span className="text-2xl">💰</span>
            </h1>
            <p className="text-slate-400 mt-1">Manage your transactions</p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setEditingExpense(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-6 py-3 rounded-xl font-semibold text-white transition-all transform hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 btn-shine"
          >
            <Plus className="w-5 h-5" />
            Add Expense
          </button>
        </div>

        {/* Filters */}
        <div className="glass-strong rounded-2xl p-4 mb-6 animate-slide-left">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search expenses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-none text-white placeholder-slate-500 transition-all"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="appearance-none bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 pr-10 text-white focus:border-indigo-500 focus:outline-none cursor-pointer"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {getCategoryIcon(cat)}{" "}
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-5 h-5 text-slate-400" />
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [by, order] = e.target.value.split("-");
                  setSortBy(by);
                  setSortOrder(order);
                }}
                className="bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none cursor-pointer"
              >
                <option value="date-DESC">Newest First</option>
                <option value="date-ASC">Oldest First</option>
                <option value="amount-DESC">Highest Amount</option>
                <option value="amount-ASC">Lowest Amount</option>
              </select>
            </div>
          </div>
        </div>

        {/* Expenses List */}
        <div className="space-y-3">
          {loading ? (
            // Loading skeleton
            [...Array(5)].map((_, i) => (
              <div key={i} className="glass rounded-xl p-4 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-700 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-700 rounded w-1/3" />
                    <div className="h-3 bg-slate-700 rounded w-1/4" />
                  </div>
                  <div className="h-5 bg-slate-700 rounded w-20" />
                </div>
              </div>
            ))
          ) : expenses.length > 0 ? (
            expenses.map((expense, index) => (
              <div
                key={expense.id}
                className="glass-strong rounded-xl p-4 hover:bg-slate-800/50 transition-all group cursor-pointer animate-slide-left card-hover"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 bg-gradient-to-br from-slate-700 to-slate-600 rounded-xl flex items-center justify-center text-xl transform group-hover:scale-110 transition-transform">
                    {getCategoryIcon(expense.category)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-white truncate">
                        {expense.merchant ||
                          expense.description ||
                          expense.category}
                      </h3>
                      <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-xs rounded-full capitalize">
                        {expense.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(expense.date).toLocaleDateString()}
                      </span>
                      {expense.payment_method && (
                        <span className="flex items-center gap-1">
                          <CreditCard className="w-3 h-3" />
                          {expense.payment_method}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Amount & Actions */}
                  <div className="flex items-center gap-3">
                    <p className="text-xl font-bold text-white">
                      {formatCurrency(expense.amount)}
                    </p>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(expense);
                        }}
                        className="p-2 hover:bg-indigo-500/20 text-slate-400 hover:text-indigo-400 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(expense.id);
                        }}
                        className="p-2 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="glass-strong rounded-2xl p-12 text-center animate-fade-in">
              <div className="text-6xl mb-4">💸</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                No expenses found
              </h3>
              <p className="text-slate-400 mb-6">
                Start tracking your spending by adding your first expense
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl transition-all transform hover:scale-105"
              >
                <Plus className="w-5 h-5" />
                Add Your First Expense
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
                {editingExpense ? "Edit Expense" : "Add New Expense"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    className="w-full pl-8 pr-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-none text-white placeholder-slate-500"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Category
                </label>
                <div className="relative">
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full appearance-none bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 pr-10 text-white focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryIcon(cat)}{" "}
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                  <Tag className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Merchant & Description */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Merchant
                  </label>
                  <input
                    type="text"
                    value={formData.merchant}
                    onChange={(e) =>
                      setFormData({ ...formData, merchant: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-none text-white placeholder-slate-500"
                    placeholder="Store name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-none text-white"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700 focus:border-indigo-500 focus:outline-none text-white placeholder-slate-500"
                  placeholder="What's this expense for?"
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Payment Method
                </label>
                <div className="flex gap-2">
                  {["card", "cash", "bank"].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, payment_method: method })
                      }
                      className={`flex-1 py-3 rounded-xl border transition-all ${
                        formData.payment_method === method
                          ? "bg-indigo-600 border-indigo-500 text-white"
                          : "bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      {method.charAt(0).toUpperCase() + method.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl font-semibold text-white transition-all transform hover:scale-[1.02] hover:shadow-lg hover:shadow-indigo-500/25"
              >
                {editingExpense ? (
                  <span className="flex items-center justify-center gap-2">
                    <Check className="w-5 h-5" />
                    Update Expense
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Plus className="w-5 h-5" />
                    Add Expense
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
