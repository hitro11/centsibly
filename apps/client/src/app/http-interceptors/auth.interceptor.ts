import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { from, Observable, switchMap } from 'rxjs';
import { loadSuperTokens } from '../auth/supertokens';
import { AuthenticationService } from '../auth/services/authentication.service';
import { inject } from '@angular/core';
import { LocalStorageService } from '../shared/services/local-storage.service';
import { USERNAME_LOCAL_STORAGE_KEY } from '../shared/constants';

export function authInterceptor(
    req: HttpRequest<unknown>,
    next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {
    // SuperTokens patches XHR/fetch when it is set up, so it must be ready
    // before any request goes out
    return from(loadSuperTokens()).pipe(switchMap(() => next(req)));
}
