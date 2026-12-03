import { Module } from "@nestjs/common";
import { AlumnosController } from "./alumnos.controller";
import { AlumnosService } from "./alumnos.service";
import { VinculosResponsablesController } from "./vinculos-responsables.controller";
import { VinculosResponsablesService } from "./vinculos-responsables.service";

@Module({ controllers: [AlumnosController, VinculosResponsablesController], providers: [AlumnosService, VinculosResponsablesService] })
export class AlumnosModule {}
