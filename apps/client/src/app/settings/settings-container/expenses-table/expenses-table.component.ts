import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-expenses-table',
    imports: [],
    templateUrl: './expenses-table.component.html',
    styleUrl: './expenses-table.component.scss',
})
export class ExpensesTableComponent {}
