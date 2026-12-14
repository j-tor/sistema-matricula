import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EstadoMatricula, NivelEducativo, Prisma } from "@prisma/client";
import { PrismaService } from "../../database/prisma.service";
import { esViolacionDeReferencia } from "../../database/violacion-referencia";
import { obtenerAnioActual, validarAnioLectivo } from "../anios-lectivos/anio-lectivo.regla";

@Injectable()
export class SeccionesService {
  constructor(private readonly prisma: PrismaService) {}

  async listar() {
    const secciones = await this.prisma.seccion.findMany({
      orderBy: [{ anio: "desc" }, { idCurso: "asc" }, { numero: "asc" }, { idSeccion: "asc" }],
      include: { _count: { select: { matriculas: { where: { estado: EstadoMatricula.VIGENTE } } } } },
    });
    return secciones.map(({ _count, ...seccion }) => ({
      ...seccion,
      totalEstudiantes: _count.matriculas,
    }));
  }

  async crear(body: unknown, idUsuario: number) {
    const datos = this.validarDatos(body);
    validarAnioLectivo(datos.anio, await obtenerAnioActual(this.prisma));

    try {
      return await this.prisma.conAuditoria(idUsuario, async (tx) => {
        const curso = await tx.curso.findUnique({
          where: { idCurso: datos.idCurso },
          select: { nivel: true },
        });
        if (!curso) throw new NotFoundException("El curso no existe");

        const anio = await tx.anioLectivo.findUnique({ where: { anio: datos.anio } });
        if (!anio) throw new NotFoundException("El año lectivo no existe");

        if (datos.idBachillerato !== null) {
          if (curso.nivel !== NivelEducativo.MEDIA) {
            throw new BadRequestException("El bachillerato solo aplica a cursos de nivel MEDIA");
          }
          const bachillerato = await tx.bachillerato.findUnique({
            where: { idBachillerato: datos.idBachillerato },
          });
          if (!bachillerato) throw new NotFoundException("El bachillerato no existe");
        }

        return tx.seccion.create({ data: datos });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ConflictException("Ya existe una sección para este curso, año, número y bachillerato");
        }
        if (error.code === "P2003") {
          throw new ConflictException("El curso o bachillerato dejó de estar disponible");
        }
      }
      throw error;
    }
  }

  /** Edita el número o el bachillerato de una sección, o cambia su estado (activa o desactivada). */
  async actualizar(idSeccion: number, body: unknown, idUsuario: number) {
    this.enteroPositivo(idSeccion, "id", 2147483647);
    const cambios = this.validarCambios(body);

    try {
      return await this.prisma.conAuditoria(idUsuario, async (tx) => {
        // Bloquea la fila para que no entre una matrícula mientras se revisan las reglas
        await tx.$queryRaw`SELECT id_seccion FROM matricula.seccion WHERE id_seccion = ${idSeccion} FOR UPDATE`;
        const seccion = await tx.seccion.findUnique({
          where: { idSeccion },
          include: { curso: true, _count: { select: { matriculas: true } } },
        });
        if (!seccion) throw new NotFoundException("La sección no existe");

        const { idBachillerato } = cambios;
        if (idBachillerato !== undefined && idBachillerato !== seccion.idBachillerato) {
          if (seccion._count.matriculas > 0) {
            throw new ConflictException(
              "No se puede cambiar el bachillerato de una sección que ya tiene matrículas",
            );
          }
          if (seccion.curso.nivel !== NivelEducativo.MEDIA) {
            throw new BadRequestException("El bachillerato solo aplica a cursos de nivel MEDIA");
          }
          if (idBachillerato === null) {
            throw new BadRequestException("El bachillerato es obligatorio en cursos de nivel MEDIA");
          }
          const bachillerato = await tx.bachillerato.findUnique({ where: { idBachillerato } });
          if (!bachillerato) throw new NotFoundException("El bachillerato no existe");
        }

        if (cambios.activo === true && !seccion.curso.activo) {
          throw new ConflictException("Active primero el curso para reactivar sus secciones");
        }

        return tx.seccion.update({ where: { idSeccion }, data: cambios });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("Ya existe una sección para este curso, año, número y bachillerato");
      }
      throw error;
    }
  }

  async eliminar(idSeccion: number, idUsuario: number) {
    this.enteroPositivo(idSeccion, "id", 2147483647);

    try {
      try {
        await this.prisma.conAuditoria(idUsuario, (tx) => tx.seccion.delete({ where: { idSeccion } }));
        return { accion: "eliminada" };
      } catch (error) {
        // La clave foránea protege también las matrículas creadas concurrentemente.
        if (!esViolacionDeReferencia(error)) {
          throw error;
        }
        const seccion = await this.prisma.conAuditoria(idUsuario, (tx) =>
          tx.seccion.update({ where: { idSeccion }, data: { activo: false } }),
        );
        return { accion: "desactivada", seccion };
      }
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        throw new NotFoundException("La sección no existe");
      }
      throw error;
    }
  }

  private validarDatos(body: unknown) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestException("Debe enviar un objeto con los datos de la sección");
    }
    const datos = body as Record<string, unknown>;
    const campos = ["idCurso", "anio", "numero", "idBachillerato"];
    for (const campo of Object.keys(datos)) {
      if (!campos.includes(campo)) throw new BadRequestException(`Campo no permitido: ${campo}`);
    }

    return {
      idCurso: this.enteroPositivo(datos.idCurso, "idCurso", 2147483647),
      anio: this.enteroPositivo(datos.anio, "anio", 32767),
      numero: this.enteroPositivo(datos.numero, "numero", 32767),
      idBachillerato: datos.idBachillerato == null
        ? null
        : this.enteroPositivo(datos.idBachillerato, "idBachillerato", 2147483647),
    };
  }

  private validarCambios(body: unknown) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new BadRequestException("Debe enviar un objeto con los datos de la sección");
    }
    const datos = body as Record<string, unknown>;
    const permitidos = ["numero", "idBachillerato", "activo"];
    for (const campo of Object.keys(datos)) {
      if (!permitidos.includes(campo)) throw new BadRequestException(`Campo no permitido: ${campo}`);
    }

    const cambios: { numero?: number; idBachillerato?: number | null; activo?: boolean } = {};
    if (datos.numero !== undefined) cambios.numero = this.enteroPositivo(datos.numero, "numero", 32767);
    if (datos.idBachillerato !== undefined) {
      cambios.idBachillerato = datos.idBachillerato === null
        ? null
        : this.enteroPositivo(datos.idBachillerato, "idBachillerato", 2147483647);
    }
    if (datos.activo !== undefined) {
      if (typeof datos.activo !== "boolean") {
        throw new BadRequestException("El estado activo debe ser verdadero o falso");
      }
      cambios.activo = datos.activo;
    }
    if (Object.keys(cambios).length === 0) {
      throw new BadRequestException("Debe proporcionar al menos un campo para actualizar");
    }
    return cambios;
  }

  private enteroPositivo(valor: unknown, campo: string, maximo: number): number {
    if (typeof valor !== "number" || !Number.isInteger(valor) || valor < 1 || valor > maximo) {
      throw new BadRequestException(`${campo} debe ser un entero entre 1 y ${maximo}`);
    }
    return valor;
  }
}
