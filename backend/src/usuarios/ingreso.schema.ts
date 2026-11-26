/*
  Schema de Mongoose para la colección "ingresos".
  Cada documento es UN login exitoso: guarda quién entró y cuándo. No es un contador: así se puede
  filtrar por lapso de tiempo y contar ingresos por usuario en la estadística del Sprint 5.

  Dónde se usa:
  - ingreso.schema.ts lo registra usuarios.module.ts (MongooseModule.forFeature) y publicaciones.module.ts.
  - Lo escribe UsuariosService.registrarIngreso, que llama AutenticacionService.login.
  - Lo lee EstadisticasService para armar el gráfico de ingresos por usuario.
*/

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

// Tipo del documento ya "hidratado" (con los métodos de Mongoose). Es solo un tipo de TypeScript.
export type IngresoDocument = HydratedDocument<Ingreso>;

// timestamps: Mongoose agrega createdAt solo al crear. updatedAt se desactiva porque un ingreso nunca se edita.
@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Ingreso {
  // usuarioId: id del usuario que ingresó (texto, igual que Publicacion.usuarioId).
  // index: true acelera las búsquedas y agrupaciones por este campo.
  @Prop({ required: true, index: true })
  usuarioId: string;

  // Fecha del ingreso. La completa Mongoose; se declara acá para poder leerla con tipos.
  createdAt?: Date;
}

// SchemaFactory convierte la clase en el schema real que usa MongooseModule.forFeature.
export const IngresoSchema = SchemaFactory.createForClass(Ingreso);
