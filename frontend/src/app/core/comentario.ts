/*
  es solo un tipo de TypeScript. Describe la forma de un comentario tal como llega del backend, para que el compilador detecte errores (por ejemplo, escribir mal c.mensage). No ejecuta nada en tiempo de ejecución.

  Dónde se usa: 
  - comentarios-api.ts: tipa lo que devuelven listar, crear y editar (Comentario y PaginaComentarios).
  - comentarios.ts: signal<Comentario[]>, y los parámetros de esPropio e iniciarEdicion.
  - Importa la interfaz Autor de core/autor.ts.
*/

import { Autor } from './autor';

export interface Comentario {
  _id?: string; //id?: id que genera Mongo. Es opcional (?) porque un comentario todavía no guardado no lo tiene.
  publicacionId: string; // publicacionId: a qué publicación pertenece. Texto.
  usuarioId: string; // usuarioId: quién lo escribió. Texto. esPropio lo compara con sesion.usuario()._id.
  autor?: Autor | null; // autor?: Autor | null: datos públicos del autor. Es un union type: puede ser un Autor, null (usuario no encontrado) o no venir. Por eso el template usa c.autor?.nombreUsuario ?? 'Usuario desconocido'.
  mensaje: string; // mensaje: el texto del comentario.
  modificado?: boolean;  // modificado?: lo pone en true el backend al editar. El template lo usa para mostrar "(editado)".
  // createdAt? y updatedAt?: fechas que agrega timestamps: true del schema. Llegan como texto (string ISO), no como Date, porque viajan por JSON. formatDate las convierte.
  createdAt?: string; 
  updatedAt?: string;
}
