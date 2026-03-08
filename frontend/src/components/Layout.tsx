import { useState, useRef, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../App";
import {
  LayoutDashboard,
  Receipt,
  PiggyBank,
  MessageCircle,
  Menu,
  X,
  LogOut,
  User,
  Sparkles,
  Bell,
  Settings,
  GripVertical,
  Minimize2,
  Maximize2,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState("dark");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const notifications = [
    {
      id: 1,
      title: "Budget Alert",
      message: "You've reached 80% of your food budget",
      time: "2 hours ago",
      unread: true,
    },
    {
      id: 2,
      title: "Expense Added",
      message: "Coffee $5.50 added successfully",
      time: "5 hours ago",
      unread: true,
    },
    {
      id: 3,
      title: "Weekly Summary",
      message: "You spent $245 this week",
      time: "1 day ago",
      unread: false,
    },
  ];

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !target.closest(".notifications-wrapper") &&
        !target.closest(".settings-wrapper")
      ) {
        setShowNotifications(false);
        setShowSettings(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
    }, []);
  
    const toggleTheme = (newTheme: string) => {
      setTheme(newTheme);
      setShowSettings(false);
    };

  const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/expenses", icon: Receipt, label: "Expenses" },
    { path: "/budgets", icon: PiggyBank, label: "Budgets" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex relative">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh opacity-30" />
      <div className="dot-pattern opacity-10" />

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full z-40 transition-all duration-500 ${
          sidebarOpen ? "w-72" : "w-20"
        }`}
      >
        <div className="h-full glass-strong border-r border-white/5 flex flex-col">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <span className="text-xl">💎</span>
              </div>
              {sidebarOpen && (
                <span className="text-xl font-bold gradient-text-animated">
                  ExpenseAI
                </span>
              )}
            </Link>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600/20 to-purple-600/20 text-indigo-400 border border-indigo-500/30"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isActive ? "text-indigo-400" : "group-hover:text-indigo-400 transition-colors"}`}
                  />
                  {sidebarOpen && (
                    <span className="font-medium">{item.label}</span>
                  )}
                  {isActive && sidebarOpen && (
                    <div className="ml-auto w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* AI Chat Toggle */}
          <div className="px-4 py-4 border-t border-white/5">
            <button
              onClick={() => setChatOpen(!chatOpen)}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600/20 to-purple-600/20 text-indigo-400 border border-indigo-500/20 hover:border-indigo-500/40 transition-all ${!sidebarOpen && "justify-center"}`}
            >
              <MessageCircle className="w-5 h-5" />
              {sidebarOpen && (
                <>
                  <span className="font-medium">AI Assistant</span>
                  <div className="ml-auto relative">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-indigo-400 rounded-full" />
                  </div>
                </>
              )}
            </button>
          </div>

          {/* User Profile */}
          <div className="p-4 border-t border-white/5">
            <div
              className={`flex items-center ${!sidebarOpen && "justify-center"}`}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              {sidebarOpen && (
                <div className="ml-3 flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user?.name}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {user?.email}
                  </p>
                </div>
              )}
              {sidebarOpen && (
                <button
                  onClick={handleLogout}
                  className="p-2 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition-all"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`flex-1 transition-all duration-500 ${
          sidebarOpen ? "ml-72" : "ml-20"
        }`}
      >
        {/* Top Bar */}
        <header className="sticky top-0 z-30 glass border-b border-white/5">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span className="text-sm">AI-powered expense tracking</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Notifications Button */}
              <div className="relative notifications-wrapper">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowNotifications(!showNotifications);
                    setShowSettings(false);
                  }}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors relative"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5 text-slate-400" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-pink-500 rounded-full" />
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 top-12 w-80 glass-strong rounded-xl border border-white/10 overflow-hidden animate-scale-in z-50">
                    <div className="p-4 border-b border-white/10">
                      <h3 className="font-semibold text-white">
                        Notifications
                      </h3>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-4 border-b border-white/5 hover:bg-white/5 transition-colors ${notif.unread ? "bg-indigo-500/10" : ""}`}
                        >
                          <div className="flex items-start gap-3">
                            {notif.unread && (
                              <span className="w-2 h-2 bg-indigo-500 rounded-full mt-2 flex-shrink-0" />
                            )}
                            <div>
                              <p className="font-medium text-white text-sm">
                                {notif.title}
                              </p>
                              <p className="text-slate-400 text-xs mt-1">
                                {notif.message}
                              </p>
                              <p className="text-slate-500 text-xs mt-1">
                                {notif.time}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 border-t border-white/10">
                      <button className="w-full text-center text-indigo-400 text-sm hover:text-indigo-300 transition-colors">
                        View All Notifications
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Settings Button */}
              <div className="relative settings-wrapper">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSettings(!showSettings);
                    setShowNotifications(false);
                  }}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  aria-label="Settings"
                >
                  <Settings className="w-5 h-5 text-slate-400" />
                </button>

                {/* Settings Dropdown */}
                {showSettings && (
                  <div className="absolute right-0 top-12 w-64 glass-strong rounded-xl border border-white/10 overflow-hidden animate-scale-in z-50">
                    <div className="p-4 border-b border-white/10">
                      <h3 className="font-semibold text-white">Settings</h3>
                    </div>
                    <div className="p-4 space-y-4">
                      <div>
                        <p className="text-sm text-slate-400 mb-2">Theme</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggleTheme("dark")}
                            className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg transition-colors ${theme === "dark" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}
                          >
                            <Moon className="w-4 h-4" />
                            <span className="text-sm">Dark</span>
                          </button>
                          <button
                            onClick={() => toggleTheme("light")}
                            className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg transition-colors ${theme === "light" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}
                          >
                            <Sun className="w-4 h-4" />
                            <span className="text-sm">Light</span>
                          </button>
                          <button
                            onClick={() => toggleTheme("system")}
                            className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg transition-colors ${theme === "system" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}
                          >
                            <Monitor className="w-4 h-4" />
                            <span className="text-sm">System</span>
                          </button>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-white/10">
                        <button className="w-full flex items-center gap-2 p-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors text-sm">
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="relative z-10">
          <Outlet context={{ chatOpen, setChatOpen }} />
        </div>
      </main>

      {/* Chat Widget - Draggable & Resizable */}
      {chatOpen && <DraggableChatWidget onClose={() => setChatOpen(false)} />}
    </div>
  );
};

