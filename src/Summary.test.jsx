import { render, screen } from '@testing-library/react';
import Summary from './Summary';

describe('Summary', () => {
  it('renders zeros for an empty transaction list', () => {
    const { container } = render(<Summary transactions={[]} />);
    expect(container.querySelector('.income-amount')).toHaveTextContent('$0');
    expect(container.querySelector('.expense-amount')).toHaveTextContent('$0');
    expect(container.querySelector('.balance-amount')).toHaveTextContent('$0');
  });

  it('computes income, expenses and balance from mixed transactions', () => {
    const transactions = [
      { id: 1, description: 'Salary', amount: 5000, type: 'income', category: 'salary', date: '2025-01-01' },
      { id: 2, description: 'Bonus', amount: 1000, type: 'income', category: 'salary', date: '2025-01-02' },
      { id: 3, description: 'Rent', amount: 1200, type: 'expense', category: 'housing', date: '2025-01-03' },
      { id: 4, description: 'Food', amount: 300, type: 'expense', category: 'food', date: '2025-01-04' },
    ];
    const { container } = render(<Summary transactions={transactions} />);
    expect(container.querySelector('.income-amount')).toHaveTextContent('$6000');
    expect(container.querySelector('.expense-amount')).toHaveTextContent('$1500');
    expect(container.querySelector('.balance-amount')).toHaveTextContent('$4500');
  });

  it('shows a negative balance when expenses exceed income', () => {
    const transactions = [
      { id: 1, description: 'Salary', amount: 100, type: 'income', category: 'salary', date: '2025-01-01' },
      { id: 2, description: 'Rent', amount: 500, type: 'expense', category: 'housing', date: '2025-01-02' },
    ];
    const { container } = render(<Summary transactions={transactions} />);
    expect(container.querySelector('.balance-amount').textContent).toBe('$-400');
  });

  it('renders raw amounts without thousands separators or forced decimals', () => {
    const transactions = [
      { id: 1, description: 'Salary', amount: 12345.5, type: 'income', category: 'salary', date: '2025-01-01' },
    ];
    const { container } = render(<Summary transactions={transactions} />);
    expect(container.querySelector('.income-amount').textContent).toBe('$12345.5');
  });

  it('labels each summary card', () => {
    render(<Summary transactions={[]} />);
    expect(screen.getByText('Income')).toBeInTheDocument();
    expect(screen.getByText('Expenses')).toBeInTheDocument();
    expect(screen.getByText('Balance')).toBeInTheDocument();
  });
});
