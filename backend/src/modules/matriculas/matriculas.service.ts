import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { EstadoMatricula, NivelEducativo, Prisma } from "@prisma/client";
import { PrismaService } from "../../database/prisma.service";
import { matriculaListadoSelect } from "../reportes/consultas-seguras";
import { validarEdicionFicha, validarNuevaMatricula } from "./validar-ficha";

@Injectable()
export class MatriculasService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(anioEntrada: unknown, estadoEntrada: unknown) {
    if (
      typeof anioEntrada !== "string" ||
      !/^\d{1,5}$/.test(anioEntrada)
    ) {
      throw new BadRequestException(
        "Debe indicar un año lectivo válido.",
      );
    }

    const anio = Number(anioEntrada);

    if (!Number.isInteger(anio) || anio < 1 || anio > 32767) {
      throw new BadRequestException(
        "El año lectivo no es válido.",
      );
    }

    let estado: EstadoMatricula | undefined =
      EstadoMatricula.VIGENTE;

    if (estadoEntrada === "TODOS") {
      estado = undefined;
    } else if (estadoEntrada !== undefined) {
      if (
        typeof estadoEntrada !== "string" ||
        !Object.values(EstadoMatricula).includes(
          estadoEntrada as EstadoMatricula,
        )
      ) {
        throw new BadRequestException(
          "El estado de matrícula no es válido.",
        );
      }
      estado = estadoEntrada as EstadoMatricula;
    }

    const matriculas = await this.prisma.matricula.findMany({
      where: {
        anio,
        ...(estado ? { estado } : {}),
      },
      orderBy: { idMatricula: "desc" },
      // Consulta segura: nunca trae los datos de salud (#47)
      select: matriculaListadoSelect,
    });

    const [reloj] = await this.prisma.$queryRaw<
      { fechaUtc: Date }[]
    >`
      SELECT "fecha_fuente_utc" AS "fechaUtc"
      FROM "matricula"."reloj_anio_oficial"
      WHERE "id" = 1
    `;

    const partes = reloj
      ? new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Tegucigalpa",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).formatToParts(reloj.fechaUtc)
      : [];

    const parte = (tipo: string) =>
      Number(partes.find((p) => p.type === tipo)?.value);

    const anioHoy = parte("year");
    const mesHoy = parte("month");
    const diaHoy = parte("day");

