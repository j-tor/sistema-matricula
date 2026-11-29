import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class AlumnosService {
  constructor(private readonly prisma: PrismaService) {}

  buscar(consulta: unknown) {
    const termino = typeof consulta === "string" ? consulta.trim() : "";
    if (termino.length < 2 || termino.length > 100) {
      throw new BadRequestException("La búsqueda debe contener entre 2 y 100 caracteres.");
    }

    // Prisma usa LIKE para contains. Estos caracteres deben buscarse literalmente.
    const escapar = (valor: string) => valor.replace(/[\\%_]/g, "\\$&");
    const identidad = /^\d{13}$/.test(termino)
      ? termino.replace(/^(\d{4})(\d{4})(\d{5})$/, "$1-$2-$3")
      : termino;

    return this.prisma.alumno.findMany({
      where: {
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
}
