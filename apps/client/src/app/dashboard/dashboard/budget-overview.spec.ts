import { Budget, Transaction } from 'utils/schemas/schemas';
import { buildBudgetOverview } from './budget-overview';

const budget: Budget = {
    email: 'user@example.com',
    currency: 'CAD',
    month: '2026-12',
    income: 10000,
    expenses: [
        { name: 'mortgage', amount: 6500 },
        { name: 'transport', amount: 250 },
    ],
};

const expense = (category: string, amount: number): Transaction => ({
    type: 'expense',
    category,
    amount,
});

describe('buildBudgetOverview', () => {
    it('totals spending by category', () => {
        const { rows, spent, remaining } = buildBudgetOverview(budget, [
            expense('transport', 0.1),
            expense('transport', 0.2),
        ]);

        expect(rows).toEqual([
            { name: 'mortgage', budgeted: 6500, spent: 0 },
            { name: 'transport', budgeted: 250, spent: 0.3 },
        ]);
        expect(spent).toBe(0.3);
        expect(remaining).toBe(9999.7);
    });

    it('groups spending outside the budget as Uncategorized', () => {
        const { rows, spent } = buildBudgetOverview(budget, [
            expense('mortgage', 6500),
            expense('life insurance', 400),
        ]);

        expect(rows[2]).toEqual({
            name: 'Uncategorized',
            budgeted: null,
            spent: 400,
        });
        expect(spent).toBe(6900);
    });

    it('does not count income transactions as spending', () => {
        const { spent } = buildBudgetOverview(budget, [
            { type: 'income', category: 'salary', amount: 500 },
        ]);

        expect(spent).toBe(0);
    });

    it('leaves spending unknown without transactions', () => {
        const { rows, spent, remaining } = buildBudgetOverview(budget);

        expect(spent).toBeNull();
        expect(remaining).toBeNull();
        expect(rows.map((row) => row.spent)).toEqual([null, null]);
    });
});
