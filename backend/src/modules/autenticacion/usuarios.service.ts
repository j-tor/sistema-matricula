import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../../database/prisma.service';

const MINIMO = 8;
// bcrypt ignora lo que pase de 72 bytes
const MAXIMO_BYTES = 72;

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  listar() {
    return this.prisma.usuario.findMany({
      orderBy: { idUsuario: 'asc' },
      // Nunca se entrega el hash de la contraseña
      select: { idUsuario: true, nombreCompleto: true, username: true, rol: true, activo: true, ultimoAcceso: true },
    });
  }

  /**
   * El administrador confirma con su propia contraseña y asigna una nueva a cualquier usuario.
   * Se cierran las sesiones de ese usuario, salvo la que está haciendo el cambio.
   */
  async cambiarContrasena(
    idAdmin: number,
    idUsuario: number,
    contrasenaAdmin: unknown,
    contrasenaNueva: unknown,
    tokenHashActual: string,
  ) {
    if (typeof contrasenaAdmin !== 'string' || !contrasenaAdmin) {
      throw new BadRequestException('Escriba su contraseña de administrador.');
    }
    if (
      typeof contrasenaNueva !== 'string' ||
      contrasenaNueva.length < MINIMO ||
      !contrasenaNueva.trim() ||
      Buffer.byteLength(contrasenaNueva, 'utf8') > MAXIMO_BYTES
    ) {
      throw new BadRequestException(`La contraseña nueva debe tener entre ${MINIMO} y ${MAXIMO_BYTES} caracteres.`);
    }

    const admin = await this.prisma.usuario.findUnique({ where: { idUsuario: idAdmin }, select: { passwordHash: true } });
    // 400 y no 401: un 401 haría que la pantalla cerrara la sesión del administrador
    if (!admin || !(await compare(contrasenaAdmin, admin.passwordHash))) {
      throw new BadRequestException('Su contraseña de administrador no es correcta.');
    }

    const destino = await this.prisma.usuario.findUnique({ where: { idUsuario }, select: { username: true } });
    if (!destino) throw new NotFoundException('El usuario no existe.');

    const passwordHash = await hash(contrasenaNueva, 12);
    await this.prisma.$transaction(async (db) => {
      await db.usuario.update({ where: { idUsuario }, data: { passwordHash } });
      await db.sesion.deleteMany({ where: { idUsuario, tokenHash: { not: tokenHashActual } } });
    });
    return { mensaje: `Contraseña de ${destino.username} actualizada.` };
  }
}
