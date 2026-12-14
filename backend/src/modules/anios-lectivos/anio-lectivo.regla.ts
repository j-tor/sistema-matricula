import {
  BadRequestException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

export const MENSAJE_ANIO_FUTURO = "No se permiten años lectivos futuros";
export async function obtenerAnioActual(
  prisma: PrismaService,
): Promise<number> {
  const [resultado] = await prisma.$queryRaw<{ anio: number }[]>`
    SELECT "anio"::int AS anio
    FROM "matricula"."reloj_anio_oficial"
    WHERE "id" = 1
  `;

  if (!resultado || !Number.isInteger(resultado.anio)) {
    throw new ServiceUnavailableException(
      "No hay un año oficial verificado. Inténtelo nuevamente.",
    );
  }

  return resultado.anio;
}

export function validarAnioLectivo(anio: number, anioActual: number): number {
  if (anio > anioActual) {
    throw new BadRequestException(MENSAJE_ANIO_FUTURO);
  }

  return anio;
}
