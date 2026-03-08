# AI-Powered Expense Tracker - Specification Document

## 1. Project Overview

- **Project Name**: AI Expense Tracker
- **Type**: Full-stack Web Application
- **Core Functionality**: Expense tracking with AI-powered chatbot for natural language CRUD operations and financial insights
- **Target Users**: Individuals who want smart, conversational expense management

## 2. Tech Stack

- **Frontend**: React 18 + Vite + TypeScript
- **Backend**: Node.js + Express + TypeScript
- **Database**: SQLite with better-sqlite3
- **AI**: OpenAI GPT-4 with Function Calling
- **Charts**: Recharts
- **Styling**: Tailwind CSS
- **Authentication**: JWT tokens

## 3. UI/UX Specification

### Layout Structure

- **Main Layout**: Sidebar (240px) + Main Content Area
- **Sidebar**: Navigation menu with logo, nav items, user profile
- **Header**: Page title, quick actions, notifications
- **Content Area**: Dashboard cards, charts, transaction lists
- **Chat Panel**: Fixed sidebar chat (320px width) or toggleable

### Responsive Breakpoints

- Mobile: < 768px (collapsed sidebar, stacked layout)
- Tablet: 768px - 1024px (mini sidebar)
- Desktop: > 1024px (full layout)

### Color Palette

- **Primary**: #6366F1 (Indigo)
- **Secondary**: #8B5CF6 (Violet)
- **Accent**: #10B981 (Emerald - for positive/income)
- **Danger**: #EF4444 (Red - for expenses/alerts)
- **Background**: #0F172A (Dark slate)
- **Surface**: #1E293B (Slate 800)
- **Surface Light**: #334155 (Slate 700)
- **Text Primary**: #F8FAFC (Slate 50)
- **Text Secondary**: #94A3B8 (Slate 400)

### Typography

- **Font Family**: "Inter", system-ui, sans-serif
- **Headings**:
  - H1: 32px, font-weight: 700
  - H2: 24px, font-weight: 600
  - H3: 20px, font-weight: 600
- **Body**: 14px, font-weight: 400
- **Small**: 12px, font-weight: 400

### Spacing System

- Base unit: 4px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px
- Card padding: 24px
- Section gap: 32px

### Components

1. **Auth Forms**: Login/Register with validation
2. **Dashboard Cards**: Total balance, income, expenses, budget status
3. **Charts**: Pie chart (categories), Bar chart (monthly), Line chart (trends)
4. **Transaction List**: Filterable, sortable table with pagination
5. **Expense Form**: Add/Edit expense modal
6. **AI Chat Widget**: Chat interface with message bubbles, input field
7. **Budget Progress**: Progress bars with percentage indicators
8. **Category Badges**: Color-coded category labels

### Visual Effects

- Card shadows: 0 4px 6px -1px rgba(0, 0, 0, 0.3)
- Hover transitions: 150ms ease-in-out
- Button hover: brightness increase, subtle scale
- Chat messages: slide-in animation
- Loading states: skeleton screens with pulse animation

## 4. Functionality Specification

### Core Features

#### Authentication

- User registration with email, password, name
- Login with email/password
- JWT token-based session management
- Password hashing with bcrypt

#### Dashboard

- Total balance display
- Monthly spending summary
- Category breakdown pie chart
- Recent transactions list (last 5)
- Budget status indicators

#### Expense Management

- Add expense: amount, category, date, description, payment method
- Edit expense: modify any field
- Delete expense: remove with confirmation
- Bulk delete: remove multiple expenses

#### Categories

Pre-defined categories:

- Food & Dining
- Transportation
- Shopping
- Entertainment
- Bills & Utilities
- Healthcare
- Travel
- Education
- Personal Care
- Other

#### Budget Management

- Set monthly budget
- Set category-specific budgets
- Progress tracking with visual indicators
- Alert when approaching limit (>80%)
- Warning when exceeded (>100%)

