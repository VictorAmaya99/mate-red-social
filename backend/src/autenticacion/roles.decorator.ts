import { SetMetadata } from '@nestjs/common';

// valida el token luego el perfil
export type Perfil = 'usuario' | 'administrador';

export const ROLES_KEY = 'roles';
export const Roles = (...perfiles: Perfil[]) => SetMetadata(ROLES_KEY, perfiles);
