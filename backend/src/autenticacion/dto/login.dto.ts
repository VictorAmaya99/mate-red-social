import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches } from 'class-validator';
import { MENSAJE_PASSWORD, REGEX_PASSWORD } from './register.dto';

export class LoginDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Ingresá tu correo o nombre de usuario' })
  identificador: string;

  @Matches(REGEX_PASSWORD, { message: MENSAJE_PASSWORD })
  password: string;
}