    return matriculas.map((matricula) => {
      const nacimiento = matricula.alumno.fechaNacimiento;

      const anioNacimiento = nacimiento.getUTCFullYear();
      const mesNacimiento = nacimiento.getUTCMonth() + 1;
      const diaNacimiento = nacimiento.getUTCDate();

      const cumplio =
        mesHoy > mesNacimiento ||
        (mesHoy === mesNacimiento && diaHoy >= diaNacimiento);

      const edad = reloj
        ? anioHoy - anioNacimiento - (cumplio ? 0 : 1)
        : null;

      return {
        idMatricula: matricula.idMatricula,
        idAlumno: matricula.idAlumno,
        idSeccion: matricula.idSeccion,
        nombre: matricula.alumno.nombreCompleto,
        identidad: matricula.alumno.identidad,
        curso: matricula.seccion.curso.codigo,
        seccion: matricula.seccion.numero,
        bachillerato:
          matricula.seccion.bachillerato?.nombre ?? null,
        edad,
        anio: matricula.anio,
        estado: matricula.estado,
      };
    });
  }

  async anular(idMatricula: number, idUsuario: number) {
    if (!Number.isSafeInteger(idMatricula) || idMatricula <= 0) {
      throw new BadRequestException(
        "El identificador de matrícula no es válido.",
      );
    }

    return this.prisma.conAuditoria(idUsuario, async (tx) => {
      const fechaBaja = new Date();

      const { count } = await tx.matricula.updateMany({
        where: {
          idMatricula,
          estado: EstadoMatricula.VIGENTE,
        },
        data: {
          estado: EstadoMatricula.ANULADA,
          motivoBaja: "Matrícula registrada por error",
          bajaPor: idUsuario,
          fechaBaja,
        },
      });

      if (count === 0) {
        const existente = await tx.matricula.findUnique({
          where: { idMatricula },
          select: { estado: true },
        });

        if (!existente) {
          throw new NotFoundException("La matrícula no existe.");
        }

        throw new ConflictException(
          "Solo se puede anular una matrícula vigente.",
        );
      }

      return {
        mensaje: "Matrícula anulada correctamente.",
        idMatricula,
        estado: EstadoMatricula.ANULADA,
        bajaPor: idUsuario,
        fechaBaja,
      };
    });
  }

  async retirar(
    idMatricula: number,
    body: unknown,
    idUsuario: number,
  ) {
    if (!Number.isSafeInteger(idMatricula) || idMatricula <= 0) {
      throw new BadRequestException(
        "El identificador de matrícula no es válido.",
      );
    }

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      throw new BadRequestException(
        "Debe proporcionar el motivo del retiro.",
      );
    }

    const datos = body as Record<string, unknown>;

    if (Object.keys(datos).some((campo) => campo !== "motivo")) {
      throw new BadRequestException(
        "Solo se permite enviar el motivo del retiro.",
      );
    }

    const motivo =
      typeof datos.motivo === "string"
        ? datos.motivo.trim()
        : "";

    if (motivo.length < 3 || motivo.length > 200) {
      throw new BadRequestException(
        "El motivo debe tener entre 3 y 200 caracteres.",
      );
    }

    return this.prisma.conAuditoria(
      idUsuario,
      async (tx) => {
        const fechaBaja = new Date();

        const { count } = await tx.matricula.updateMany({
          where: {
            idMatricula,
            estado: EstadoMatricula.VIGENTE,
          },
          data: {
            estado: EstadoMatricula.RETIRADA,
            motivoBaja: motivo,
            bajaPor: idUsuario,
            fechaBaja,
          },
        });

        if (count === 0) {
          const existente = await tx.matricula.findUnique({
            where: { idMatricula },
            select: { estado: true },
          });

          if (!existente) {
            throw new NotFoundException(
              "La matrícula no existe.",
            );
          }

          throw new ConflictException(
            "Solo se puede retirar una matrícula vigente.",
          );
        }

        return {
          mensaje: "Estudiante retirado correctamente.",
          idMatricula,
          estado: EstadoMatricula.RETIRADA,
          motivoBaja: motivo,
          bajaPor: idUsuario,
          fechaBaja,
        };
      },
    );
  }

  async cambiarSeccion(
    idMatricula: number,
    body: unknown,
    idUsuario: number,
  ) {
    if (!Number.isSafeInteger(idMatricula) || idMatricula <= 0) {
      throw new BadRequestException(
        "El identificador de matrícula no es válido.",
      );
    }

    if (
      body === null ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      throw new BadRequestException(
        "Debe proporcionar la sección de destino.",
      );
    }

    const datos = body as Record<string, unknown>;

    if (
      Object.keys(datos).length !== 1 ||
      !Object.prototype.hasOwnProperty.call(
        datos,
        "idSeccionDestino",
      )
    ) {
      throw new BadRequestException(
        "Solo debe enviar idSeccionDestino.",
      );
    }

    const idSeccionDestino = datos.idSeccionDestino;

    if (
      typeof idSeccionDestino !== "number" ||
      !Number.isInteger(idSeccionDestino) ||
      idSeccionDestino <= 0 ||
      idSeccionDestino > 2147483647
    ) {
      throw new BadRequestException(
        "Debe seleccionar una sección de destino válida.",
      );
    }

    return this.prisma.conAuditoria(idUsuario, async (tx) => {
      const matricula = await tx.matricula.findUnique({
        where: { idMatricula },
        select: {
          idMatricula: true,
          idSeccion: true,
          anio: true,
          estado: true,
          seccion: {
            select: {
              idCurso: true,
              idBachillerato: true,
            },
          },
        },
      });

      if (!matricula) {
        throw new NotFoundException(
          "La matrícula no existe.",
        );
      }

      if (matricula.estado !== EstadoMatricula.VIGENTE) {
        throw new ConflictException(
          "Solo se puede cambiar de sección una matrícula vigente.",
        );
      }

      if (matricula.idSeccion === idSeccionDestino) {
        throw new BadRequestException(
          "Debe seleccionar una sección diferente de la actual.",
        );
      }

      await tx.$queryRaw`
        SELECT id_seccion
        FROM matricula.seccion
        WHERE id_seccion = ${idSeccionDestino}
        FOR UPDATE
      `;

      const destino = await tx.seccion.findUnique({
        where: {
          idSeccion: idSeccionDestino,
        },
        include: {
          curso: true,
          bachillerato: true,
        },
      });

      if (!destino) {
        throw new NotFoundException(
          "La sección de destino no existe.",
        );
      }

      if (destino.anio !== matricula.anio) {
        throw new BadRequestException(
          "El cambio debe realizarse dentro del mismo año lectivo.",
        );
      }

      if (destino.idCurso !== matricula.seccion.idCurso) {
        throw new BadRequestException(
          "La nueva sección debe pertenecer al mismo curso.",
        );
      }

      if (
        destino.idBachillerato !==
        matricula.seccion.idBachillerato
      ) {
        throw new BadRequestException(
          "La nueva sección debe pertenecer al mismo bachillerato.",
        );
      }

      if (
        !destino.activo ||
        !destino.curso.activo ||
        (destino.bachillerato &&
          !destino.bachillerato.activo)
      ) {
        throw new ConflictException(
          "La sección de destino no está disponible.",
        );
      }

      const resultado = await tx.matricula.updateMany({
        where: {
          idMatricula,
          estado: EstadoMatricula.VIGENTE,
          idSeccion: matricula.idSeccion,
        },
        data: {
          idSeccion: idSeccionDestino,
        },
      });

      if (resultado.count !== 1) {
        throw new ConflictException(
          "La matrícula fue modificada. Actualice el listado e intente nuevamente.",
        );
      }

      return {
        mensaje: "Sección cambiada correctamente.",
        idMatricula,
        idSeccion: destino.idSeccion,
        seccion: destino.numero,
        anio: matricula.anio,
        estado: EstadoMatricula.VIGENTE,
      };
    });
  }

  async ficha(idMatricula: number) {
    const ficha = await this.prisma.matricula.findUnique({
      where: { idMatricula },
      select: {
        idMatricula: true,
        estado : true,
        anio: true,
        fechaMatricula: true,
        jornada: true,
        seccion: {
          select: {
            numero: true,
            curso: { select: { codigo: true, nivel: true } },
            bachillerato: { select: { nombre: true } },
          },
        },
        alumno: {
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
              orderBy: { idResponsable: "asc" },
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
          },
        },
        salud: {
          select: {
            padeceEnfermedad: true,
            enfermedadDetalle: true,
            tomaMedicamento: true,
            medicamentoDetalle: true,
            tieneProblemaFisico: true,
            problemaFisicoDetalle: true,
          },
        },
      },
    });
    if (!ficha?.alumno.activo)
      throw new NotFoundException(
        "No se encontró una ficha activa para esta matrícula.",
      );
    return ficha;
  }

  async actualizarFicha(idMatricula: number, body: unknown, idUsuario: number) {
    const datos = validarEdicionFicha(idMatricula, body);

    try {
      return await this.prisma.conAuditoria(idUsuario, async (tx) => {
        const matricula = await tx.matricula.findUnique({
          where: { idMatricula },
          select: {
            idAlumno: true,
            estado: true,
            alumno: {
              select: { activo: true },
            },
          },
        });

        if (!matricula) {
          throw new NotFoundException("La matrícula no existe.");
        }

        if (!matricula.alumno.activo) {
          throw new ConflictException(
            "La ficha está archivada. Restáurela antes de editarla.",
          );
        }

        if (matricula.estado !== EstadoMatricula.VIGENTE) {
          throw new ConflictException(
            "Solo se pueden editar matrículas vigentes.",
          );
        }

        const { idAlumno } = matricula;

        if (datos.idResponsable !== undefined && datos.responsable) {
          const idResponsable = datos.idResponsable;
          // El bloqueo del responsable también serializa nuevas asociaciones por su clave foránea.
          const [vinculo] = await tx.$queryRaw<{ id_responsable: number }[]>`
            SELECT r.id_responsable
            FROM matricula.responsable AS r
            JOIN matricula.alumno_responsable AS ar USING (id_responsable)
            WHERE r.id_responsable = ${idResponsable} AND ar.id_alumno = ${idAlumno}
            FOR UPDATE OF r, ar
          `;
          if (!vinculo) {
            throw new NotFoundException(
              "El responsable no está asociado a este alumno.",
            );
          }
          const responsable = await tx.responsable.findUniqueOrThrow({
            where: { idResponsable },
          });
          if (!responsable.activo) {
            throw new ConflictException(
              "El responsable está desactivado.",
            );
          }
          const hayCambios = Object.entries(datos.responsable).some(
            ([campo, valor]) => {
              const anterior = responsable[campo as keyof typeof responsable];
              return valor instanceof Date
                ? !(anterior instanceof Date) ||
                    anterior.getTime() !== valor.getTime()
                : anterior !== valor;
            },
          );

          if (hayCambios) {
            const otrosAlumnos = await tx.alumnoResponsable.count({
              where: { idResponsable, idAlumno: { not: idAlumno } },
            });
            if (otrosAlumnos > 0 && !datos.confirmarResponsableCompartido) {
              const relaciones = await tx.alumnoResponsable.findMany({
                where: {
                  idResponsable,
                  idAlumno: { not: idAlumno },
                },
                select: {
                  alumno: {
                    select: {
                      idAlumno: true,
                      nombreCompleto: true,
                    },
                  },
                },
                orderBy: {
                  idAlumno: "asc",
                },
              });

              throw new ConflictException({
                statusCode: 409,
                codigo: "RESPONSABLE_COMPARTIDO",
                message:
                  "El responsable está vinculado a otros alumnos. Confirme el cambio antes de guardar.",
                otrosAlumnos,
                alumnosAfectados: relaciones.map(({ alumno }) => alumno),
              });
            }
            await tx.responsable.update({
              where: { idResponsable },
              data: datos.responsable,
            });
          }
        }

        if (datos.alumno && Object.keys(datos.alumno).length > 0) {
          await tx.alumno.update({ where: { idAlumno }, data: datos.alumno });
        }
        return {
          mensaje: "Ficha actualizada correctamente.",
          idMatricula,
          idAlumno,
        };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ConflictException(
            "Ya existe un registro con esa identidad.",
          );
        }
        if (error.code === "P2034") {
          throw new ConflictException(
            "Se produjo un conflicto de concurrencia. Intente nuevamente.",
          );
        }
      }
      throw error;
    }
  }

  async crear(body: unknown, idUsuario: number) {
    const datos = validarNuevaMatricula(body);

    try {
      return await this.prisma.conAuditoria(idUsuario, async (tx) => {
        const anio = await tx.anioLectivo.findUnique({
          where: { anio: datos.anio },
        });

        if (!anio || !anio.activo) {
          throw new BadRequestException(
            "El año lectivo no existe o está desactivado.",
          );
        }

        const [relojOficial] = await tx.$queryRaw<{ anio: number }[]>`
          SELECT "anio"::int AS anio
          FROM "matricula"."reloj_anio_oficial"
          WHERE "id" = 1
        `;

        if (!relojOficial || !Number.isInteger(relojOficial.anio)) {
          throw new ServiceUnavailableException(
            "No hay un año oficial verificado. Inténtelo nuevamente.",
          );
        }

        if (datos.anio > relojOficial.anio) {
          throw new BadRequestException(
            "No se permiten matrículas en años futuros.",
          );
        }

        const seccion = await tx.seccion.findUnique({
          where: {
            idSeccion: datos.matricula.idSeccion,
          },
          include: {
            curso: true,
            bachillerato: true,
          },
        });

        if (!seccion) {
          throw new NotFoundException("La sección seleccionada no existe.");
        }

        if (!seccion.activo || !seccion.curso.activo) {
          throw new BadRequestException(
            "El curso o la sección están desactivados.",
          );
        }

        if (
          seccion.anio !== datos.anio ||
          seccion.idCurso !== datos.matricula.idCurso
        ) {
          throw new BadRequestException(
            "La sección no corresponde al año lectivo y curso seleccionados.",
          );
        }

        const esMedia = seccion.curso.nivel === NivelEducativo.MEDIA;

        if (esMedia) {
          if (!datos.matricula.idBachillerato) {
            throw new BadRequestException(
              "El bachillerato es obligatorio para educación media.",
            );
          }

          if (
            seccion.idBachillerato !== datos.matricula.idBachillerato ||
            !seccion.bachillerato?.activo
          ) {
            throw new BadRequestException(
              "El bachillerato no corresponde a la sección seleccionada o está desactivado.",
            );
          }
        } else if (datos.matricula.idBachillerato !== null) {
          throw new BadRequestException(
            "El bachillerato solo aplica a educación media.",
          );
        }

        const area = esMedia ? "Educación media" : "Ciclo básico";
        const alumnoExistente = await tx.alumno.findUnique({
          where: datos.alumno
            ? { identidad: datos.alumno.identidad }
            : { idAlumno: datos.idAlumno },
        });

        if (alumnoExistente?.activo === false) {
          throw new ConflictException(
            "La ficha está archivada. Restáurela antes de matricular al estudiante.",
          );
        }

        if (alumnoExistente) {
          const duplicada = await tx.matricula.findFirst({
            where: {
              idAlumno: alumnoExistente.idAlumno,
              anio: datos.anio,
              estado: EstadoMatricula.VIGENTE,
            },
          });

          if (duplicada) {
            throw new ConflictException(
              "El alumno ya tiene una matrícula vigente en este año lectivo.",
            );
          }
        }

        let alumno = alumnoExistente;
        if (!alumno) {
          if (!datos.alumno)
            throw new NotFoundException("El alumno seleccionado no existe.");
          alumno = await tx.alumno.create({ data: datos.alumno });
        }

        const {
          parentesco,
          datos: datosResponsable,
          idResponsable,
        } = datos.responsable;
        let responsable = await tx.responsable.findUnique({
          where: datosResponsable
            ? { identidad: datosResponsable.identidad }
            : { idResponsable },
          select: { idResponsable: true, activo: true },
        });
        if (!responsable) {
          if (!datosResponsable)
            throw new NotFoundException(
              "El responsable seleccionado no existe.",
            );
          // Dos fichas simultáneas pueden compartir la identidad sin sobrescribir los datos de la primera.
          await tx.responsable.createMany({
            data: datosResponsable,
            skipDuplicates: true,
          });
          responsable = await tx.responsable.findUniqueOrThrow({
            where: { identidad: datosResponsable.identidad },
            select: { idResponsable: true, activo: true },
          });
        }

        if (responsable.activo === false) {
          throw new ConflictException(
            "El responsable registrado está inactivo.",
          );
        }

        await tx.alumnoResponsable.upsert({
          where: {
            idAlumno_idResponsable: {
              idAlumno: alumno.idAlumno,
              idResponsable: responsable.idResponsable,
            },
          },
          update: {
            parentesco,
          },
          create: {
            idAlumno: alumno.idAlumno,
            idResponsable: responsable.idResponsable,
            parentesco,
          },
        });

        const matricula = await tx.matricula.create({
          data: {
            idAlumno: alumno.idAlumno,
            idSeccion: seccion.idSeccion,
            anio: datos.anio,
            area,
            jornada: datos.matricula.jornada,
            materiaRetrasada: datos.matricula.materiaRetrasada,
            estado: EstadoMatricula.VIGENTE,
            registradoPor: idUsuario,
          },
        });

        await tx.saludMatricula.create({
          data: {
            idMatricula: matricula.idMatricula,
            ...datos.salud,
          },
        });

        return {
          mensaje: "Matrícula registrada correctamente.",
          idMatricula: matricula.idMatricula,
          idAlumno: alumno.idAlumno,
          idResponsable: responsable.idResponsable,
          anio: matricula.anio,
          area: matricula.area,
          estado: matricula.estado,
        };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ConflictException(
            "Ya existe un registro con esa identidad o una matrícula vigente para este alumno y año lectivo.",
          );
        }

        if (error.code === "P2003") {
          throw new ConflictException(
            "Uno de los registros relacionados ya no está disponible.",
          );
        }

        if (error.code === "P2034") {
          throw new ConflictException(
            "Se produjo un conflicto de concurrencia. Intente nuevamente.",
          );
        }
      }
      throw error;
    }
  }
}
