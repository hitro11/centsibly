import { Budget, Transaction } from 'utils/schemas/schemas';

export interface CategoryRow {
    name: string;
    /** null for spending that matches no category in the budget */
    budgeted: number | null;
    /** null while transactions are unavailable */
    spent: number | null;
}

export interface BudgetOverview {
    budget: Budget;
    spent: number | null;
    remaining: number | null;
    rows: CategoryRow[];
}

// avoids floating point artefacts such as 0.1 + 0.2
const toCents = (amount: number) => Math.round(amount * 100) / 100;

const sum = (amounts: number[]) =>
    toCents(amounts.reduce((total, amount) => total + amount, 0));

/** Categories are matched to transactions by name, as on the server. */
export function buildBudgetOverview(
    budget: Budget,
    transactions?: Transaction[]
): BudgetOverview {
    const expenses = transactions?.filter(({ type }) => type === 'expense');
    const spentOn = (matches: (category: string) => boolean) =>
        sum(
            (expenses ?? [])
                .filter(({ category }) => matches(category))
                .map(({ amount }) => amount)
        );

    const rows: CategoryRow[] = budget.expenses.map(({ name, amount }) => ({
        name,
        budgeted: amount,
        spent: expenses ? spentOn((category) => category === name) : null,
    }));

    const names = new Set(budget.expenses.map(({ name }) => name));
    const uncategorized = spentOn((category) => !names.has(category));

    if (uncategorized > 0) {
        rows.push({
            name: 'Uncategorized',
            budgeted: null,
            spent: uncategorized,
        });
    }

    const spent = expenses ? spentOn(() => true) : null;

    return {
        budget,
        spent,
        remaining: spent === null ? null : toCents(budget.income - spent),
        rows,
    };
}
