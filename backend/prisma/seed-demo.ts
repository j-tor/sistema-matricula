/*
 * Datos de demostración: cursos con sus secciones en años lectivos ya pasados.
 * No toca el año actual ni se ejecuta con la carga inicial (db:seed).
 *   pnpm db:seed:demo
 * Se puede repetir: no duplica lo que ya existe.
 */
import "dotenv/config";
import { NivelEducativo, PrismaClient } from "@prisma/client";

const ANIOS = [2024, 2025];
const SECCIONES_BASICA = [1, 2];

const prisma = new PrismaClient();

async function main() {
  const cursos = await prisma.curso.findMany({ where: { activo: true }, orderBy: { idCurso: "asc" } });
  const bachilleratos = await prisma.bachillerato.findMany({ where: { activo: true }, orderBy: { idBachillerato: "asc" } });
  if (!cursos.length || !bachilleratos.length) {
    throw new Error("Primero ejecute la carga inicial: pnpm db:seed");
  }

  const [reloj] = await prisma.$queryRaw<{ anio: number }[]>`
    SELECT "anio"::int AS anio FROM "matricula"."reloj_anio_oficial" WHERE "id" = 1
  `;
  if (!reloj) {
    throw new Error("Todavía no hay año oficial. Inicie el backend una vez con internet y vuelva a intentar.");
  }

  let creadas = 0;
  for (const anio of ANIOS.filter((a) => a < reloj.anio)) {
    await prisma.anioLectivo.upsert({ where: { anio }, update: {}, create: { anio, activo: true } });

    for (const curso of cursos) {
      // En media cada bachillerato tiene su sección; en básica hay varias secciones sin bachillerato
      const secciones =
        curso.nivel === NivelEducativo.MEDIA
          ? bachilleratos.map((b) => ({ numero: 1, idBachillerato: b.idBachillerato }))
          : SECCIONES_BASICA.map((numero) => ({ numero, idBachillerato: null }));

      for (const seccion of secciones) {
        const datos = { anio, idCurso: curso.idCurso, ...seccion };
        if (await prisma.seccion.findFirst({ where: datos })) continue;
        await prisma.seccion.create({ data: datos });
        creadas++;
      }
    }
  }

  console.log(`Datos de demostración listos: ${creadas} secciones nuevas en ${ANIOS.join(" y ")}.`);
}

main()
  .catch((error) => {
    console.error("Error al cargar los datos de demostración:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
