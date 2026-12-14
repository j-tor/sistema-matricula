import {
  Body, Controller, Get, Headers, HttpException, HttpStatus, Ip, Param, ParseIntPipe, Patch, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AutenticacionService } from './autenticacion.service';
import { LimiteLoginService } from './limite-login.service';
import { UsuarioActual, UsuarioSesion } from './sesion.guard';
import { SoloAdminGuard } from './solo-admin.guard';
import { UsuariosService } from './usuarios.service';

@ApiTags('Usuarios')
@ApiBearerAuth()
@UseGuards(SoloAdminGuard)
@Controller('api/usuarios')
export class UsuariosController {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly autenticacion: AutenticacionService,
    private readonly limite: LimiteLoginService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuarios (solo administrador)' })
  listar() {
    return this.usuarios.listar();
  }

  @Patch(':id/contrasena')
  @ApiOperation({ summary: 'Cambiar la contraseña de un usuario (solo administrador)' })
  async cambiarContrasena(
    @Param('id', ParseIntPipe) idUsuario: number,
    @UsuarioActual() admin: UsuarioSesion,
    @Headers('authorization') authorization: string,
    @Ip() ip: string,
    @Body() datos?: { contrasenaAdmin?: unknown; contrasenaNueva?: unknown },
  ) {
    // Mismo freno que el inicio de sesión, para que no se pueda adivinar la contraseña del administrador
    const clave = `cambio:${admin.username}`;
    if (this.limite.reservar(ip, clave) > 0) {
      throw new HttpException('Demasiados intentos fallidos. Intente más tarde.', HttpStatus.TOO_MANY_REQUESTS);
    }
    const resultado = await this.usuarios.cambiarContrasena(
      admin.idUsuario,
      idUsuario,
      datos?.contrasenaAdmin,
      datos?.contrasenaNueva,
      this.autenticacion.leerTokenHash(authorization),
    );
    this.limite.liberar(ip, clave);
    return resultado;
  }
}
