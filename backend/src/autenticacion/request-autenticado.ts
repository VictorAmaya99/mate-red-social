/*
  Es solo un tipo de TypeScript. Le dice al compilador que una petición autenticada es una Request de Express más una propiedad user con la forma { id, correo, nombreUsuario, perfil }. No ejecuta nada en tiempo de ejecución.

  Para qué sirve: Express no sabe que existe req.user. Sin este tipo, req.user.id daría error de compilación. Con @Req() req: RequestAutenticado, TypeScript sabe que existe y autocompleta sus campos.

  Dónde se usa:
  - Lo importan comentarios.controller.ts y publicaciones.controller.ts.
  - autenticacion.controller.ts no lo importa: define su propia copia idéntica. Es la duplicación que marca el documento.

*/

import type { Request } from 'express'; // importa solo el tipo de la petición de Express (type indica que no genera código JavaScript).

export interface RequestAutenticado extends Request { // export interface RequestAutenticado extends Request: hereda todo lo de Request (headers, body, params...) y le suma lo siguiente.
  user: { //user: { id, correo, nombreUsuario, perfil }: la misma forma que devuelve validate() en JwtStrategy.
    id: string;
    correo: string;
    nombreUsuario: string;
    perfil: 'usuario' | 'administrador'; //perfil: 'usuario' | 'administrador': union type, solo admite esos dos valores.
  };
}
