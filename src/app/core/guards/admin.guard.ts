import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/**
 * Guard funcional que protege las rutas administrativas.
 * Verifica que la sesión inicial haya cargado, que exista usuario autenticado
 * y que su perfil tenga rol === 'admin'.
 */
export const adminGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  await authService.esperarInicializacion();

  if (!authService.estaAutenticado()) {
    toast.error('Debes iniciar sesión para acceder al panel de administración.');
    return router.createUrlTree(['/auth']);
  }

  if (!authService.esAdmin()) {
    toast.error('Acceso denegado: esta sección es exclusiva para la administradora.');
    return router.createUrlTree(['/']);
  }

  return true;
};