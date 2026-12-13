import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { UsuarioSesion } from './sesion.guard';

/** Deja pasar solo al administrador. Se ejecuta después de SesionGuard, que identifica al usuario. */
@Injectable()
export class SoloAdminGuard implements CanActivate {
  canActivate(contexto: ExecutionContext) {
    const { usuario } = contexto.switchToHttp().getRequest<{ usuario?: UsuarioSesion }>();
    if (usuario?.rol !== 'SUPERADMIN') {
      throw new ForbiddenException('Solo el administrador puede gestionar usuarios y contraseñas.');
    }
    return true;
  }
}
