import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';

import { SetupAccountContainerComponent } from './setup-account-container.component';

describe('SetupAccountContainerComponent', () => {
    let component: SetupAccountContainerComponent;
    let fixture: ComponentFixture<SetupAccountContainerComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SetupAccountContainerComponent],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents();

        fixture = TestBed.createComponent(SetupAccountContainerComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('saving the budget', () => {
        const banner = () =>
            fixture.nativeElement.querySelector('[hlmAlert]') as HTMLElement;

        beforeEach(() => {
            spyOn(console, 'error');
            component.accountInfo = {
                currency: 'CAD',
                income: 1000,
                expenses: [{ name: 'Rent', amount: 500 }],
            };
        });

        it('should show a banner when the request fails', () => {
            spyOn(
                component.budgetService,
                'onAccountSetupFormSubmit'
            ).and.returnValue(throwError(() => new Error('server error')));

            component.onSubmit();
            fixture.detectChanges();

            expect(banner().textContent).toContain("Couldn't save your budget");
            expect(component.isSaving()).toBeFalse();
        });

        it('should show a banner when the service throws', () => {
            spyOn(
                component.budgetService,
                'onAccountSetupFormSubmit'
            ).and.throwError('invalid data');

            component.onSubmit();
            fixture.detectChanges();

            expect(banner().textContent).toContain("Couldn't save your budget");
        });

        it('should clear the banner when going back', () => {
            component.errorMessage.set('Something went wrong');

            component.goBack();
            fixture.detectChanges();

            expect(banner()).toBeNull();
        });
    });
});
