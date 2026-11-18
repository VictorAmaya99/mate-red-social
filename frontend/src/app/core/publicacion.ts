export interface Publicacion {
  _id?: string;
  titulo: string;
  mensaje: string;
  imagen?: string | null;
  usuarioId: string;
  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
  likes?: Array<{ userId: string; createdAt: string }>;
  comentarios?: Array<{ autor: string; mensaje: string; createdAt: string }>;
}
