/*
  Controller de perfiles públicos. Atiende GET /perfiles/:id: los datos que se muestran al entrar al perfil de
  otro usuario (Sprint 5). No hace la lógica: se la pasa a UsuariosService.perfilPublico.

  Por qué es un controller aparte y no una ruta más de UsuariosController: UsuariosController tiene
  @Roles('administrador') a nivel de clase, o sea que solo deja pasar a administradores. Acá tiene que poder
  entrar cualquier usuario logueado, así que se usa solo AuthGuard('jwt') y no se pone @Roles.

  Dónde se usa:
  - Lo registra usuarios.module.ts en controllers.
  - Llama a usuarios.service.ts (perfilPublico).
  - El front lo va a consumir desde la pantalla de perfil de otro usuario.
*/

import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { RequestAutenticado } from '../autenticacion/request-autenticado'; // tipa req.user (id, correo, nombreUsuario, perfil)
import { UsuariosService } from './usuarios.service';

@Controller('perfiles') // prefijo de ruta: todas las rutas de este controller empiezan con /perfiles.
@UseGuards(AuthGuard('jwt')) // exige un token válido. Sin token, o vencido, responde 401 antes de llegar al método.
export class PerfilesController {
  constructor(private readonly usuarios: UsuariosService) {}

  /*
    GET /perfiles/:id
    - @Param('id'): el id del usuario cuyo perfil se quiere ver, tomado de la URL.
    - req.user.id: el id de quien hace la petición, sacado del token (no se confía en nada que mande el cliente).
    - perfilPublico devuelve los datos públicos (sin password ni correo) y guarda la visita si el que mira
      no es el dueño del perfil. Si el usuario no existe responde 404.
  */
  @Get(':id')
  perfil(@Param('id') id: string, @Req() req: RequestAutenticado) {
    return this.usuarios.perfilPublico(id, req.user.id);
  }
}
