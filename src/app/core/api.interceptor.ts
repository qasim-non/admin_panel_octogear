import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, defer, from, switchMap, throwError, timeout } from 'rxjs';
import { AppSettings } from './app-settings';
import { LocaleService } from './locale.service';
import { SessionService } from './session.service';

export const apiInterceptor: HttpInterceptorFn = (request, next) => {
    const settings = inject(AppSettings);
    const locale = inject(LocaleService);
    const base = settings.apiBaseUrl();
    if (!base || !request.url.startsWith(`${base}/`)) return next(request);
    const common = { Accept: 'application/json', 'Accept-Language': locale.language() };
    if (request.url.startsWith(`${base}/auth/admin/`)) {
        return next(request.clone({ withCredentials: true, setHeaders: { ...common, 'X-Auth-Client': 'web' } })).pipe(timeout(25000));
    }
    const session = inject(SessionService);
    return defer(() => session.validToken()).pipe(switchMap(token => {
        const send = (value: string | null) => next(request.clone({ setHeaders: { ...common, ...(value ? { Authorization: `Bearer ${value}` } : {}) } })).pipe(timeout(25000));
        return send(token).pipe(catchError(error => {
            if (!token || !(error instanceof HttpErrorResponse) || error.status !== 401) return throwError(() => error);
            return from(session.refreshToken(token)).pipe(switchMap(renewed => {
                // Writes retain their existing explicit/idempotent retry workflows.
                if (!['GET', 'HEAD'].includes(request.method)) return throwError(() => error);
                return send(renewed).pipe(catchError(retryError => {
                    if (retryError instanceof HttpErrorResponse && retryError.status === 401) session.expire(renewed);
                    return throwError(() => retryError);
                }));
            }));
        }));
    }));
};
