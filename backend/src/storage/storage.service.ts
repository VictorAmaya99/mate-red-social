import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANO_MAXIMO = 2 * 1024 * 1024; // 2 MB

export interface ArchivoSubido {
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@Injectable()
export class StorageService {
  constructor(config: ConfigService) {
    cloudinary.config({
      cloud_name: config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: config.getOrThrow<string>('CLOUDINARY_API_KEY'),
      api_secret: config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
  }

  async subirImagen(
    archivo: ArchivoSubido,
    carpeta: string,
  ): Promise<string> {
    if (!TIPOS_PERMITIDOS.includes(archivo.mimetype)) {
      throw new BadRequestException(
        'La imagen debe ser JPG, PNG o WEBP',
      );
    }
    if (archivo.size > TAMANO_MAXIMO) {
      throw new BadRequestException('La imagen no puede superar los 2 MB');
    }

    return new Promise<string>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder: `mate/${carpeta}`, resource_type: 'image' },
          (error, result) => {
            if (error || !result) {
              return reject(
                new InternalServerErrorException('No se pudo subir la imagen'),
              );
            }
            resolve(result.secure_url);
          },
        )
        .end(archivo.buffer);
    });
  }
}
