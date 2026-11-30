import { Module } from "@nestjs/common";
import { BachilleratosController } from "./bachilleratos.controller";
import { BachilleratosService } from "./bachilleratos.service";

@Module({
  controllers: [BachilleratosController],
  providers: [BachilleratosService],
})
export class BachilleratosModule {}
