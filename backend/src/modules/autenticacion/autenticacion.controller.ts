import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  Headers,
  HttpCode,
  HttpException,
  HttpStatus,
  Ip,
  Post,
  Res,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags, ApiTooManyRequestsResponse } from '@nestjs/swagger';
import { AutenticacionService } from './autenticacion.service';
import { LimiteLoginService } from './limite-login.service';
import { RutaPublica, UsuarioActual, UsuarioSesion } from './sesion.guard';

@ApiTags('Autenticación')
@Controller('api/autenticacion')
export class AutenticacionController {
  constructor(
    private readonly autenticacion: AutenticacionService,
    private readonly limiteLogin: LimiteLoginService,
  ) {}

  @Post('login')
  @RutaPublica(true)
  @ApiOperation({ summary: 'Iniciar sesión', security: [] })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['username', 'password'],
      properties: { username: { type: 'string' }, password: { type: 'string', format: 'password' } },
    },
  })
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiTooManyRequestsResponse({
    description: 'Se superó el límite de intentos. Retry-After indica la espera en segundos.',
  })
  async login(
    @Ip() ip: string,
    @Res({ passthrough: true }) respuesta: { setHeader(nombre: string, valor: string): void },
    @Body() datos?: { username?: unknown; password?: unknown },
  ) {
    const username = typeof datos?.username === 'string' ? datos.username.trim() : '';
    const password = datos?.password;
    if (!username || username.length > 30 || typeof password !== 'string' || !password) {
      throw new BadRequestException('Ingresa un usuario y una contraseña válidos');
    }
    const espera = this.limiteLogin.reservar(ip, username);
    if (espera > 0) {
      respuesta.setHeader('Retry-After', String(espera));
      throw new HttpException('Demasiados intentos de inicio de sesión. Intente más tarde.', HttpStatus.TOO_MANY_REQUESTS);
    }
    const sesion = await this.autenticacion.iniciarSesion(username, password);
    this.limiteLogin.liberar(ip, username);
    return sesion;
  }

  @Get('sesion')
  @Header('Cache-Control', 'no-store')
  sesion(@UsuarioActual() usuario: UsuarioSesion) {
    return usuario;
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Headers('authorization') authorization?: string) {
    return this.autenticacion.cerrarSesion(authorization);
  }
}
