/*
  Schema de Mongoose para la colección "compartidos" (Sprint 6).
  Cada documento es UNA acción de compartir: "el usuario A le compartió la publicación P al usuario B, en tal fecha".
  No es un contador: así se puede saber QUIÉN compartió cada publicación (pantalla Compartidos) y contar
  cuántas veces se compartió una publicación (orden "más compartidas"), igual que ingresos y visitas del Sprint 5.

  Dónde se usa:
  - Lo registra publicaciones.module.ts (MongooseModule.forFeature).
  - Lo escribe y lo lee CompartidosService.
  - Más adelante, PublicacionesService.listar lo consulta con $lookup para el orden por cantidad de veces compartida.
*/

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

// Tipo del documento ya "hidratado" (con los métodos de Mongoose). Es solo un tipo de TypeScript.
export type CompartidoDocument = HydratedDocument<Compartido>;

// collection: se fija el nombre a mano ('compartidos') para poder nombrarlo en el $lookup del orden por compartidas.
// timestamps: solo createdAt (fecha de la acción). updatedAt se desactiva porque un compartido nunca se edita.
@Schema({
  collection: 'compartidos',
  timestamps: { createdAt: true, updatedAt: false },
})
export class Compartido {
  // publicacionId: la publicación compartida. Se guarda como ObjectId (no como texto) para que el $lookup
  // pueda compararla directo con el _id de la publicación.
  @Prop({ type: MongooseSchema.Types.ObjectId, required: true })
  publicacionId: Types.ObjectId;

  // deUsuarioId: quien comparte (sale del token). Texto, igual que Publicacion.usuarioId.
  @Prop({ required: true })
  deUsuarioId: string;

  // aUsuarioId: quien recibe la publicación. index: true acelera "las publicaciones compartidas conmigo".
  @Prop({ required: true, index: true })
  aUsuarioId: string;

  // Fecha de la acción. La completa Mongoose; se declara acá para poder leerla con tipos.
  createdAt?: Date;
}

// SchemaFactory convierte la clase en el schema real que usa MongooseModule.forFeature.
export const CompartidoSchema = SchemaFactory.createForClass(Compartido);

// Índice único: la misma publicación no se le puede compartir dos veces a la misma persona por el mismo usuario.
// Es la red de seguridad de la base; el service además lo comprueba antes y responde 409.
CompartidoSchema.index(
  { publicacionId: 1, deUsuarioId: 1, aUsuarioId: 1 },
  { unique: true },
);
