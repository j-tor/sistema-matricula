require('reflect-metadata');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { NestFactory } = require('@nestjs/core');
const { compare, hash } = require('bcryptjs');
const { AppModule } = require('../dist/app.module');
const { PrismaService } = require('../dist/database/prisma.service');
const { RelojOficialService } = require('../dist/modules/anios-lectivos/reloj-oficial.service');

PrismaService.prototype.$connect = async () => {};
PrismaService.prototype.$disconnect = async () => {};

test('solo el administrador puede listar usuarios y cambiar contraseñas', async () => {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.get(RelojOficialService).onModuleInit = async () => {};
  const prisma = app.get(PrismaService);
  prisma.onModuleInit = async () => {};
  prisma.onModuleDestroy = async () => {};

  const hashAdmin = await hash('Admin-12345', 4);
  const cambios = [];
  const cierres = [];
  let rol = 'MATRICULADOR';
  prisma.sesion.findFirst = async () => ({ usuario: { idUsuario: 1, username: 'admin', rol } });
  prisma.usuario.findMany = async () => [{ idUsuario: 2, username: 'matriculador' }];
  prisma.usuario.findUnique = async ({ where }) =>
    where.idUsuario === 1 ? { passwordHash: hashAdmin } : where.idUsuario === 2 ? { username: 'matriculador' } : null;
  prisma.$transaction = async (operacion) => operacion({
    usuario: { update: async (datos) => cambios.push(datos) },
    sesion: { deleteMany: async (datos) => cierres.push(datos) },
  });

  await app.listen(0, '127.0.0.1');
  try {
    const base = (await app.getUrl()) + '/api/usuarios';
    const headers = { Authorization: 'Bearer ' + 'A'.repeat(43), 'Content-Type': 'application/json' };
    const cambiar = (id, cuerpo) => fetch(`${base}/${id}/contrasena`, { method: 'PATCH', headers, body: JSON.stringify(cuerpo) });
    const bueno = { contrasenaAdmin: 'Admin-12345', contrasenaNueva: 'Nueva-clave-1' };

    assert.equal((await fetch(base)).status, 401);
    assert.equal((await fetch(base, { headers })).status, 403);
    assert.equal((await cambiar(2, bueno)).status, 403);
    assert.equal(cambios.length, 0);

    rol = 'SUPERADMIN';
    assert.equal((await fetch(base, { headers })).status, 200);
    assert.equal((await cambiar(2, { ...bueno, contrasenaNueva: 'corta' })).status, 400);
    assert.equal((await cambiar(2, { ...bueno, contrasenaAdmin: 'mala' })).status, 400);
    assert.equal((await cambiar(99, bueno)).status, 404);
    assert.equal(cambios.length, 0);

    assert.equal((await cambiar(2, bueno)).status, 200);
    assert.equal(cambios[0].where.idUsuario, 2);
    assert.equal(await compare('Nueva-clave-1', cambios[0].data.passwordHash), true);
    assert.equal(cierres[0].where.idUsuario, 2);
    assert.ok(cierres[0].where.tokenHash.not, 'conserva la sesión que hace el cambio');
  } finally {
    await app.close();
  }
});
