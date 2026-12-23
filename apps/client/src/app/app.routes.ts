import { Routes } from '@angular/router';
import { AuthGuard } from './routeGuards/auth.guard';
import { NoAuthGuard } from './routeGuards/no-auth.guard';
import { IsSetupCompleteGuard } from './routeGuards/is-setup-complete.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./landing-page/landing-page.component').then(
                (m) => m.LandingPageComponent
            ),
        canActivate: [NoAuthGuard],
        data: { redirectTo: '/dashboard' },
    },
    {
        path: 'auth',
        loadComponent: () =>
            import('./auth/auth.component').then((m) => m.AuthComponent),
        children: [
            {
                path: 'verify-email',
                loadComponent: () =>
                    import('./login/verify-email/verify-email.component').then(
                        (m) => m.VerifyEmailComponent
                    ),
            },
            {
                path: 'callback/google',
                loadComponent: () =>
                    import('./auth/callbacks/google-callback.component').then(
                        (m) => m.GoogleCallbackComponent
                    ),
            },
            {
                path: 'callback/github',
                loadComponent: () =>
                    import('./auth/callbacks/github-callback.component').then(
                        (m) => m.GithubCallbackComponent
                    ),
            },
        ],
    },
    {
        path: 'setup',
        loadComponent: () =>
            import(
                './setup-account-container/setup-account-container.component'
            ).then((m) => m.SetupAccountContainerComponent),
        canActivate: [AuthGuard, IsSetupCompleteGuard],
    },
    {
        path: 'dashboard',
        loadComponent: () =>
            import('./dashboard/dashboard/dashboard.component').then(
                (m) => m.DashboardComponent
            ),
        canActivate: [AuthGuard],
    },
    {
        path: 'settings',
        loadComponent: () =>
            import(
                './settings/settings-container/settings-container.component'
            ).then((m) => m.SettingsContainerComponent),
        canActivate: [AuthGuard],
    },
];
