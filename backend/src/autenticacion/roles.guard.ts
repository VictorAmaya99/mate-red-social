import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Perfil, ROLES_KEY } from './roles.decorator';
import type { RequestAutenticado } from './request-autenticado';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permitidos = this.reflector.getAllAndOverride<Perfil[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!permitidos || permitidos.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestAutenticado>();
    if (!permitidos.includes(request.user.perfil)) { // Si el perfil no está entre  los permitidos responde 403
      throw new ForbiddenException(
        'No tenés permisos para realizar esta acción',
      );
    }
    return true;
  }
}
