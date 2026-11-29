import { Controller, Get, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { AlumnosService } from "./alumnos.service";

@ApiTags("Alumnos")
@ApiBearerAuth()
@Controller("api/alumnos")
export class AlumnosController {
  constructor(private readonly alumnos: AlumnosService) {}

  @Get("buscar")
  @ApiOperation({ summary: "Buscar alumnos registrados por nombre, apellido o identidad" })
  @ApiQuery({ name: "q", schema: { type: "string", minLength: 2, maxLength: 100 } })
  buscar(@Query("q") consulta: unknown) {
    return this.alumnos.buscar(consulta);
  }
}