// Draggable and Resizable Chat Widget
interface DraggableChatWidgetProps {
  onClose: () => void;
}

const DraggableChatWidget = ({ onClose }: DraggableChatWidgetProps) => {
  const [position, setPosition] = useState({ x: 24, y: 24 });
  const [size, setSize] = useState({ width: 384, height: 600 });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  const dragOffset = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ width: 0, height: 0, mouseX: 0, mouseY: 0 });
  const previousRect = useRef({
    position: { x: 24, y: 24 },
    size: { width: 384, height: 600 },
    isMinimized: false,
  });
  const widgetRef = useRef<HTMLDivElement>(null);

  // Handle drag start
  const handleDragStart = (e: React.MouseEvent) => {
    if (isMaximized) return;
    if ((e.target as HTMLElement).closest(".chat-resize-handle")) return;
    setIsDragging(true);
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  // Handle dragging - free movement anywhere on screen
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const newX = e.clientX - dragOffset.current.x;
        const newY = e.clientY - dragOffset.current.y;
        // Free movement - no boundaries
        setPosition({ x: newX, y: newY });
      }
      if (isResizing) {
        const deltaX = e.clientX - resizeStart.current.mouseX;
        const deltaY = e.clientY - resizeStart.current.mouseY;
        const newWidth = Math.max(
          320,
          Math.min(resizeStart.current.width + deltaX, 600),
        );
        const newHeight = Math.max(
          400,
          Math.min(
            resizeStart.current.height + deltaY,
            window.innerHeight - 100,
          ),
        );
        setSize({ width: newWidth, height: newHeight });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing, size.width, size.height]);

  // Handle resize start
  const handleResizeStart = (e: React.MouseEvent) => {
    if (isMaximized) return;
    e.stopPropagation();
    setIsResizing(true);
    resizeStart.current = {
      width: size.width,
      height: size.height,
      mouseX: e.clientX,
      mouseY: e.clientY,
    };
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const toggleMaximize = () => {
    if (isMaximized) {
      setPosition(previousRect.current.position);
      setSize(previousRect.current.size);
      setIsMinimized(previousRect.current.isMinimized);
      setIsMaximized(false);
      return;
    }

    previousRect.current = {
      position,
      size,
      isMinimized,
    };

    setIsMinimized(false);
    setPosition({ x: 16, y: 16 });
    setSize({
      width: Math.max(320, window.innerWidth - 32),
      height: Math.max(400, window.innerHeight - 32),
    });
    setIsMaximized(true);
  };

  useEffect(() => {
    if (!isMaximized) return;

    const handleResize = () => {
      setPosition({ x: 16, y: 16 });
      setSize({
        width: Math.max(320, window.innerWidth - 32),
        height: Math.max(400, window.innerHeight - 32),
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMaximized]);

  const preventHeaderDrag = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      ref={widgetRef}
      className="fixed z-50 animate-scale-in"
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: isMinimized ? 60 : size.height,
        transition: isDragging || isResizing ? "none" : "all 0.3s ease",
      }}
    >
      <div className="w-full h-full bg-[#0a0a0f] rounded-2xl shadow-2xl flex flex-col border border-white/10 overflow-hidden">
        {/* Draggable Header */}
        <div
          className={`p-3 bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-between cursor-move ${isDragging ? "opacity-80" : ""}`}
          onMouseDown={handleDragStart}
        >
          <div className="flex items-center gap-2">
            <GripVertical className="w-4 h-4 text-white/60 cursor-grab" />
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-400 border border-indigo-600 rounded-full" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">
                  AI Assistant
                </h3>
                <p className="text-xs text-indigo-200">Online</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={toggleMinimize}
              onMouseDown={preventHeaderDrag}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title={isMinimized ? "Expand" : "Minimize"}
            >
              {isMinimized ? (
                <Maximize2 className="w-4 h-4 text-white" />
              ) : (
                <Minimize2 className="w-4 h-4 text-white" />
              )}
            </button>
            <button
              onClick={toggleMaximize}
              onMouseDown={preventHeaderDrag}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title={isMaximized ? "Restore size" : "Maximize"}
            >
              {isMaximized ? (
                <Minimize2 className="w-4 h-4 text-white" />
              ) : (
                <Maximize2 className="w-4 h-4 text-white" />
              )}
            </button>
            <button
              onClick={onClose}
              onMouseDown={preventHeaderDrag}
              className="p-1.5 hover:bg-red-500/50 rounded-lg transition-colors"
              title="Close chat"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Chat Content */}
        {!isMinimized && (
          <ChatContent height={size.height - 52} />
        )}
      </div>

      {/* Resize Handle */}
      {!isMinimized && (
        <div
          className="chat-resize-handle absolute bottom-0 right-0 w-6 h-6 cursor-se-resize flex items-center justify-center"
          onMouseDown={handleResizeStart}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            className="text-white/40"
          >
            <path
              d="M10 0L0 10M10 4L4 10M10 8L8 10"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </div>
      )}
    </div>
  );
};

