import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header.component';
import { ThemeService } from './shared/services/theme.service';

import { AuthenticationService } from './auth/services/authentication.service';
import { SidenavComponent } from './shared/components/sidenav/sidenav.component';
import { HlmButton } from '@spartan-ng/helm/button';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-root',
    imports: [RouterOutlet, HeaderComponent, SidenavComponent, HlmButton],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
})
export class AppComponent {
    title = 'centsibly';
    themeService: ThemeService = inject(ThemeService);
    authService: AuthenticationService = inject(AuthenticationService);
    isUserLoggedIn = this.authService.isUserLoggedIn();
}
