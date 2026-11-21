import { Autor, UsuariosService } from '../usuarios/usuarios.service';

type ConToObject<T> = T & { toObject?: () => T };

// Acepta documentos de Mongoose u objetos planos (aggregate).
function aPlano<T>(item: T): T {
  const conv = item as ConToObject<T>;
  return typeof conv.toObject === 'function' ? conv.toObject() : item;
}

// Agrega `autor` a cada item. Queda en null si el usuario no existe
// o si usuarioId no es un ObjectId valido (datos viejos).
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

export async function conAutorUno<T extends { usuarioId: string }>(
  usuarios: UsuariosService,
  item: T,
): Promise<T & { autor: Autor | null }> {
  return (await conAutor(usuarios, [item]))[0];
}
