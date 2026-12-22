import { HttpInterceptorFn } from '@angular/common/http';
import { keycloak } from './auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!keycloak.token) return next(req);
  return next(req.clone({
    setHeaders: { Authorization: `Bearer ${keycloak.token}` }
  }));
};
