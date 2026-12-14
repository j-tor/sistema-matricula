import { Controller, Get } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ReportesService } from "./reportes.service";

@ApiTags("Reportes")
@ApiBearerAuth()
@Controller("api/reportes")
export class ReportesController {
  constructor(private readonly reportes: ReportesService) {}

  @Get("encargados")
  listarEncargados() {
    return this.reportes.listarEncargados();
  }
}
