import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { AuthenticationService } from '../../../../auth/services/authentication.service';
import { UserService } from '../../../../setup-account-container/services/user.service';
import { HeaderProfileDropdownComponent } from './header-profile-dropdown.component';

describe('HeaderProfileDropdownComponent', () => {
    let component: HeaderProfileDropdownComponent;
    let fixture: ComponentFixture<HeaderProfileDropdownComponent>;
    let isUserLoggedIn: WritableSignal<boolean>;
    let signout: jasmine.Spy;
    let navigate: jasmine.Spy;

    beforeEach(async () => {
        isUserLoggedIn = signal(true);
        signout = jasmine.createSpy('signout').and.resolveTo();
        navigate = jasmine.createSpy('navigate').and.resolveTo(true);

        await TestBed.configureTestingModule({
            imports: [HeaderProfileDropdownComponent],
            providers: [
                {
                    provide: AuthenticationService,
                    useValue: { isUserLoggedIn, signout },
                },
                {
                    provide: UserService,
                    useValue: { email: signal('user@example.com') },
                },
                { provide: Router, useValue: { navigate } },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(HeaderProfileDropdownComponent);
        component = fixture.componentInstance;
        fixture.autoDetectChanges();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    // The menu and dialog render in the CDK overlay, outside the fixture
    function getDialog(): HTMLElement | null {
        return document.querySelector('[role="alertdialog"]');
    }

    function getButton(selector: string, label: string): HTMLButtonElement {
        const button = Array.from(
            document.querySelectorAll<HTMLButtonElement>(selector)
        ).find((element) => element.textContent?.trim() === label);

        if (!button) {
            throw new Error(`No "${label}" button matches ${selector}`);
        }

        return button;
    }

    async function clickAndSettle(button: HTMLButtonElement): Promise<void> {
        button.click();
        await fixture.whenStable();
    }

    async function chooseMenuItem(label: string): Promise<void> {
        await clickAndSettle(fixture.nativeElement.querySelector('button'));
        await clickAndSettle(getButton('[role="menuitem"]', label));
    }

    describe('when Sign Out is chosen', () => {
        beforeEach(async () => {
            await chooseMenuItem('Sign Out');
        });

        it('opens the confirmation dialog without signing out', () => {
            expect(getDialog()).not.toBeNull();
            expect(signout).not.toHaveBeenCalled();
            expect(navigate).not.toHaveBeenCalled();
        });

        it('puts initial focus on Cancel', () => {
            const cancel = getButton('[role="alertdialog"] button', 'Cancel');

            expect(document.activeElement).toBe(cancel);
        });

        it('labels the dialog with its title and description', () => {
            const textOfElementIn = (attribute: string) => {
                const id = getDialog()?.getAttribute(attribute) ?? '';
                return document.getElementById(id)?.textContent?.trim();
            };

            expect(textOfElementIn('aria-labelledby')).toBe('Sign out?');
            expect(textOfElementIn('aria-describedby')).toBe(
                "You'll need to sign in again to access your budget."
            );
        });
    });

    it('navigates to /auth without a dialog when Sign In is chosen', async () => {
        isUserLoggedIn.set(false);
        await fixture.whenStable();

        await chooseMenuItem('Sign In');

        expect(navigate).toHaveBeenCalledOnceWith(['/auth']);
        expect(getDialog()).toBeNull();
        expect(signout).not.toHaveBeenCalled();
    });
});
