import { Controller, Get, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { AnioLectivoPipe } from "../anios-lectivos/anio-lectivo.pipe";
import { UsuarioActual, UsuarioSesion } from "../autenticacion/sesion.guard";
import { DashboardService } from "./dashboard.service";

@ApiTags("Inicio")
@ApiBearerAuth()
@Controller("api/dashboard")
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  @ApiOperation({ summary: "Totales de matrícula de un año lectivo" })
  @ApiQuery({ name: "anio", type: Number, example: 2026 })
  resumen(@Query("anio", AnioLectivoPipe) anio: number, @UsuarioActual() usuario: UsuarioSesion) {
    return this.dashboard.resumen(anio, usuario.idUsuario);
  }
}
