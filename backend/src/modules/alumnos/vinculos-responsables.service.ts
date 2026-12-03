import { TipoResponsable } from '@prisma/client';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class VinculosResponsablesService {
  constructor(private readonly prisma: PrismaService) {}

  listarResponsables(idAlumno: number) {
    return this.prisma.alumnoResponsable.findMany({
      where: { idAlumno },
      select: {
        idResponsable: true,
        parentesco: true,
        responsable: { select: { nombreCompleto: true, identidad: true } },
      },
      orderBy: { idResponsable: "asc" },
    });
  }

  async corregirResponsable(idAlumno: number, idResponsable: number, identidad: unknown, idUsuario: number, parentesco: unknown) {
    const dni = typeof identidad === "string"
      ? identidad.trim().replace(/^(\d{4})(\d{4})(\d{5})$/, "$1-$2-$3")
      : null;
    if (identidad !== null && (!dni || !/^\d{4}-\d{4}-\d{5}$/.test(dni))) {
      throw new BadRequestException("Indique la identidad del nuevo responsable.");
    }

    const tipo = Object.values(TipoResponsable).find((valor) => valor === parentesco);
    if (dni !== null && !tipo) {
      throw new BadRequestException("Indique el parentesco del nuevo responsable.");
    }

    await this.prisma.conAuditoria(idUsuario, async (tx) => {
      const where = { idAlumno_idResponsable: { idAlumno, idResponsable } };
      const vinculo = await tx.alumnoResponsable.findUnique({ where });
      if (!vinculo) throw new NotFoundException("El vínculo ya no existe.");

      if (dni !== null && tipo) {
        const nuevo = await tx.responsable.findUnique({ where: { identidad: dni } });
        if (!nuevo?.activo) throw new NotFoundException("No se encontró un responsable activo con esa identidad.");
        if (nuevo.idResponsable === idResponsable) {
          throw new ConflictException("Ese responsable ya está asignado.");
        }
        await tx.alumnoResponsable.upsert({
          where: { idAlumno_idResponsable: { idAlumno, idResponsable: nuevo.idResponsable } },
          create: { idAlumno, idResponsable: nuevo.idResponsable, parentesco: tipo },
          update: { parentesco: tipo },
        });
      }

      const { count } = await tx.alumnoResponsable.deleteMany({ where: { idAlumno, idResponsable } });
      if (!count) throw new ConflictException("El vínculo cambió. Vuelva a cargar la ficha.");
    });

    return this.listarResponsables(idAlumno);
  }
}
