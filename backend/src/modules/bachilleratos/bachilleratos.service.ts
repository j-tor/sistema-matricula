import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class BachilleratosService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.bachillerato.findMany({
      where: { activo: true },
      orderBy: { idBachillerato: "asc" },
    });
  }
}
