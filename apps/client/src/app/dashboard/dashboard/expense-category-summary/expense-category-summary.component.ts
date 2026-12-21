import { CurrencyPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Currency } from 'utils/schemas/schemas';
import { toTitleCase } from '../../../shared/utils';
import {
    CHART_COLOR_OVER_BUDGET,
    CHART_COLOR_SPENT,
} from '../../../shared/constants';
import { CategoryRow } from '../budget-overview';

@Component({
    selector: 'app-expense-category-summary',
    standalone: true,
    imports: [CurrencyPipe],
    templateUrl: './expense-category-summary.component.html',
})
export class ExpenseCategorySummaryComponent {
    category = input.required<CategoryRow>();
    currency = input.required<Currency>();

    name = computed(() => toTitleCase(this.category().name));

    isOverBudget = computed(() => {
        const { spent, budgeted } = this.category();
        return budgeted !== null && (spent ?? 0) > budgeted;
    });

    percentSpent = computed(() => {
        const { spent, budgeted } = this.category();
        return budgeted
            ? Math.min(100, Math.round(((spent ?? 0) / budgeted) * 100))
            : 0;
    });

    barColor = computed(() =>
        this.isOverBudget() ? CHART_COLOR_OVER_BUDGET : CHART_COLOR_SPENT
    );
}
