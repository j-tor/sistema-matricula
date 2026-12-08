import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { UsuarioActual, UsuarioSesion } from "../autenticacion/sesion.guard";
import { MatriculasService } from "./matriculas.service";

@ApiTags("Matrículas")
@ApiBearerAuth()
@Controller("api/matriculas")
export class MatriculasController {
  constructor(private readonly matriculasService: MatriculasService) {}

  @Get()
  @ApiOperation({
    summary: "Listar matrículas reales por año y estado",
  })
  listar(
    @Query("anio") anio: unknown,
    @Query("estado") estado: unknown,
  ) {
    return this.matriculasService.listar(anio, estado);
  }

  @Patch(":id/anular")
  @ApiOperation({
    summary: "Anular una matrícula registrada por error",
  })
  @ApiOkResponse({
    description: "Matrícula anulada correctamente.",
  })
  @ApiNotFoundResponse({
    description: "La matrícula no existe.",
  })
  @ApiConflictResponse({
    description: "La matrícula ya no está vigente.",
  })
  anular(
    @Param("id", ParseIntPipe) idMatricula: number,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.matriculasService.anular(
      idMatricula,
      usuario.idUsuario,
    );
  }

  @Patch(":id/retirar")
  @ApiOperation({
    summary: "Retirar a un estudiante de su sección",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: ["motivo"],
      properties: {
        motivo: {
          type: "string",
          minLength: 3,
          maxLength: 200,
          example: "Traslado a otro centro educativo",
        },
      },
    },
  })
  @ApiOkResponse({
    description: "Estudiante retirado correctamente.",
  })
  @ApiBadRequestResponse({
    description: "El motivo del retiro no es válido.",
  })
  @ApiNotFoundResponse({
    description: "La matrícula no existe.",
  })
  @ApiConflictResponse({
    description: "La matrícula ya no está vigente.",
  })
  retirar(
    @Param("id", ParseIntPipe) idMatricula: number,
    @Body() body: unknown,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.matriculasService.retirar(
      idMatricula,
      body,
      usuario.idUsuario,
    );
  }

  @Patch(":id/cambiar-seccion")
  @ApiOperation({
    summary: "Cambiar a un estudiante de sección dentro del mismo año lectivo",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: ["idSeccionDestino"],
      additionalProperties: false,
      properties: {
        idSeccionDestino: {
          type: "integer",
          minimum: 1,
          example: 2,
        },
      },
    },
  })
  @ApiOkResponse({
    description: "Sección cambiada correctamente.",
  })
  @ApiBadRequestResponse({
    description: "La sección de destino no es válida.",
  })
  @ApiNotFoundResponse({
    description: "La matrícula o la sección no existe.",
  })
  @ApiConflictResponse({
    description: "La matrícula no está vigente o la sección no está disponible.",
  })
  cambiarSeccion(
    @Param("id", ParseIntPipe) idMatricula: number,
    @Body() body: unknown,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.matriculasService.cambiarSeccion(
      idMatricula,
      body,
      usuario.idUsuario,
    );
  }

  @Get(":id/ficha")
  @ApiOperation({ summary: "Consultar una ficha individual de matrícula para impresión y edición" })
  ficha(@Param("id", ParseIntPipe) idMatricula: number) {
    return this.matriculasService.ficha(idMatricula);
  }

  @Patch(":id/ficha")
  @ApiOperation({ summary: "Corregir los datos del alumno y su responsable en la misma operación" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        alumno: { type: "object", example: { telefono: "9999-8888" } },
        idResponsable: { type: "integer", description: "Requerido al corregir el responsable." },
        responsable: { type: "object", example: { celular: "9888-7777" } },
        confirmarResponsableCompartido: { type: "boolean", default: false },
      },
    },
  })
  @ApiOkResponse({ description: "Ficha actualizada correctamente." })
  @ApiBadRequestResponse({ description: "La ficha contiene datos inválidos." })
  @ApiNotFoundResponse({ description: "La matrícula o el vínculo con el responsable no existe." })
  @ApiConflictResponse({ description: "Identidad duplicada o edición de un responsable compartido pendiente de confirmación." })
  @ApiUnauthorizedResponse({ description: "Sesión inválida o expirada." })
  actualizarFicha(
    @Param("id", ParseIntPipe) idMatricula: number,
    @Body() body: unknown,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.matriculasService.actualizarFicha(idMatricula, body, usuario.idUsuario);
  }

  @Post()
  @ApiOperation({
    summary: "Registrar una matrícula nueva completa",
    description:
      "Envía alumno y emergencia para un registro nuevo, o idAlumno para reutilizar un alumno sin cambiar sus datos guardados.",
  })
  @ApiCreatedResponse({
    description: "Matrícula registrada correctamente.",
  })
  @ApiBadRequestResponse({
    description: "La ficha contiene datos inválidos.",
  })
  @ApiConflictResponse({
    description: "El alumno ya tiene una matrícula vigente en ese año.",
  })
  @ApiUnauthorizedResponse({
    description: "Sesión inválida o expirada.",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: [
        "anioLectivo",
        "responsable",
        "salud",
        "matricula",
      ],
      properties: {
        anioLectivo: { type: "integer" },
        idAlumno: { type: "integer", minimum: 1, description: "ID devuelto por GET /api/alumnos/buscar." },
        alumno: { type: "object" },
        emergencia: { type: "object" },
        responsable: {
          type: "object",
          description: "Envíe los datos completos del responsable nuevo, o únicamente idResponsable y parentesco para vincular uno registrado.",
          example: { idResponsable: 4, parentesco: "PADRE" },
        },
        salud: { type: "object" },
        matricula: { type: "object" },
      },
      oneOf: [{ required: ["idAlumno"] }, { required: ["alumno", "emergencia"] }],
      example: {
        anioLectivo: 2026,
        alumno: {
          nombreCompleto: "Alumno de Prueba",
          identidad: "0801-2010-00123",
          fechaNacimiento: "2010-05-15",
          telefono: "9999-8888",
          direccion: "Colonia de prueba",
        },
        responsable: {
          nombreCompleto: "Responsable de Prueba",
          identidad: "0801-1985-00456",
          parentesco: "MADRE",
          telefonoFijo: null,
          celular: "9888-7777",
          correo: "responsable@ejemplo.com",
          fechaNacimiento: null,
          ocupacion: "Comerciante",
          direccion: "Colonia de prueba",
          departamento: "Cortés",
          municipio: "San Pedro Sula",
          aldeaColonia: "Colonia de prueba",
        },
        emergencia: {
          emergenciaNombre: "Contacto de Emergencia",
          emergenciaTelefono: "9777-6666",
          emergenciaDireccion: "Colonia de prueba",
        },
        salud: {
          padeceEnfermedad: false,
          enfermedadDetalle: null,
          tomaMedicamento: false,
          medicamentoDetalle: null,
          tieneProblemaFisico: false,
          problemaFisicoDetalle: null,
        },
        matricula: {
          idCurso: 1,
          idSeccion: 1,
          idBachillerato: null,
          jornada: "Matutina",
          materiaRetrasada: null,
        },
      },
    },
  })
  crear(@Body() body: unknown, @UsuarioActual() usuario: UsuarioSesion) {
    return this.matriculasService.crear(body, usuario.idUsuario);
  }
}
