import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ComentarioDocument = HydratedDocument<Comentario>;

@Schema({ timestamps: true }) // pone la fecha en el comentario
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

export const ComentarioSchema = SchemaFactory.createForClass(Comentario);

// Listar los comentarios de una publicación, los más recientes primero.
ComentarioSchema.index({ publicacionId: 1, createdAt: -1 });
