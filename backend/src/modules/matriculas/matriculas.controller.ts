import { Body, Controller, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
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

  @Post()
  @ApiOperation({
    summary: "Registrar una matrícula nueva completa",
    description:
      "Guarda alumno, responsable, contacto de emergencia, salud y matrícula en una sola transacción.",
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
        "alumno",
        "responsable",
        "emergencia",
        "salud",
        "matricula",
      ],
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
