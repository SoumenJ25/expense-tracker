import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const summaryAmount = (container, cls) =>
  container.querySelector(`.summary .${cls}`);

describe('App (integration)', () => {
  it('renders the seed transactions and derives the summary totals', () => {
    const { container } = render(<App />);
    // 1 income (5000), 7 expenses summing to 2370, balance 2630
    expect(summaryAmount(container, 'income-amount')).toHaveTextContent('$5000');
    expect(summaryAmount(container, 'expense-amount')).toHaveTextContent('$2370');
    expect(summaryAmount(container, 'balance-amount')).toHaveTextContent('$2630');
    expect(screen.getByText('Salary')).toBeInTheDocument();
  });

  it('adds a transaction: it appears in the list and the totals update', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.type(screen.getByPlaceholderText('Description'), 'Coffee');
    await user.type(screen.getByPlaceholderText('Amount'), '10');
    // defaults: type=expense, category=food
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText('Coffee')).toBeInTheDocument();
    expect(screen.getByText('-$10')).toBeInTheDocument();
    // expenses 2370 + 10 = 2380, balance 5000 - 2380 = 2620
    expect(summaryAmount(container, 'expense-amount')).toHaveTextContent('$2380');
    expect(summaryAmount(container, 'balance-amount')).toHaveTextContent('$2620');
  });

  it('deletes a transaction: it leaves the list and the totals update', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Salary (id 1) is the only income and the first row
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(screen.queryByText('Salary')).not.toBeInTheDocument();
    expect(summaryAmount(container, 'income-amount')).toHaveTextContent('$0');
    expect(summaryAmount(container, 'balance-amount')).toHaveTextContent('$-2370');
  });
});
