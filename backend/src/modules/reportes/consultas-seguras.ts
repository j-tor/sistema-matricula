import { Prisma } from "@prisma/client";

/*
 * Consultas "seguras" para listados, pantalla de inicio y exportes (#47).
 *
 * Los datos de salud (tabla salud_matricula) solo se muestran dentro de la
 * ficha de un estudiante. Todo listado, total o exporte debe armar sus
 * consultas a partir de estas selecciones, que nunca incluyen la relación
 * "salud". Si se necesita un dato nuevo en un listado, agréguelo aquí.
 */

/** Campos de una matrícula que pueden aparecer en un listado. */
export const matriculaListadoSelect = {
  idMatricula: true,
  idAlumno: true,
  idSeccion: true,
  anio: true,
  estado: true,
  alumno: {
    select: {
      nombreCompleto: true,
      identidad: true,
      fechaNacimiento: true,
    },
  },
  seccion: {
    select: {
      numero: true,
      curso: { select: { codigo: true } },
      bachillerato: { select: { nombre: true } },
    },
  },
} satisfies Prisma.MatriculaSelect;

/** Campos de una matrícula que se usan para calcular los totales del inicio. */
export const matriculaTotalesSelect = {
  idSeccion: true,
  registradoPor: true,
  fechaMatricula: true,
} satisfies Prisma.MatriculaSelect;

/** Campos de un padre o encargado que pueden aparecer en un listado. */
export const encargadoListadoSelect = (
  filtroAlumnos: Prisma.AlumnoResponsableWhereInput,
) =>
  ({
    idResponsable: true,
    nombreCompleto: true,
    celular: true,
    telefonoFijo: true,
    departamento: true,
    municipio: true,
    aldeaColonia: true,
    alumnos: {
      where: filtroAlumnos,
      orderBy: [{ alumno: { nombreCompleto: "asc" } }, { idAlumno: "asc" }],
      select: {
        parentesco: true,
        alumno: { select: { idAlumno: true, nombreCompleto: true } },
      },
    },
  }) satisfies Prisma.ResponsableSelect;

/** Devuelve true si la selección pide, en cualquier nivel, la relación de salud. */
export function incluyeSalud(seleccion: unknown): boolean {
  if (!seleccion || typeof seleccion !== "object") return false;
  return Object.entries(seleccion).some(
    ([clave, valor]) =>
      /salud/i.test(clave) || incluyeSalud(valor),
  );
}
