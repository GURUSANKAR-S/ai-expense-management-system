# 💎 AI-Powered Expense Tracker

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.2-blue)
![Node.js](https://img.shields.io/badge/Node.js-20.x-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)

> 🔴 **Live Demo**: [ExpenseAI](https://your-demo-link.vercel.app)

An intelligent expense tracking application with an integrated AI chatbot that helps users manage finances through natural language conversation.

## ✨ Features

### Core Expense Tracker

- ✅ User Authentication (Register/Login with JWT)
- ✅ Dashboard with spending overview
- ✅ Add, Edit, Delete expenses
- ✅ Category management (10 predefined categories)
- ✅ Budget management with progress tracking
- ✅ Interactive charts (Pie chart, Bar chart)

### AI Chatbot (The Core Feature)

- ✅ **Create**: Add expenses via natural language
  - "I spent $45 on groceries yesterday"
  - "Add coffee $5, lunch $18, uber $12 from today"
- ✅ **Read**: Query spending data
  - "How much did I spend on food this month?"
  - "Show me my biggest expenses from last week"
- ✅ **Update**: Modify expenses
  - "Change that to $50"
  - "Update category to transport"
- ✅ **Delete**: Remove expenses
  - "Delete my last expense"
  - "Remove all coffee expenses"
- ✅ **Insights**: Get financial analysis
  - "Give me insights on my spending"
  - "Am I on track with my budget?"
- ✅ Context awareness and auto-categorization

### UI/UX

- 🎨 Modern dark theme with glassmorphism
- ✨ Animated gradient backgrounds
- 💫 Floating orbs and particle effects
- 📱 Fully responsive design
- 🏃 Smooth transitions and hover effects

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API Key

### Installation

1. **Clone the repository**

```bash
git clone <your-repo-url>
cd AI\ Expense\ tracker
```

2. **Backend Setup**

```bash
cd backend
npm install
```

3. **Configure Environment Variables**
   Create a `.env` file in the backend directory:

```env
PORT=3001
DATABASE_URL=./expense_tracker.db
JWT_SECRET=your-super-secret-jwt-key-change-in-production
OPENAI_API_KEY=your-openai-api-key-here
```

4. **Start Backend**

```bash
npm run dev
```

Server runs on http://localhost:3001

5. **Frontend Setup** (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Client runs on http://localhost:5173

## 📁 Project Structure

```
AI Expense tracker/
├── backend/
│   ├── src/
│   │   ├── db/           # SQLite database
│   │   ├── middleware/   # JWT authentication
│   │   ├── routes/       # API endpoints
│   │   │   ├── auth.ts       # Register, Login
│   │   │   ├── expenses.ts    # CRUD operations
│   │   │   ├── categories.ts
│   │   │   ├── budgets.ts
│   │   │   ├── analytics.ts
│   │   │   └── chat.ts        # AI chatbot
│   │   └── index.ts       # Express server
│   ├── package.json
│   └── expense_tracker.db
├── frontend/
│   ├── src/
│   │   ├── components/    # UI components
│   │   │   └── Layout.tsx    # Main layout with chat
│   │   ├── pages/        # Page components
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Expenses.tsx
│   │   │   └── Budgets.tsx
│   │   ├── services/     # API service
│   │   ├── App.tsx
│   │   └── index.css     # Global styles + animations
│   ├── package.json
│   └── vite.config.ts
├── README.md
├── SPEC.md
└── TODO.md
```

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Expenses

- `GET /api/expenses` - Get all expenses (with filters)
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Budgets

- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

### Analytics

- `GET /api/analytics/summary` - Get spending summary
- `GET /api/analytics/by-category` - Category breakdown
- `GET /api/analytics/by-month` - Monthly trends

### Chat

- `POST /api/chat/message` - Send message to AI

## 🤖 AI Integration

The chatbot uses OpenAI's GPT-4 with Function Calling to:

1. Parse natural language expense descriptions
2. Extract amount, category, date, merchant
3. Execute database operations (CRUD)
4. Provide spending insights and recommendations
5. Maintain conversation context

### Function Tools

- `create_expense` - Add new expense
- `get_expenses` - Query expenses
- `update_expense` - Modify expense
- `delete_expense` - Remove expense
- `get_analytics` - Fetch analytics
- `get_budget_status` - Check budget progress

## 🎨 Design Decisions

### Frontend

- **React + Vite**: Fast development and build
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Interactive charts
- **Lucide React**: Icon library
- **Custom animations**: Enhanced UX

### Backend

- **Express + TypeScript**: Robust API server
- **SQLite**: Simple, file-based database
- **JWT**: Secure authentication
- **OpenAI**: AI-powered chatbot

## 🔐 Security

- Passwords hashed with bcrypt
- JWT tokens for authentication
- SQL injection prevention
- Input validation

## 🚢 Deployment

### Frontend (Vercel - Recommended)

1. Push code to GitHub
2. Connect to Vercel
3. Set environment variables
4. Deploy

### Backend (Render/Railway)

1. Connect GitHub repo
2. Set environment variables:
   - `OPENAI_API_KEY`
   - `JWT_SECRET`
3. Deploy

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📝 License

MIT License - feel free to use this project for learning and commercial purposes.

## 👏 Acknowledgments

- [OpenAI](https://openai.com) for GPT-4 API
- [Vercel](https://vercel.com) for hosting
- [Lucide](https://lucide.dev) for icons

---

<p align="center">Built with ❤️ using React, Node.js, and OpenAI</p>
