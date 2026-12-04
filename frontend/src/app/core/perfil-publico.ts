/*
  Forma de los datos que devuelve el backend en GET /perfiles/:id (perfil de otro usuario).
  
*/

import { PerfilUsuario } from './usuario'; // 'usuario' | 'administrador'

export interface PerfilPublico {
  _id: string;
  nombre: string;
  apellido: string;
  nombreUsuario: string;
  descripcion: string;
  fechaNacimiento: string; // fecha ISO; la pantalla la formatea
  imagenPerfil: string | null; // URL de la foto, o null si no cargó una
  perfil: PerfilUsuario;
  createdAt: string;
}

