import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SetupExpensesComponent } from './setup-expenses.component';

describe('SetupExpensesComponent', () => {
    let component: SetupExpensesComponent;
    let fixture: ComponentFixture<SetupExpensesComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SetupExpensesComponent],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents();

        fixture = TestBed.createComponent(SetupExpensesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('remaining income', () => {
        function setInput(
            income: number,
            expenses: { name: string; amount: number }[] = [],
            currency: 'CAD' | 'EUR' | 'USD' = 'CAD'
        ) {
            fixture.componentRef.setInput('inputData', {
                income,
                expenses,
                currency,
            });
            fixture.detectChanges();
        }

        function remainingEl(): HTMLElement {
            return fixture.nativeElement.querySelector(
                '[data-testid="remaining-income"]'
            );
        }

        function setAmount(index: number, amount: number) {
            component.expensesFormControlArray
                .at(index)
                .get('amount')
                ?.setValue(amount);
            fixture.detectChanges();
        }

        it('should equal the full income when there are no expenses', () => {
            setInput(4000);

            expect(component.totalExpenses).toBe(0);
            expect(component.remainingIncome).toBe(4000);
        });

        it('should subtract the loaded expenses from income', () => {
            setInput(4000, [
                { name: 'Rent', amount: 1500 },
                { name: 'Groceries', amount: 450 },
            ]);

            expect(component.totalExpenses).toBe(1950);
            expect(component.remainingIncome).toBe(2050);
        });

        it('should update when an expense is added', () => {
            setInput(4000, [{ name: 'Rent', amount: 1500 }]);

            component.addExpense('Groceries', 450);
            fixture.detectChanges();

            expect(component.remainingIncome).toBe(2050);
        });

        it('should update when an expense amount is edited', () => {
            setInput(4000, [{ name: 'Rent', amount: 1500 }]);

            setAmount(0, 1000);

            expect(component.remainingIncome).toBe(3000);
        });

        it('should update when an expense is deleted', () => {
            setInput(4000, [
                { name: 'Rent', amount: 1500 },
                { name: 'Groceries', amount: 450 },
            ]);

            component.deleteExpense(1);
            fixture.detectChanges();

            expect(component.remainingIncome).toBe(2500);
        });

        it('should treat empty or invalid amounts as zero', () => {
            setInput(4000, [{ name: 'Rent', amount: 1500 }]);

            component.addExpense('Blank');
            fixture.detectChanges();

            expect(component.remainingIncome).toBe(2500);
            expect(Number.isNaN(component.remainingIncome)).toBeFalse();
        });

        it('should go negative when expenses exceed income', () => {
            setInput(1000, [{ name: 'Rent', amount: 1500 }]);

            expect(component.remainingIncome).toBe(-500);
            expect(remainingEl().classList).toContain('text-destructive');
        });

        it('should not use the warning style when remaining is zero', () => {
            setInput(1500, [{ name: 'Rent', amount: 1500 }]);

            expect(component.remainingIncome).toBe(0);
            expect(remainingEl().classList).not.toContain('text-destructive');
        });

        it('should display "Remaining: $X of $Y"', () => {
            setInput(4000, [
                { name: 'Rent', amount: 1500 },
                { name: 'Groceries', amount: 450 },
            ]);

            expect(remainingEl().textContent?.replace(/\s+/g, ' ').trim()).toBe(
                'Remaining: $2,050 of $4,000'
            );
        });

        it('should use the currency from the input data', () => {
            setInput(4000, [{ name: 'Rent', amount: 1500 }], 'EUR');

            expect(remainingEl().textContent).toContain('€2,500');
            expect(remainingEl().textContent).toContain('€4,000');
        });

        it('should default to CAD when no currency is given', () => {
            fixture.componentRef.setInput('inputData', {
                income: 100,
                expenses: [],
            });
            fixture.detectChanges();

            expect(component.currency).toBe('CAD');
        });
    });
});
