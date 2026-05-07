# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install      # Install dependencies
npm run dev      # Start dev server at http://localhost:5173
npm run build    # Production build
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

There are no tests in this project.

## Architecture

This is a React app (Vite + React 19) split across four components. There is no routing and no external state management.

**Component tree:**
```
App
├── Summary
├── TransactionForm
└── TransactionList
```

**`App.jsx`** — root component. Owns the `transactions` array in state and passes it down. Handles adding new transactions via `handleAdd`, which is passed to `TransactionForm` as `onAdd`.

**`Summary.jsx`** — receives `transactions` and derives `totalIncome`, `totalExpenses`, and `balance` internally during render. No props other than `transactions`.

**`TransactionForm.jsx`** — owns its own form state (`description`, `amount`, `type`, `category`). On submit, calls `onAdd` with a new transaction object (amount stored as a `number` via `parseFloat`), then resets its own state.

**`TransactionList.jsx`** — receives `transactions` and owns its own filter state (`filterType`, `filterCategory`). Filtering is derived inline during render — no memoization.

**Data shape:** `{ id, description, amount, type, category, date }` — `amount` is a `number`, `type` is `"income"` or `"expense"`.

**Styling:** plain CSS in `src/App.css`. CSS classes `.income-amount`, `.expense-amount`, `.balance-amount`, and `.delete-btn` (defined but not yet wired up) are the primary styling hooks.
