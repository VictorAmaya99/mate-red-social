/*
  Es el DTO(Data Transfer Object) del comentario. Define que forma y que reglas debe cumplir el body que llega en el POST y el PUT. Si no las cumple, Nest responde 400 con el mensaje de error, y el método controller ni se ejecuta

  Dónde se usa:
  - comentarios.controller.ts lo importa y lo usa en @Body() dto: ComentarioDto, tanto en crear como en editar.
  - Lo ejecuta el ValidationPipe de Nest (configurado globalmente en main.ts). Para que @Transform funcione, el pipe debe tener transform: true. Verificá esto en tu main.ts: si no lo tiene, el trim no se aplica.
*/

import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

//función auxiliar. Si el valor es texto, le saca los espacios al inicio y al final (trim); si no, lo deja igual.
const limpiar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ComentarioDto {
  @Transform(limpiar)
  @IsString({ message: 'El mensaje debe ser texto' })
  @IsNotEmpty({ message: 'El mensaje es obligatorio' })
  @MaxLength(500, { message: 'El comentario admite hasta 500 caracteres' })
  mensaje: string;
}
