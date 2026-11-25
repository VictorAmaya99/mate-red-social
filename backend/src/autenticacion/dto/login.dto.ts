/*
  DTO de entrada de /auth/login. Define qué campos deben llegar y qué reglas cumplen. Si algo falla, el ValidationPipe responde 400 con el mensaje y el método del controller ni se ejecuta.
*/

import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches } from 'class-validator';
import { MENSAJE_PASSWORD, REGEX_PASSWORD } from './register.dto';

export class LoginDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Ingresá tu correo o nombre de usuario' })
  identificador: string; // identificador: correo o nombre de usuario. Se le hace trim antes de validar (@Transform), debe ser texto y no vacío.

  @Matches(REGEX_PASSWORD, { message: MENSAJE_PASSWORD })
  password: string; //password: debe cumplir REGEX_PASSWORD. Reutiliza la regex y el mensaje exportados desde register.dto.ts, así hay una sola definición de la regla.
}
