import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import TransactionList from './TransactionList';

const sample = [
  { id: 1, description: 'Salary', amount: 5000, type: 'income', category: 'salary', date: '2025-01-01' },
  { id: 2, description: 'Rent', amount: 1200, type: 'expense', category: 'housing', date: '2025-01-02' },
  { id: 3, description: 'Groceries', amount: 150, type: 'expense', category: 'food', date: '2025-01-03' },
  { id: 4, description: 'Bonus', amount: 500, type: 'income', category: 'salary', date: '2025-01-04' },
];

const dataRows = (container) => container.querySelectorAll('tbody tr');

describe('TransactionList', () => {
  it('renders the column headers and one row per transaction', () => {
    const { container } = render(<TransactionList transactions={sample} onDelete={vi.fn()} />);
    ['Date', 'Description', 'Category', 'Amount', 'Actions'].forEach((header) => {
      expect(screen.getByText(header)).toBeInTheDocument();
    });
    expect(dataRows(container)).toHaveLength(4);
  });

  it('shows every transaction by default', () => {
    render(<TransactionList transactions={sample} onDelete={vi.fn()} />);
    expect(screen.getByText('Salary')).toBeInTheDocument();
    expect(screen.getByText('Rent')).toBeInTheDocument();
    expect(screen.getByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('Bonus')).toBeInTheDocument();
  });

  it('filters by type only', async () => {
    const user = userEvent.setup();
    const { container } = render(<TransactionList transactions={sample} onDelete={vi.fn()} />);
    const [typeFilter] = screen.getAllByRole('combobox');
    await user.selectOptions(typeFilter, 'income');

    expect(dataRows(container)).toHaveLength(2);
    expect(screen.getByText('Salary')).toBeInTheDocument();
    expect(screen.getByText('Bonus')).toBeInTheDocument();
    expect(screen.queryByText('Rent')).not.toBeInTheDocument();
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument();
  });

  it('filters by category only', async () => {
    const user = userEvent.setup();
    const { container } = render(<TransactionList transactions={sample} onDelete={vi.fn()} />);
    const [, categoryFilter] = screen.getAllByRole('combobox');
    await user.selectOptions(categoryFilter, 'food');

    expect(dataRows(container)).toHaveLength(1);
    expect(screen.getByText('Groceries')).toBeInTheDocument();
  });

  it('applies type AND category filters together', async () => {
    const user = userEvent.setup();
    const { container } = render(<TransactionList transactions={sample} onDelete={vi.fn()} />);
    const [typeFilter, categoryFilter] = screen.getAllByRole('combobox');
    await user.selectOptions(typeFilter, 'expense');
    await user.selectOptions(categoryFilter, 'housing');

    expect(dataRows(container)).toHaveLength(1);
    expect(screen.getByText('Rent')).toBeInTheDocument();
    expect(screen.queryByText('Salary')).not.toBeInTheDocument();
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument();
  });

  it('renders an empty body when no transaction matches the filters', async () => {
    const user = userEvent.setup();
    const { container } = render(<TransactionList transactions={sample} onDelete={vi.fn()} />);
    const [typeFilter, categoryFilter] = screen.getAllByRole('combobox');
    await user.selectOptions(typeFilter, 'income');
    await user.selectOptions(categoryFilter, 'housing');

    expect(dataRows(container)).toHaveLength(0);
  });

  it('formats income with a + sign and expense with a - sign, with matching classes', () => {
    render(<TransactionList transactions={sample} onDelete={vi.fn()} />);
    const incomeCell = screen.getByText('+$5000');
    const expenseCell = screen.getByText('-$1200');
    expect(incomeCell).toHaveClass('income-amount');
    expect(expenseCell).toHaveClass('expense-amount');
  });

  it('calls onDelete with the transaction id when Delete is clicked', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<TransactionList transactions={sample} onDelete={onDelete} />);
    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    await user.click(deleteButtons[1]); // Rent (id 2)
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(2);
  });
});
