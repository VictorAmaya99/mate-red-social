import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PublicacionDocument = HydratedDocument<Publicacion>;

@Schema({ timestamps: true })
export class Publicacion {
  @Prop({ required: true, trim: true })
  titulo: string;

  @Prop({ required: true, trim: true })
  mensaje: string;

  @Prop({ type: String, default: null })
  imagen?: string | null;

  @Prop({ required: true })
  usuarioId: string;

  @Prop({ default: true })
  activo: boolean;

  @Prop({ type: Date, default: null })
  eliminadoAt?: Date | null;

  @Prop({ type: [{ userId: String, createdAt: Date }], default: [] })
  likes: Array<{ userId: string; createdAt: Date }>;

  // Sprint 6: ids de los usuarios que guardaron esta publicacion (como likes, pero solo el id).
  // Sirve para: saber si YO la guardé, listar mis guardadas y ordenar por cantidad de guardados.
  @Prop({ type: [String], default: [] })
  guardados: string[];

  // Solo lectura en Sprint 2: datos de ejemplo cargados por seed.
  // El CRUD de comentarios corresponde al Sprint 3.
  @Prop({
    type: [{ autor: String, mensaje: String, createdAt: Date }],
    default: [],
  })
  comentarios: Array<{ autor: string; mensaje: string; createdAt: Date }>;
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);
