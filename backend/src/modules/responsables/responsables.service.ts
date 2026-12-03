import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class ResponsablesService {
  constructor(private readonly prisma: PrismaService) {}

  async buscar(consulta: unknown) {
    const valor = typeof consulta === "string" ? consulta.trim() : "";
    const identidad = valor.replace(/^(\d{4})(\d{4})(\d{5})$/, "$1-$2-$3");
    if (!/^\d{4}-\d{4}-\d{5}$/.test(identidad)) {
      throw new BadRequestException("Indique una identidad válida de 13 dígitos.");
    }

    const responsable = await this.prisma.responsable.findUnique({
      where: { identidad, activo: true },
      select: { idResponsable: true, nombreCompleto: true, identidad: true, celular: true },
    });
    if (!responsable) throw new NotFoundException("No existe un responsable con esa identidad.");
    return responsable;
  }
}
