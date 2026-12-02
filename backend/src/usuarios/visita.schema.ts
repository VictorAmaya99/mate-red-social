/*
  Colección visitas con perfilId (indexado), visitanteId y la fecha automática.

  Cada documento es una visita a un perfil. Se guarda quién visitó para poder descartar las propias.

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

  // Fecha de la visita.
  createdAt?: Date;
}

// SchemaFactory convierte la clase en el schema real que usa MongooseModule.forFeature.
export const VisitaSchema = SchemaFactory.createForClass(Visita);