#### AI Chatbot Features

**Create (Add Expenses)**

- Parse natural language: "I spent $45 on groceries yesterday"
- Extract: amount, category, date, merchant, description
- Handle multiple expenses: "Add coffee $5, lunch $18, uber $12"
- Auto-categorization based on keywords

**Read (Query Data)**

- Query by category: "How much did I spend on food this month?"
- Query by date: "What were my expenses last week?"
- Query by merchant: "Show me all Amazon purchases"
- Analytics: "Compare this month vs last month"
- Top expenses: "Show my biggest expenses"

**Update (Modify Expenses)**

- Update amount: "Change that to $50"
- Update category: "Change category to transport"
- Update date: "Move it to yesterday"
- Update description: "Add note: business lunch"
- Context-aware: refers to "last expense", "that one"

**Delete (Remove Expenses)**

- Delete single: "Delete my last expense"
- Delete by query: "Remove all coffee expenses"
- Confirmation before bulk delete

**Insights & Recommendations**

- Spending analysis: "Give me insights on my spending"
- Budget status: "Am I on track with my budget?"
- Trend analysis: "What are my spending patterns?"
- Suggestions: "Where can I cut back?"

**Context Awareness**

- Remember conversation context
- Reference previous queries
- Maintain expense reference chain

### API Endpoints

#### Auth

- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

#### Expenses

- GET /api/expenses (with filters)
- POST /api/expenses
- PUT /api/expenses/:id
- DELETE /api/expenses/:id
- DELETE /api/expenses/bulk

#### Categories

- GET /api/categories

#### Budgets

- GET /api/budgets
- POST /api/budgets
- PUT /api/budgets/:id

#### Analytics

- GET /api/analytics/summary
- GET /api/analytics/by-category
- GET /api/analytics/by-month
- GET /api/analytics/trends

#### Chat

- POST /api/chat/message

## 5. Database Schema

### Users

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Expenses

```sql
CREATE TABLE expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  merchant TEXT,
  date DATE NOT NULL,
  payment_method TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Budgets

```sql
CREATE TABLE budgets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  category TEXT,
  amount REAL NOT NULL,
  period TEXT DEFAULT 'monthly',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## 6. AI Integration

### Function Calling Schema

1. **create_expense**: Add new expense(s)
2. **get_expenses**: Query expenses with filters
3. **update_expense**: Modify existing expense
4. **delete_expense**: Remove expense(s)
5. **get_analytics**: Fetch spending analytics
6. **get_budget_status**: Check budget progress

### Prompt Engineering

- System prompt defines chatbot persona and capabilities
- Tool definitions for each CRUD operation
- Context management for conversation history
- Error handling for failed operations

## 7. Acceptance Criteria

### Must Have (Core)

- [ ] User can register and login
- [ ] User can add expenses via form
- [ ] User can view all expenses with filtering
- [ ] User can edit expenses
- [ ] User can delete expenses
- [ ] Dashboard shows spending overview
- [ ] Charts display category breakdown
- [ ] AI chatbot can add expenses via natural language
- [ ] AI chatbot can query expenses
- [ ] AI chatbot can update expenses
- [ ] AI chatbot can delete expenses
- [ ] AI chatbot provides insights

### Should Have

- [ ] Budget setting and tracking
- [ ] Category-wise budgets
- [ ] Budget alerts
- [ ] Context-aware conversations
- [ ] Multiple expense parsing

### Bonus

- [ ] Export to CSV
- [ ] Dark/Light mode
- [ ] Mobile responsive
- [ ] Voice input

## 8. Deployment

### Frontend

- Platform: Vercel
- Build: Vite production build

### Backend

- Platform: Render/Railway
- Database: SQLite (file-based) or PostgreSQL

### Environment Variables

- OPENAI_API_KEY
- JWT_SECRET
- DATABASE_URL
- PORT
