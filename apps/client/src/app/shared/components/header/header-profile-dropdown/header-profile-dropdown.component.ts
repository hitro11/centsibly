import { AuthenticationService } from './../../../../auth/services/authentication.service';
import {
    ChangeDetectionStrategy,
    Component,
    inject,
    OnInit,
} from '@angular/core';
import { LocalStorageService } from '../../../services/local-storage.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
    lucideLogIn,
    lucideLogOut,
    lucideMenu,
    lucideMoon,
    lucideSettings,
    lucideUserCircle,
} from '@ng-icons/lucide';

import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import {
    HlmAlertDialog,
    HlmAlertDialogImports,
} from '@spartan-ng/helm/alert-dialog';
import { Router } from '@angular/router';
import { UserService } from '../../../../setup-account-container/services/user.service';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-header-profile-dropdown',
    imports: [NgIcon, HlmDropdownMenuImports, HlmAlertDialogImports],
    templateUrl: './header-profile-dropdown.component.html',
    styleUrl: './header-profile-dropdown.component.scss',
    providers: [
        provideIcons({
            lucideUserCircle,
            lucideSettings,
            lucideLogOut,
            lucideMoon,
            lucideMenu,
            lucideLogIn,
        }),
    ],
})
export class HeaderProfileDropdownComponent {
    authService = inject(AuthenticationService);
    userService = inject(UserService);
    localStorageService = inject(LocalStorageService);
    router = inject(Router);
    email = this.userService.email;
    isUserLoggedIn = this.authService.isUserLoggedIn;

    signInOrSignOut(signOutDialog: HlmAlertDialog) {
        return this.isUserLoggedIn()
            ? signOutDialog.open()
            : this.router.navigate(['/auth']);
    }

    // Not called from the button, which stays clickable during the close delay
    onSignOutDialogClosed(confirmed: unknown): void {
        if (confirmed === true) {
            this.authService.signout();
        }
    }

    onSettingsButtonClick(): void {
        this.router.navigate(['/settings']);
    }
}
