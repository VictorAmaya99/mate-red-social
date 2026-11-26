/*
  Schema de Mongoose para la colección "visitas".
  Cada documento es UNA visita al perfil de otra persona: guarda qué perfil se miró, quién lo miró
  y cuándo. Las visitas que un usuario hace a su propio perfil no se guardan.

  Dónde se usa:
  - visita.schema.ts lo registra usuarios.module.ts (MongooseModule.forFeature) y publicaciones.module.ts.
  - Lo escribe UsuariosService.perfilPublico, que llama PerfilesController (GET /perfiles/:id).
  - Lo lee EstadisticasService para armar el gráfico de visitas a mi perfil.
*/

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

// Tipo del documento ya "hidratado" (con los métodos de Mongoose). Es solo un tipo de TypeScript.
export type VisitaDocument = HydratedDocument<Visita>;

// timestamps: Mongoose agrega createdAt solo al crear. updatedAt se desactiva porque una visita nunca se edita.
@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Visita {
  // perfilId: id del usuario cuyo perfil se visitó. Con index porque la estadística filtra por este campo.
  @Prop({ required: true, index: true })
  perfilId: string;

  // visitanteId: id de quien miró el perfil. Sirve para saber que no fue el mismo dueño.
  @Prop({ required: true })
  visitanteId: string;

  // Fecha de la visita. La completa Mongoose; se declara acá para poder leerla con tipos.
  createdAt?: Date;
}

// SchemaFactory convierte la clase en el schema real que usa MongooseModule.forFeature.
export const VisitaSchema = SchemaFactory.createForClass(Visita);
