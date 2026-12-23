import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { loadSuperTokens } from '../auth/supertokens';

export const NoAuthGuard: CanActivateFn = async (route, state) => {
    const router = inject(Router);
    const { Session } = await loadSuperTokens();

    if (!(await Session.doesSessionExist())) {
        return true;
    }

    const redirectTo = route.data['redirectTo'] || '/auth';
    return router.parseUrl(redirectTo);
};
