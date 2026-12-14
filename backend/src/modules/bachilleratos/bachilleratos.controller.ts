import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { BachilleratosService } from "./bachilleratos.service";

@ApiTags("Bachilleratos")
@Controller("api/bachilleratos")
export class BachilleratosController {
  constructor(private readonly bachilleratos: BachilleratosService) {}

  @Get()
  @ApiOperation({ summary: "Listar los bachilleratos activos" })
  listar() {
    return this.bachilleratos.listar();
  }
}
