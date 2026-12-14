import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AutenticacionController } from './autenticacion.controller';
import { AutenticacionService } from './autenticacion.service';
import { LimiteLoginService } from './limite-login.service';
import { SesionGuard } from './sesion.guard';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';

@Module({
  controllers: [AutenticacionController, UsuariosController],
  providers: [AutenticacionService, LimiteLoginService, UsuariosService, { provide: APP_GUARD, useClass: SesionGuard }],
  exports: [AutenticacionService],
})
export class AutenticacionModule {}
