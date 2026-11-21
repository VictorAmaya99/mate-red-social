import { Autor } from './autor';

export interface Comentario {
  _id?: string;
  publicacionId: string;
  usuarioId: string;
  autor?: Autor | null;
  mensaje: string;
  modificado?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
