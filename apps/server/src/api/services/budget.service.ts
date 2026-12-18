import { logger } from '../../config/logger.js';
import { Budget, Transaction, YearMonth } from '@centsibly/utils/schemas';
import { database } from '../../config/db.js';
import { COLLECTIONS } from '../../config/constants.js';
import { WithId } from 'mongodb';
import {
    getCurrentYearMonth,
    getPreviousYearMonth,
} from '@centsibly/utils/utils';
import { UserService } from './user-service.js';
import { TransactionService } from './transaction.service.server.js';
import { isDeepStrictEqual } from 'node:util';

const MAX_WRITE_ATTEMPTS = 5;

export class BudgetService {
    static async createBudget(
        email: string,
        yearMonth: YearMonth
    ): Promise<Budget> {
        email = email.toLowerCase();
        const accountInfo = await UserService.getAccount(email);

        const budgetExists = !!(await this.getBudget(email, yearMonth));
        logger.debug({ budgetExists });

        if (budgetExists) {
            throw new Error(
                `budget already exists for ${email} in ${yearMonth}`
            );
        }

        const budgetsCollection = (await database()).collection<Budget>(
            COLLECTIONS.BUDGETS
        );

        const budget = {
            email,
            month: yearMonth,
            currency: accountInfo?.currency,
            income: accountInfo?.income,
            expenses: accountInfo?.expenses,
        };

        await budgetsCollection.insertOne(budget);
        return budget;
    }

    static async getBudget(
        email: string,
        month: string
    ): Promise<WithId<Budget> | null> {
        const budgetsCollection = (await database()).collection<Budget>(
            COLLECTIONS.BUDGETS
        );

        const budget = await budgetsCollection.findOne({
            email: email.toLowerCase(),
            month,
        });

        return budget;
    }

    static async getBudgetsInTimeRange(
        email: string,
        from: YearMonth,
        to: YearMonth
    ): Promise<WithId<Budget>[]> {
        const budgetsCollection = (await database()).collection<Budget>(
            COLLECTIONS.BUDGETS
        );

        let budgets = await budgetsCollection
            .find({
                email: email.toLowerCase(),
                month: {
                    $gte: from,
                    $lte: to ?? from,
                },
            })
            .toArray();

        return budgets ?? [];
    }

    static async getCurrentBudget(
        email: string
    ): Promise<WithId<Budget> | null> {
        const budgetsCollection = (await database()).collection<Budget>(
            COLLECTIONS.BUDGETS
        );

        const budget = await budgetsCollection.findOne({
            email: email.toLowerCase(),
            month: getCurrentYearMonth(),
        });

        return budget ?? null;
    }

    /**
     * Applies the saved account to the current month's budget, if one exists.
     * Spending is totalled from transactions by category name, so a renamed
     * category starts without spending.
     */
    static async syncCurrentBudget(email: string): Promise<void> {
        const month = getCurrentYearMonth();
        const budget = await this.getBudget(email, month);

        if (!budget) {
            return;
        }

        const budgetsCollection = (await database()).collection<Budget>(
            COLLECTIONS.BUDGETS
        );

        await this.writeUntilCurrent(
            async () => {
                const { currency, income, expenses } =
                    await UserService.getAccount(email);
                const spent = await this.getSpentByCategory(email, month);

                // `actual` is omitted rather than set to 0, which ExpenseSchema rejects
                const syncedExpenses = expenses.map(({ name, amount }) => {
                    const actual = spent.get(name);
                    return actual === undefined
                        ? { name, amount }
                        : { name, amount, actual };
                });

                return { currency, income, expenses: syncedExpenses };
            },
            (fields) =>
                budgetsCollection.updateOne(
                    { _id: budget._id },
                    { $set: fields }
                )
        );
    }

    private static async getSpentByCategory(
        email: string,
        month: YearMonth
    ): Promise<Map<string, number>> {
        const transactions = await TransactionService.getTransactions(
            email,
            month
        );

        const spent = new Map<string, number>();
        for (const { category, amount } of transactions) {
            spent.set(category, (spent.get(category) ?? 0) + amount);
        }

        return spent;
    }

    /**
     * Writes a value derived from other collections, then derives it again and
     * rewrites if it changed, so that a slow request can't leave stale data.
     */
    private static async writeUntilCurrent<T>(
        derive: () => Promise<T>,
        write: (value: T) => Promise<unknown>
    ): Promise<void> {
        let value = await derive();

        for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
            await write(value);
            const latest = await derive();

            if (isDeepStrictEqual(value, latest)) {
                return;
            }
            value = latest;
        }

        throw new Error('Budget kept changing while it was being updated');
    }

    static async updateBudgetActualsAfterTransaction(
        email: string,
        transactions: Transaction[]
    ) {
        try {
            const month = getCurrentYearMonth();
            const budget = await this.getBudget(email, month);

            if (!budget) {
                throw new Error('Budget not found');
            }

            const budgetsCollection = (await database()).collection<Budget>(
                COLLECTIONS.BUDGETS
            );
            const categories = new Set(transactions.map((t) => t.category));

            for (const category of categories) {
                if (!budget.expenses.some(({ name }) => name === category)) {
                    logger.warn({ category }, 'Category is not in the budget');
                }

                // matched by name, as a settings save can reorder the array.
                // Still runs if missing, as a save may be adding the category.
                await this.writeUntilCurrent(
                    async () =>
                        (await this.getSpentByCategory(email, month)).get(
                            category
                        ),
                    (actual) =>
                        budgetsCollection.updateOne(
                            { _id: budget._id },
                            { $set: { 'expenses.$[expense].actual': actual } },
                            { arrayFilters: [{ 'expense.name': category }] }
                        )
                );
            }
        } catch (error) {
            // not rethrown: the transaction is saved, so a retry would duplicate it
            logger.error(error, 'Failed to update budget after transaction');
        }
    }

    static async createBudgetsForNewMonth(): Promise<void> {
        logger.info('createBudgetsForNewMonth()');

        const budgetsCollection = (await database()).collection<Budget>(
            COLLECTIONS.BUDGETS
        );

        const budgetsToBeCloned = await budgetsCollection
            .find({
                month: getPreviousYearMonth(),
            })
            .toArray();

        logger.debug('budgetsToBeCloned: ' + JSON.stringify(budgetsToBeCloned));

        const newBudgets = [];

        for (const budget of budgetsToBeCloned) {
            const { _id, ...newBudget } = budget;

            newBudgets.push({
                ...newBudget,
                expenses: budget.expenses.map((expense) => {
                    return { ...expense, actual: 0 };
                }),
                month: getCurrentYearMonth(),
            });
        }

        logger.debug('newBudgets: ' + JSON.stringify(newBudgets));
        budgetsCollection.insertMany(newBudgets, { ordered: true });
    }
}
