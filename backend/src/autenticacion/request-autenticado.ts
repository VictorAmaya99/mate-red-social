import type { Request } from 'express';

export interface RequestAutenticado extends Request {
  user: {
    id: string;
    correo: string;
    nombreUsuario: string;
    perfil: 'usuario' | 'administrador';
  };
}
