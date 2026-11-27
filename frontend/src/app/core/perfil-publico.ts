/*
  Forma de los datos que devuelve el backend en GET /perfiles/:id (perfil de otro usuario).

  Por qué no se reutiliza la interface Usuario: Usuario tiene correo y habilitado, y este endpoint no los manda
  (solo expone datos públicos). Con una interface aparte, TypeScript avisa si alguien intenta usar acá un dato
  que el backend nunca envía.

  Dónde se usa:
  - perfiles-api.ts la usa como tipo de la respuesta.
  - La va a mostrar la pantalla de perfil de otro usuario.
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
