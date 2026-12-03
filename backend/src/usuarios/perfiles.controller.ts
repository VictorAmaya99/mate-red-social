/*
  Controller de perfiles públicos. Atiende GET /perfiles/:id: los datos que se muestran al entrar al perfil de
  otro usuario. 

  Con este controller cualquier usuario logueado puede entrar a ver los perfiles por eso no se usa @Roles sino solo AuthGuard('jwt').
  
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

  /*
    Sprint 6 - GET /perfiles: lista de usuarios habilitados (sin quien pide) para elegir a quien compartirle una
    publicacion. Va en este controller y no en UsuariosController porque ese es solo para administradores y esto lo
    necesita cualquier usuario logueado. Devuelve solo datos publicos (sin correo ni password).
    No choca con GET /perfiles/:id: son rutas distintas (la otra exige un segmento mas).
  */
  @Get()
  listar(@Req() req: RequestAutenticado) {
    return this.usuarios.listarParaCompartir(req.user.id);
  }
}
