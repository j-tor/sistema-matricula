import { Controller, Get, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiNotFoundResponse, ApiOperation, ApiQuery, ApiTags } from "@nestjs/swagger";
import { ResponsablesService } from "./responsables.service";

@ApiTags("Responsables")
@ApiBearerAuth()
@Controller("api/responsables")
export class ResponsablesController {
  constructor(private readonly responsables: ResponsablesService) {}

  @Get("buscar")
  @ApiOperation({ summary: "Buscar un responsable registrado por identidad exacta" })
  @ApiQuery({ name: "identidad", type: String, example: "0801-1985-00456" })
  @ApiNotFoundResponse({ description: "No existe un responsable con esa identidad." })
  buscar(@Query("identidad") identidad: unknown) {
    return this.responsables.buscar(identidad);
  }
}
