import { environment } from '../../../environments/environment';

/**
 * supertokens-web-js is large, so it is loaded on demand as its own chunk
 * instead of being part of the initial bundle. Every caller must await this
 * before touching SuperTokens. The setup only runs once; later calls get the
 * same promise back.
 */
async function init() {
    const [
        { default: SuperTokens },
        { default: Session },
        ThirdParty,
        EmailPassword,
        EmailVerification,
    ] = await Promise.all([
        import('supertokens-web-js'),
        import('supertokens-web-js/recipe/session'),
        import('supertokens-web-js/recipe/thirdparty'),
        import('supertokens-web-js/recipe/emailpassword'),
        import('supertokens-web-js/recipe/emailverification'),
    ]);

    SuperTokens.init({
        appInfo: {
            appName: 'Centsibly',
            apiDomain: environment.SERVER_URL,
            apiBasePath: '/auth',
        },
        recipeList: [
            EmailPassword.default.init(),
            ThirdParty.default.init(),
            EmailVerification.default.init(),
            Session.init(),
        ],
    });

    return { Session, EmailVerification: EmailVerification.default };
}

let ready: ReturnType<typeof init> | undefined;

export function loadSuperTokens() {
    ready ??= init();
    return ready;
}
