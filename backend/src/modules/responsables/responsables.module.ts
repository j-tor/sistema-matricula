import { Module } from "@nestjs/common";
import { ResponsablesController } from "./responsables.controller";
import { ResponsablesService } from "./responsables.service";

@Module({ controllers: [ResponsablesController], providers: [ResponsablesService] })
export class ResponsablesModule {}
