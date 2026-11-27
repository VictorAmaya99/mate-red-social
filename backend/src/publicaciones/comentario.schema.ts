/*
  En este archivo se define la forma de un comentario en MongoDB. Es el "molde" de la colección: Qué campos tiene, cuales son obligatorios y que valores toman por defecto.

  Dónde se usa:
  - publicaciones.module.ts lo registra con MongooseModule.forFeature([{ name: Comentario.name, schema: ComentarioSchema }]).
  - comentarios.service.ts lo usa con @InjectModel(Comentario.name) y el tipo ComentarioDocument.
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ComentarioDocument = HydratedDocument<Comentario>; //tipo de TypeScript para un documento ya cargado desde Mongo. El service lo usa en Model<ComentarioDocument>.

@Schema({ timestamps: true }) //Pone la fecha
export class Comentario {
  @Prop({ required: true, index: true })
  publicacionId: string;

  @Prop({ required: true })
  usuarioId: string;

  @Prop({ required: true, trim: true })
  mensaje: string;

  // Pasa a true cuando el autor edita el mensaje.
  @Prop({ default: false })
  modificado: boolean;
}

export const ComentarioSchema = SchemaFactory.createForClass(Comentario); //genera el schema real de Mongoose a partir de la clase.

// Listar los comentarios de una publicación, los más recientes primero.
ComentarioSchema.index({ publicacionId: 1, createdAt: -1 });
