import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpenseCategorySummaryComponent } from './expense-category-summary.component';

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
});
