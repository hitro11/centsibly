import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpenseCategorySummaryComponent } from './expense-category-summary.component';
import {
    CHART_COLOR_LOW_BUDGET,
    CHART_COLOR_OVER_BUDGET,
    CHART_COLOR_SPENT,
} from '../../../shared/constants';

describe('ExpenseCategorySummaryComponent', () => {
    let component: ExpenseCategorySummaryComponent;
    let fixture: ComponentFixture<ExpenseCategorySummaryComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ExpenseCategorySummaryComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ExpenseCategorySummaryComponent);
        component = fixture.componentInstance;
        fixture.componentRef.setInput('currency', 'CAD');
        fixture.componentRef.setInput('category', {
            name: 'groceries',
            budgeted: 100,
            spent: 140,
        });
        fixture.detectChanges();
    });

    it('should cap the bar and flag overspending', () => {
        expect(component.percentSpent()).toBe(100);
        expect(fixture.nativeElement.textContent).toContain('over budget');
    });

    it('should colour the bar by how much budget remains', () => {
        const colorFor = (spent: number) => {
            fixture.componentRef.setInput('category', {
                name: 'groceries',
                budgeted: 100,
                spent,
            });
            return component.barColor();
        };

        expect(colorFor(75)).toBe(CHART_COLOR_SPENT);
        expect(colorFor(76)).toBe(CHART_COLOR_LOW_BUDGET);
        expect(colorFor(100)).toBe(CHART_COLOR_LOW_BUDGET);
        expect(colorFor(101)).toBe(CHART_COLOR_OVER_BUDGET);
    });
});
