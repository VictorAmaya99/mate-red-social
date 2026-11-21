import { BadRequestException } from '@nestjs/common';

const FORMATO = /^\d{4}-\d{2}-\d{2}$/;
const UN_DIA_MS = 24 * 60 * 60 * 1000;

// Argentina no tiene horario de verano: UTC-3 fijo.
const ZONA = '-03:00';

export interface RangoFechas {
  desde: Date; // inclusivo
  hasta: Date; // exclusivo (medianoche del día siguiente al elegido)
}

function parsearDia(valor: string | undefined, nombre: string): Date {
  if (!valor || !FORMATO.test(valor)) {
    throw new BadRequestException(
      `${nombre} es obligatorio y debe tener formato AAAA-MM-DD`,
    );
  }
  const [anio, mes, dia] = valor.split('-').map(Number);
  const control = new Date(Date.UTC(anio, mes - 1, dia));
  if (control.getUTCMonth() !== mes - 1 || control.getUTCDate() !== dia) {
    throw new BadRequestException(`${nombre} no es una fecha válida`);
  }
  return new Date(`${valor}T00:00:00${ZONA}`);
}

export function armarRango(desde?: string, hasta?: string): RangoFechas {
  const inicio = parsearDia(desde, 'desde');
  const fin = parsearDia(hasta, 'hasta');
  if (inicio.getTime() > fin.getTime()) {
    throw new BadRequestException('desde no puede ser posterior a hasta');
  }
  return { desde: inicio, hasta: new Date(fin.getTime() + UN_DIA_MS) };
}
