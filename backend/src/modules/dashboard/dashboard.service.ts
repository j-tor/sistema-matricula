import { Injectable } from "@nestjs/common";
import { EstadoMatricula, NivelEducativo } from "@prisma/client";
import { PrismaService } from "../../database/prisma.service";
import { matriculaTotalesSelect } from "../reportes/consultas-seguras";

const porcentaje = (parte: number, total: number) => (total === 0 ? 0 : Math.round((parte * 100) / total));
const grado = (codigo: string) => Number.parseInt(codigo, 10) || Number.MAX_SAFE_INTEGER;

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /** Totales de la pantalla de inicio para un año lectivo. Solo cuentan las matrículas vigentes. */
  async resumen(anio: number, idUsuario: number) {
    const [matriculas, cursos, secciones, fechas] = await Promise.all([
      this.prisma.matricula.findMany({
        where: { anio, estado: EstadoMatricula.VIGENTE },
        // Consulta segura: los totales nunca leen los datos de salud (#47)
        select: matriculaTotalesSelect,
      }),
      this.prisma.curso.findMany(),
      this.prisma.seccion.findMany({ where: { anio }, include: { bachillerato: true } }),
      // "fecha_matricula" se guarda como fecha UTC, así que "hoy" se calcula igual
      this.prisma.$queryRaw<{ hoy: Date; semana: Date }[]>`
        SELECT (now() AT TIME ZONE 'UTC')::date AS hoy,
               ((now() AT TIME ZONE 'UTC')::date - 6) AS semana
      `,
    ]);
    const { hoy, semana } = fechas[0];

    const porIdSeccion = new Map<number, number>();
    const porUsuario = new Map<number, number>();
    for (const m of matriculas) {
      porIdSeccion.set(m.idSeccion, (porIdSeccion.get(m.idSeccion) ?? 0) + 1);
      porUsuario.set(m.registradoPor, (porUsuario.get(m.registradoPor) ?? 0) + 1);
    }

    // Secciones activas del año, más las desactivadas que todavía tienen estudiantes
    const conDatos = secciones.filter((s) => s.activo || porIdSeccion.has(s.idSeccion));

    const filasCursos = cursos
      .map((curso) => {
        const delCurso = conDatos.filter((s) => s.idCurso === curso.idCurso);
        return {
          curso,
          secciones: delCurso.length,
          estudiantes: delCurso.reduce((total, s) => total + (porIdSeccion.get(s.idSeccion) ?? 0), 0),
        };
      })
      .filter((fila) => fila.curso.activo || fila.estudiantes > 0)
      .sort((a, b) => grado(a.curso.codigo) - grado(b.curso.codigo));

    const cursosConSecciones = filasCursos.filter((fila) => fila.secciones > 0).length;
    const total = matriculas.length;
    const mias = porUsuario.get(idUsuario) ?? 0;

    const usuarios = await this.prisma.usuario.findMany({
      where: { idUsuario: { in: [...porUsuario.keys()] } },
      select: { idUsuario: true, nombreCompleto: true },
    });

    // Estudiantes por bachillerato (solo secciones de 10mo a 12vo con bachillerato asignado)
    const porNombreBachillerato = new Map<string, number>();
    for (const s of conDatos) {
      if (!s.bachillerato) continue;
      const nombre = s.bachillerato.nombre;
      porNombreBachillerato.set(nombre, (porNombreBachillerato.get(nombre) ?? 0) + (porIdSeccion.get(s.idSeccion) ?? 0));
    }

    return {
      anio,
      totales: {
        matriculados: total,
        nuevosSemana: matriculas.filter((m) => m.fechaMatricula >= semana).length,
        promedioPorCurso: cursosConSecciones === 0 ? 0 : Math.round(total / cursosConSecciones),
        bachillerato: filasCursos
          .filter((fila) => fila.curso.nivel === NivelEducativo.MEDIA)
          .reduce((suma, fila) => suma + fila.estudiantes, 0),
        misMatriculas: mias,
        porcentajeMias: porcentaje(mias, total),
      },
      porCurso: filasCursos.map((fila) => ({ curso: fila.curso.codigo, estudiantes: fila.estudiantes })),
      porBachillerato: [...porNombreBachillerato]
        .map(([bachillerato, estudiantes]) => ({ bachillerato, estudiantes }))
        .sort((a, b) => b.estudiantes - a.estudiantes || a.bachillerato.localeCompare(b.bachillerato)),
      porMatriculador: usuarios
        .map((u) => {
          const cantidad = porUsuario.get(u.idUsuario) ?? 0;
          return { idUsuario: u.idUsuario, nombre: u.nombreCompleto, matriculas: cantidad, porcentaje: porcentaje(cantidad, total) };
        })
        .sort((a, b) => b.matriculas - a.matriculas || a.nombre.localeCompare(b.nombre)),
      hoy: {
        matriculas: matriculas.filter((m) => m.fechaMatricula.getTime() === hoy.getTime()).length,
        actualizado: new Date().toISOString(),
      },
      porSeccion: filasCursos.flatMap((fila) =>
        conDatos
          .filter((s) => s.idCurso === fila.curso.idCurso)
          .sort((a, b) => a.numero - b.numero || a.idSeccion - b.idSeccion)
          .map((s) => ({
            idSeccion: s.idSeccion,
            seccion: `${fila.curso.codigo}-${s.numero}`,
            bachillerato: s.bachillerato?.nombre ?? null,
            estudiantes: porIdSeccion.get(s.idSeccion) ?? 0,
          })),
      ),
    };
  }
}
