import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class ReportesService {
  constructor(private readonly prisma: PrismaService) {}

  async listarEncargados() {
    const estudiantesActivos = { alumno: { activo: true } };
    const encargados = await this.prisma.responsable.findMany({
      where: { activo: true, alumnos: { some: estudiantesActivos } },
      orderBy: [{ nombreCompleto: "asc" }, { idResponsable: "asc" }],
      select: {
        idResponsable: true,
        nombreCompleto: true,
        celular: true,
        telefonoFijo: true,
        departamento: true,
        municipio: true,
        aldeaColonia: true,
        alumnos: {
          where: estudiantesActivos,
          orderBy: [{ alumno: { nombreCompleto: "asc" } }, { idAlumno: "asc" }],
          select: { parentesco: true, alumno: { select: { idAlumno: true, nombreCompleto: true } } },
        },
      },
    });

    return encargados.map((encargado) => ({
      id: encargado.idResponsable,
      nombre: encargado.nombreCompleto,
      telefono: encargado.celular || encargado.telefonoFijo,
      departamento: encargado.departamento,
      municipio: encargado.municipio,
      comunidad: encargado.aldeaColonia,
      estudiantes: encargado.alumnos.map(({ alumno, parentesco }) => ({
        id: alumno.idAlumno,
        nombre: alumno.nombreCompleto,
        parentesco,
      })),
    }));
  }
}