// Chat Content Component
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const ChatContent = ({ height }: { height: number }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm your AI expense assistant. I can help you:\n\n✨ Add expenses: 'I spent $45 on groceries'\n🔍 Query spending: 'How much did I spend on food?'\n✏️ Update expenses: 'Change that to $50'\n🗑️ Delete expenses: 'Delete my last expense'\n📊 Get insights: 'Give me spending insights'\n\nWhat would you like to do?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState<{ lastExpenseId?: number }>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/chat/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: currentInput,
          context,
        }),
      });

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.message || "Sorry, I could not process that request.",
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (data.context?.lastExpenseId) {
        setContext((prev) => ({
          ...prev,
          lastExpenseId: data.context.lastExpenseId,
        }));
      }
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, something went wrong. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-900/50"
        style={{ height: height - 70 }}
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {message.role === "assistant" && (
              <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-3 h-3 text-white" />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                message.role === "user"
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                  : "bg-slate-800 text-slate-100 border border-slate-700"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap leading-relaxed">
                {message.content}
              </p>
            </div>
            {message.role === "user" && (
              <div className="w-7 h-7 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white animate-pulse" />
            </div>
            <div className="bg-slate-800 rounded-2xl px-3 py-2 border border-slate-700">
              <div className="flex gap-1">
                <span
                  className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white/10 bg-slate-900/80">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 bg-slate-800 rounded-xl px-3 py-2 text-sm border border-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-white placeholder-slate-500 transition-all"
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-2 rounded-xl transition-all transform hover:scale-105 active:scale-95"
          >
            <MessageCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
};

export default Layout;
