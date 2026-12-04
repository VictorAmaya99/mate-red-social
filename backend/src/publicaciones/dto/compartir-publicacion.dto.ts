import { IsNotEmpty, IsString } from 'class-validator';

// Body de POST /publicaciones/:id/compartir (Sprint 6).
// Solo se pide el destinatario. Quien comparte NO viaja en el body: sale del token, asi nadie puede
// compartir "en nombre de otro". Con whitelist: true cualquier otro campo que mande el cliente se descarta.
export class CompartirPublicacionDto {
  @IsString({ message: 'destinatarioId debe ser un texto' })
  @IsNotEmpty({ message: 'destinatarioId es obligatorio' })
  destinatarioId: string;
}
