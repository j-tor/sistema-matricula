import { Module } from "@nestjs/common";
import { ResponsablesModule } from '../responsables/responsables.module';
import { MatriculasController } from "./matriculas.controller";
import { MatriculasService } from "./matriculas.service";

@Module({
  imports: [ResponsablesModule],
  controllers: [MatriculasController],
  providers: [MatriculasService],
})
export class MatriculasModule {}
