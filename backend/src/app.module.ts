import { Module } from "@nestjs/common";
import { ReportesModule } from "./modules/reportes/reportes.module";
import { AppController } from "./app.controller";
import { DatabaseModule } from "./database/database.module";
import { HealthModule } from "./health/health.module";
import { AniosLectivosModule } from "./modules/anios-lectivos/anios-lectivos.module";
import { CursosModule } from "./modules/cursos/cursos.module";
import { AutenticacionModule } from "./modules/autenticacion/autenticacion.module";
import { SeccionesModule } from "./modules/secciones/secciones.module";
import { MatriculasModule } from './modules/matriculas/matriculas.module';
import { AlumnosModule } from "./modules/alumnos/alumnos.module";
import { BachilleratosModule } from "./modules/bachilleratos/bachilleratos.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";

@Module({
  imports: [DatabaseModule, HealthModule, AniosLectivosModule, CursosModule, AutenticacionModule, SeccionesModule, MatriculasModule, AlumnosModule, BachilleratosModule, ReportesModule, DashboardModule],
  controllers: [AppController],
})
export class AppModule {}
