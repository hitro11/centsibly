import { AuthenticationService } from '../../../auth/services/authentication.service';
import {
    ChangeDetectionStrategy,
    Component,
    inject,
    Signal,
} from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { HeaderProfileDropdownComponent } from './header-profile-dropdown/header-profile-dropdown.component';
import { Router, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMoon, lucideSun } from '@ng-icons/lucide';
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-header',
    imports: [HeaderProfileDropdownComponent, HlmButton, NgIcon, RouterLink],
    providers: [provideIcons({ lucideMoon, lucideSun })],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss',
})
export class HeaderComponent {
    logoPath = './img/logo.png';
    themeService: ThemeService = inject(ThemeService);
    theme = this.themeService.theme;
    authService: AuthenticationService = inject(AuthenticationService);
    isUserLoggedIn = this.authService.isUserLoggedIn;
    router = inject(Router);
    isUserVerified = false;

    async ngOnInit() {
        this.isUserVerified = await this.authService.isUserEmailVerified();
    }
}
