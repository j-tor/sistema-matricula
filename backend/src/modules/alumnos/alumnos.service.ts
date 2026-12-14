import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class AlumnosService {
  constructor(private readonly prisma: PrismaService) {}

  buscar(consulta: unknown, estado: unknown = "activo") {
    const termino = typeof consulta === "string" ? consulta.trim() : "";
    if (termino.length < 2 || termino.length > 100) {
      throw new BadRequestException("La búsqueda debe contener entre 2 y 100 caracteres.");
    }

    if (estado !== "activo" && estado !== "archivado") {
      throw new BadRequestException("El estado debe ser activo o archivado.");
    }

    // Prisma usa LIKE para contains. Estos caracteres deben buscarse literalmente.
    const escapar = (valor: string) => valor.replace(/[\\%_]/g, "\\$&");
    const identidad = /^\d{13}$/.test(termino)
      ? termino.replace(/^(\d{4})(\d{4})(\d{5})$/, "$1-$2-$3")
      : termino;

    return this.prisma.alumno.findMany({
      where: {
        activo: estado === "activo",
        OR: [
          { identidad: { contains: escapar(identidad) } },
          {
            AND: termino.split(/\s+/).map((palabra) => ({
              nombreCompleto: { contains: escapar(palabra), mode: "insensitive" as const },
            })),
          },
        ],
      },
      select: {
        idAlumno: true,
        nombreCompleto: true,
        identidad: true,
        fechaNacimiento: true,
        telefono: true,
        direccion: true,
        activo: true,
      },
      orderBy: [{ nombreCompleto: "asc" }, { idAlumno: "asc" }],
      take: 20,
    });
  }

  async historial(idAlumno: number) {
    if (!Number.isSafeInteger(idAlumno) || idAlumno <= 0) {
      throw new BadRequestException(
        "El identificador del estudiante no es válido.",
      );
    }

    const alumno = await this.prisma.alumno.findUnique({
      where: { idAlumno },
      select: {
        idAlumno: true,
        activo: true,
        nombreCompleto: true,
        identidad: true,
        fechaNacimiento: true,
        telefono: true,
        direccion: true,
        emergenciaNombre: true,
        emergenciaDireccion: true,
        emergenciaTelefono: true,

        responsables: {
          select: {
            parentesco: true,
            responsable: {
              select: {
                idResponsable: true,
                activo: true,
                nombreCompleto: true,
                identidad: true,
                telefonoFijo: true,
                celular: true,
                correo: true,
                fechaNacimiento: true,
                ocupacion: true,
                direccion: true,
                departamento: true,
                municipio: true,
                aldeaColonia: true,
              },
            },
          },
        },

        matriculas: {
          orderBy: [
            { anio: "desc" },
            { idMatricula: "desc" },
          ],
          select: {
            idMatricula: true,
            anio: true,
            estado: true,
            fechaMatricula: true,
            jornada: true,
            seccion: {
              select: {
                numero: true,
                curso: {
                  select: { codigo: true },
                },
                bachillerato: {
                  select: { nombre: true },
                },
              },
            },
          },
        },
      },
    });

    if (!alumno) {
      throw new NotFoundException(
        "El estudiante no existe.",
      );
    }

    const {
      responsables,
      matriculas,
      ...datosAlumno
    } = alumno;

    return {
      alumno: datosAlumno,

      responsables: responsables.map((vinculo) => ({
        ...vinculo.responsable,
        parentesco: vinculo.parentesco,
      })),

      matriculas: matriculas.map((matricula) => ({
        idMatricula: matricula.idMatricula,
        anio: matricula.anio,
        estado: matricula.estado,
        fechaMatricula: matricula.fechaMatricula,
        jornada: matricula.jornada,
        curso: matricula.seccion.curso.codigo,
        seccion: matricula.seccion.numero,
        bachillerato:
          matricula.seccion.bachillerato?.nombre ?? null,
      })),
    };
  }

  async cambiarArchivo(idAlumno: number, archivado: unknown, idUsuario: number) {
    if (typeof archivado !== "boolean") {
      throw new BadRequestException("Indique si la ficha se debe archivar.");
    }
    const { count } = await this.prisma.conAuditoria(idUsuario, (tx) => tx.alumno.updateMany({
      where: { idAlumno },
      data: { activo: !archivado },
    }));
    if (!count) throw new NotFoundException("La ficha no existe.");
    return { idAlumno, activo: !archivado };
  }

  async borrar(idAlumno: number, idUsuario: number) {
    return this.prisma.conAuditoria(idUsuario, async (tx) => {
      const [alumno] = await tx.$queryRaw<{ id_alumno: number }[]>`
        SELECT id_alumno FROM matricula.alumno WHERE id_alumno = ${idAlumno} FOR UPDATE
      `;
      if (!alumno) throw new NotFoundException("La ficha no existe.");

      const matriculas = await tx.matricula.count({ where: { idAlumno } });
      if (matriculas) throw new ConflictException("No se puede borrar una ficha con historial de matrículas.");

      await tx.alumnoResponsable.deleteMany({ where: { idAlumno } });
      await tx.alumno.delete({ where: { idAlumno } });
      return { idAlumno };
    });
  }
}
