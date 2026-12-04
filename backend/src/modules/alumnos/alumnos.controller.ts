import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { UsuarioActual, UsuarioSesion } from "../autenticacion/sesion.guard";
import { AlumnosService } from "./alumnos.service";

@ApiTags("Alumnos")
@ApiBearerAuth()
@Controller("api/alumnos")
export class AlumnosController {
  constructor(private readonly alumnos: AlumnosService) {}

  @Get("buscar")
  @ApiOperation({ summary: "Buscar alumnos registrados por nombre, apellido o identidad" })
  @ApiQuery({ name: "q", schema: { type: "string", minLength: 2, maxLength: 100 } })
  buscar(@Query("q") consulta: unknown, @Query("estado") estado: unknown) {
    return this.alumnos.buscar(consulta, estado);
  }

  @Get(":id/historial")
  @ApiOperation({
    summary: "Consultar el historial y los datos guardados de un estudiante",
  })
  historial(@Param("id", ParseIntPipe) idAlumno: number) {
    return this.alumnos.historial(idAlumno);
  }

  @Patch(":id/archivo")
  cambiarArchivo(
    @Param("id", ParseIntPipe) id: number,
    @Body("archivado") archivado: unknown,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.alumnos.cambiarArchivo(id, archivado, usuario.idUsuario);
  }

  @Delete(":id")
  borrar(@Param("id", ParseIntPipe) id: number, @UsuarioActual() usuario: UsuarioSesion) {
    return this.alumnos.borrar(id, usuario.idUsuario);
  }
}
