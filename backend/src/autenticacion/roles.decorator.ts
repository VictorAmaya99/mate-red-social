import { SetMetadata } from '@nestjs/common';

export type Perfil = 'usuario' | 'administrador';

export const ROLES_KEY = 'roles';
export const Roles = (...perfiles: Perfil[]) => SetMetadata(ROLES_KEY, perfiles);
