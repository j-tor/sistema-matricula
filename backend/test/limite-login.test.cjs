require('reflect-metadata');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/app.module');
const { PrismaService } = require('../dist/database/prisma.service');
const { AutenticacionService } = require('../dist/modules/autenticacion/autenticacion.service');
const { LimiteLoginService } = require('../dist/modules/autenticacion/limite-login.service');
const { RelojOficialService } = require('../dist/modules/anios-lectivos/reloj-oficial.service');

PrismaService.prototype.$connect = async () => {};
PrismaService.prototype.$disconnect = async () => {};

test('el límite por cuenta e IP expira y las demás IP conservan su propio contador', (t) => {
  t.mock.method(Date, 'now', () => 1_000);
  const limite = new LimiteLoginService();
  for (let i = 0; i < 5; i++) assert.equal(limite.reservar('192.0.2.1', 'operador'), 0);
  assert.equal(limite.reservar('192.0.2.1', 'OPERADOR'), 900);
  assert.equal(limite.reservar('192.0.2.2', 'operador'), 0);

  Date.now.mock.mockImplementation(() => 901_000);
  assert.equal(limite.reservar('192.0.2.1', 'operador'), 0);
});

test('el límite por IP cubre intentos repartidos entre distintas cuentas', () => {
  const limite = new LimiteLoginService();
  for (let i = 0; i < 100; i++) assert.equal(limite.reservar('192.0.2.1', 'usuario' + i), 0);
  assert.ok(limite.reservar('192.0.2.1', 'otraCuenta') > 0);
});

test('un acierto no cuenta para el bloqueo', () => {
  const limite = new LimiteLoginService();
  for (let i = 0; i < 20; i++) {
    assert.equal(limite.reservar('192.0.2.1', 'operador'), 0);
    limite.liberar('192.0.2.1', 'OPERADOR');
  }
  for (let i = 0; i < 5; i++) assert.equal(limite.reservar('192.0.2.1', 'operador'), 0);
  assert.ok(limite.reservar('192.0.2.1', 'operador') > 0);
});

test('el login responde 429 con Retry-After antes de verificar más credenciales', async () => {
  const { UnauthorizedException } = require('@nestjs/common');
  const app = await NestFactory.create(AppModule, { logger: false });
  app.get(RelojOficialService).onModuleInit = async () => {};
  let verificaciones = 0;
  app.get(AutenticacionService).iniciarSesion = async () => {
    verificaciones++;
    throw new UnauthorizedException();
  };
  await app.listen(0, '127.0.0.1');
  try {
    const url = (await app.getUrl()) + '/api/autenticacion/login';
    const intentar = (n) => fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '192.0.2.' + n },
      body: JSON.stringify({ username: 'operador', password: 'incorrecta' }),
    });
    for (let i = 1; i <= 5; i++) assert.equal((await intentar(i)).status, 401);
    const respuesta = await intentar(6);
    assert.equal(respuesta.status, 429);
    assert.ok(Number(respuesta.headers.get('retry-after')) > 0);
    assert.equal(verificaciones, 5);
  } finally {
    await app.close();
  }
});
