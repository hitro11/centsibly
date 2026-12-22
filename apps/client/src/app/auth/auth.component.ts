import {
    ChangeDetectionStrategy,
    Component,
    OnDestroy,
    AfterViewInit,
    Renderer2,
    Inject,
    inject,
    DOCUMENT,
} from '@angular/core';

import { ThemeService } from '../shared/services/theme.service';
import { environment } from '../../../environments/environment';
import { UserService } from '../setup-account-container/services/user.service';
import { BudgetService } from '../setup-account-container/services/budget/budget.service';
import { AuthenticationService } from './services/authentication.service';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-auth',
    imports: [],
    templateUrl: './auth.component.html',
    styleUrl: './auth.component.scss',
})
export class AuthComponent implements OnDestroy, AfterViewInit {
    themeService = inject(ThemeService);
    userService = inject(UserService);
    budgetService = inject(BudgetService);
    authService = inject(AuthenticationService);
    errorMessage = '';

    constructor(
        private renderer: Renderer2,
        @Inject(DOCUMENT) private document: Document
    ) {}

    ngAfterViewInit() {
        this.loadScript(
            'https://cdn.jsdelivr.net/gh/supertokens/prebuiltui@v0.48.0/build/static/js/main.81589a39.js'
        );
    }

    ngOnDestroy() {
        const script = this.document.getElementById('supertokens-script');
        if (script) {
            script.remove();
        }
    }

    private loadScript(src: string) {
        const script = this.renderer.createElement('script');
        script.type = 'text/javascript';
        script.src = src;
        script.id = 'supertokens-script';

        script.onload = () => {
            (window as any).supertokensUIInit('supertokensui', {
                appInfo: {
                    appName: 'Grove',
                    apiDomain: environment.SERVER_URL,
                    websiteDomain: environment.HOST,
                    apiBasePath: '/auth',
                    websiteBasePath: '/auth',
                },
                getRedirectionURL: async (context: any) => {
                    if (
                        context.action === 'SUCCESS' &&
                        context.newSessionCreated
                    ) {
                        if (context.createdNewUser) {
                            return '/setup-budget';
                        }
                        return context.redirectToPath ?? '/dashboard';
                    }
                    return undefined;
                },
                recipeList: [
                    (window as any).supertokensUIEmailVerification.init({
                        mode: 'REQUIRED',
                    }),
                    (window as any).supertokensUIEmailPassword.init({}),
                    (window as any).supertokensUIThirdParty.init({
                        onHandleEvent: (context: any) => {
                            if (context.action === 'SUCCESS') {
                                if (context.createdNewSession) {
                                }
                            }
                        },
                        signInAndUpFeature: {
                            providers: [
                                (
                                    window as any
                                ).supertokensUIThirdParty.Google.init(),
                            ],
                        },
                    }),
                    (window as any).supertokensUISession.init(),
                ],

                style:
                    this.themeService.theme() === 'dark'
                        ? `
        [data-supertokens~=container] {
          --palette-background: 28, 27, 34;
          --palette-inputBackground: 20, 20, 20;
          --palette-inputBorder: 41, 41, 41;
          --palette-textTitle: 200, 200, 200;
          --palette-textLabel: 200, 200, 200;
          --palette-textPrimary: 200, 200, 200;
          --palette-textGray: 200, 200, 200;
          --palette-error: 173, 46, 46;
          --palette-textInput: 169, 169, 169;
          --palette-textLink: 169, 169, 169;
        }
        [data-supertokens~="button"] {
          background-color: #19251b;
          color: rgb(200, 200, 200);
          border: 1px solid lightgrey;
        }
		[data-supertokens~="button"] {
			background-color: #87c3f7;
			color: #042643;
        }
        [data-supertokens~="button"][data-supertokens~="providerButton"] {
          background-color: rgb(28, 27, 34);
          color: white;
        }
		[data-supertokens~="superTokensBranding"] {
			color: rgb(28, 27, 34);
			background-color: rgb(28, 27, 34);
		}
		[data-supertokens~="link"] {
			color: #7789EC;
		}
        `
                        : `
		
		[data-supertokens~="superTokensBranding"] {
			color: white;
			background-color: white;
		}
		[data-supertokens~="button"] {
			background-color: #87c3f7;
			color: #042643;
        }
		`,
            });
        };
        this.renderer.appendChild(this.document.body, script);
    }
}
