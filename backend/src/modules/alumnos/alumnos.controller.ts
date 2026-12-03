import { Body, Controller, Get, Param, ParseIntPipe, Patch, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { UsuarioActual, UsuarioSesion } from "../autenticacion/sesion.guard";
import { AlumnosService } from "./alumnos.service";

@ApiTags("Alumnos")
@ApiBearerAuth()
@Controller("api/alumnos")
export class AlumnosController {
  constructor(private readonly alumnos: AlumnosService) {}

  @Get(":id/responsables")
  listarResponsables(@Param("id", ParseIntPipe) idAlumno: number) {
    return this.alumnos.listarResponsables(idAlumno);
  }

  @Patch(":id/responsables/:responsable")
  corregirResponsable(
    @Param("id", ParseIntPipe) idAlumno: number,
    @Param("responsable", ParseIntPipe) idResponsable: number,
    @Body("identidad") identidad: unknown,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.alumnos.corregirResponsable(idAlumno, idResponsable, identidad, usuario.idUsuario);
  }

  @Get("buscar")
  @ApiOperation({ summary: "Buscar alumnos registrados por nombre, apellido o identidad" })
  @ApiQuery({ name: "q", schema: { type: "string", minLength: 2, maxLength: 100 } })
  buscar(@Query("q") consulta: unknown) {
    return this.alumnos.buscar(consulta);
  }
}
