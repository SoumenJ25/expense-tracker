import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import TransactionForm from './TransactionForm';

describe('TransactionForm', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts with default field values', () => {
    render(<TransactionForm onAdd={vi.fn()} />);
    expect(screen.getByPlaceholderText('Description')).toHaveValue('');
    expect(screen.getByPlaceholderText('Amount')).toHaveValue(null);
    const [typeSelect, categorySelect] = screen.getAllByRole('combobox');
    expect(typeSelect).toHaveValue('expense');
    expect(categorySelect).toHaveValue('food');
  });

  it('updates the controlled inputs as the user types and selects', async () => {
    const user = userEvent.setup();
    render(<TransactionForm onAdd={vi.fn()} />);
    const description = screen.getByPlaceholderText('Description');
    const amount = screen.getByPlaceholderText('Amount');
    const [typeSelect, categorySelect] = screen.getAllByRole('combobox');

    await user.type(description, 'Coffee');
    await user.type(amount, '4.5');
    await user.selectOptions(typeSelect, 'income');
    await user.selectOptions(categorySelect, 'salary');

    expect(description).toHaveValue('Coffee');
    expect(amount).toHaveValue(4.5);
    expect(typeSelect).toHaveValue('income');
    expect(categorySelect).toHaveValue('salary');
  });

  it('submits a valid transaction with parsed amount and generated id/date', () => {
    vi.useFakeTimers();
    const fixedNow = new Date('2026-07-01T00:00:00.000Z');
    vi.setSystemTime(fixedNow);
    const onAdd = vi.fn();
    render(<TransactionForm onAdd={onAdd} />);

    fireEvent.change(screen.getByPlaceholderText('Description'), { target: { value: 'Coffee' } });
    fireEvent.change(screen.getByPlaceholderText('Amount'), { target: { value: '4.5' } });
    const [typeSelect, categorySelect] = screen.getAllByRole('combobox');
    fireEvent.change(typeSelect, { target: { value: 'income' } });
    fireEvent.change(categorySelect, { target: { value: 'salary' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith({
      id: fixedNow.getTime(),
      description: 'Coffee',
      amount: 4.5,
      type: 'income',
      category: 'salary',
      date: '2026-07-01',
    });
  });

  it('resets the form to defaults after a successful submit', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TransactionForm onAdd={onAdd} />);
    const description = screen.getByPlaceholderText('Description');
    const amount = screen.getByPlaceholderText('Amount');
    const [typeSelect, categorySelect] = screen.getAllByRole('combobox');

    await user.type(description, 'Books');
    await user.type(amount, '20');
    await user.selectOptions(typeSelect, 'income');
    await user.selectOptions(categorySelect, 'other');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(description).toHaveValue('');
    expect(amount).toHaveValue(null);
    expect(typeSelect).toHaveValue('expense');
    expect(categorySelect).toHaveValue('food');
  });

  it('does not submit when the description is empty', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TransactionForm onAdd={onAdd} />);
    await user.type(screen.getByPlaceholderText('Amount'), '50');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('does not submit when the amount is empty', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TransactionForm onAdd={onAdd} />);
    await user.type(screen.getByPlaceholderText('Description'), 'Coffee');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('renders both type options and all seven category options', () => {
    render(<TransactionForm onAdd={vi.fn()} />);
    const optionValues = screen.getAllByRole('option').map((o) => o.value);
    expect(optionValues).toEqual(
      expect.arrayContaining(['income', 'expense']),
    );
    ['food', 'housing', 'utilities', 'transport', 'entertainment', 'salary', 'other'].forEach((cat) => {
      expect(optionValues).toContain(cat);
    });
  });
});
