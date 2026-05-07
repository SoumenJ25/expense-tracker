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

This is a single-component React app (Vite + React 19). All logic lives in `src/App.jsx` — there are no sub-components, no routing, and no external state management.

**State in `App.jsx`:**
- `transactions` — array of `{ id, description, amount, type, category, date }`. `amount` is stored as a **string**, which causes a known bug: `reduce` over amounts concatenates strings instead of summing numbers, so totals display incorrectly.
- Form fields (`description`, `amount`, `type`, `category`) — controlled inputs for adding a new transaction.
- `filterType` / `filterCategory` — filter the displayed transaction list without mutating state.

**Data flow:** all filtering and summary calculations (totalIncome, totalExpenses, balance) are derived inline during render from the `transactions` array — no memoization.

**Styling:** plain CSS in `src/App.css`. CSS classes `.income-amount`, `.expense-amount`, `.balance-amount`, and `.delete-btn` (defined but not yet wired up) are the primary styling hooks.

The project is intentionally left with a bug, minimal UI, and unextracted components — these are meant to be improved as part of a course exercise.
