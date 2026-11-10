export type PerfilUsuario = 'usuario' | 'administrador';

export interface Usuario {
  _id: string;
  nombre: string;
  apellido: string;
  correo: string;
  nombreUsuario: string;
  fechaNacimiento: string;
  descripcion: string;
  imagenPerfil: string | null;
  perfil: PerfilUsuario;
  habilitado: boolean;
  createdAt: string;
  updatedAt: string;
}
