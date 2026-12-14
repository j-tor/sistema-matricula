import { Prisma } from "@prisma/client";

/**
 * Indica si no se pudo borrar un registro porque otro lo usa.
 * PostgreSQL 16 lo informa como P2003; PostgreSQL 18 usa el código 23001
 * (restrict_violation), que Prisma entrega como error desconocido.
 */
export function esViolacionDeReferencia(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) return error.code === "P2003";
  return error instanceof Prisma.PrismaClientUnknownRequestError && /code: "23001"/.test(error.message);
}
