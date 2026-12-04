/*
  Sprint 6 - Formas de los datos de "compartidos" que devuelve el backend.
  - Compartida: un item de GET /publicaciones/compartidas = la publicacion + QUIEN se la compartio + cuando.
  - PaginaCompartidas: la pagina completa (mismo formato de paginacion que las publicaciones).
  - CompartidoCreado: lo que responde POST /publicaciones/:id/compartir al crear el registro.
  Dónde se usa: publicaciones-api.ts y, mas adelante, la pantalla Compartidos.
*/

import { Autor } from './autor';
import { Publicacion } from './publicacion';

export interface Compartida {
  _id: string;
  compartidoPor: Autor | null; // null si el usuario que compartio ya no existe
  compartidoAt: string; // fecha ISO de cuando se compartio
  publicacion: Publicacion; // ya viene con su autor
}

export interface PaginaCompartidas {
  items: Compartida[];
  total: number;
  limit: number;
  offset: number;
}

export interface CompartidoCreado {
  _id: string;
  publicacionId: string;
  deUsuarioId: string;
  aUsuarioId: string;
  createdAt: string;
}
