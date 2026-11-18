export interface Comentario {
  _id?: string;
  publicacionId: string;
  usuarioId: string;
  mensaje: string;
  modificado?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
