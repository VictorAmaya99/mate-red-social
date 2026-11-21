import { Autor } from './autor';

export interface Publicacion {
  _id?: string;
  titulo: string;
  mensaje: string;
  imagen?: string | null;
  usuarioId: string;
  autor?: Autor | null;
  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
  likes?: Array<{ userId: string; createdAt: string }>;
  comentarios?: Array<{ autor: string; mensaje: string; createdAt: string }>;
}
