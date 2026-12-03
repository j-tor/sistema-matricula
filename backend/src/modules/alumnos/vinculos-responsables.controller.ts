import { Body, Controller, Get, Param, ParseIntPipe, Patch } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UsuarioActual, UsuarioSesion } from "../autenticacion/sesion.guard";
import { VinculosResponsablesService } from "./vinculos-responsables.service";

@ApiTags("Alumnos")
@ApiBearerAuth()
@Controller("api/alumnos/:id/responsables")
export class VinculosResponsablesController {
  constructor(private readonly vinculos: VinculosResponsablesService) {}

  @Get()
  listar(@Param("id", ParseIntPipe) idAlumno: number) {
    return this.vinculos.listarResponsables(idAlumno);
  }

  @Patch(":responsable")
  corregir(
    @Param("id", ParseIntPipe) idAlumno: number,
    @Param("responsable", ParseIntPipe) idResponsable: number,
    @Body("identidad") identidad: unknown,
    @Body("parentesco") parentesco: unknown,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.vinculos.corregirResponsable(idAlumno, idResponsable, identidad, usuario.idUsuario, parentesco);
  }
}
