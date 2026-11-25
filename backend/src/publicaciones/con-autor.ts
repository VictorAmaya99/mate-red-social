/*
  Archivo que pega el autor a cada publicación o comentario. Recibe una lista de items, junta sus usuarioId, le pide los autores a UsuariosService.buscarAutores (una sola consulta) y devuelve cada item como objeto plano con un campo nuevo autor (o null).

  conAutor junta los ids de los usuarios, los busca todos juntos en una sola consulta, y le agrega a cada publicación o comentario su autor. Si el usuario no existe, queda en null. Es genérica para usarla con publicaciones y comentarios.
*/

import { Autor, UsuariosService } from '../usuarios/usuarios.service';

type ConToObject<T> = T & { toObject?: () => T }; //

// aPlano: convierte el documento de Mongoose en un objeto común (con toObject()), para poder agregarle cosas.
function aPlano<T>(item: T): T {
  const conv = item as ConToObject<T>;
  return typeof conv.toObject === 'function' ? conv.toObject() : item;
}

// conAutor: saca los usuarioId sin repetir, hace una sola consulta con buscarAutores, y a cada item le agrega autor (o null si no existe).
export async function conAutor<T extends { usuarioId: string }>(
  usuarios: UsuariosService,
  items: T[],
): Promise<Array<T & { autor: Autor | null }>> {
  const ids = [...new Set(items.map((i) => i.usuarioId))];
  const autores = await usuarios.buscarAutores(ids);
  return items.map((item) => ({
    ...aPlano(item),
    autor: autores.get(item.usuarioId) ?? null,
  }));
}

// hace lo mismo que el metodo anterior, pero para un solo item.
// Es genérica (T extends { usuarioId: string }): sirve para publicaciones y comentarios, porque los dos tienen usuarioId.
export async function conAutorUno<T extends { usuarioId: string }>(
  usuarios: UsuariosService,
  item: T,
): Promise<T & { autor: Autor | null }> {
  return (await conAutor(usuarios, [item]))[0];
}
