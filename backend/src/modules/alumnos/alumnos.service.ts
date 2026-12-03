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
