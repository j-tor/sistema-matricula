import { Injectable } from '@nestjs/common';

const VENTANA_MS = 15 * 60 * 1000;
const LIMITE_POR_IP = 100;
const LIMITE_POR_CUENTA_E_IP = 5;
const MAXIMO_CONTADORES = 10_000;

type Contador = { intentos: number; venceEn: number };

@Injectable()
export class LimiteLoginService {
  private readonly contadores = new Map<string, Contador>();
  private proximaLimpieza = 0;

  reservar(ip: string, username: string): number {
    const ahora = Date.now();
    if (ahora >= this.proximaLimpieza) {
      for (const [clave, contador] of this.contadores) {
        if (contador.venceEn <= ahora) this.contadores.delete(clave);
      }
      this.proximaLimpieza = ahora + 60_000;
    }

    const claves = [
      { clave: `ip:${ip}`, limite: LIMITE_POR_IP },
      { clave: `cuenta:${ip}:${username.toLowerCase()}`, limite: LIMITE_POR_CUENTA_E_IP },
    ];
    const registros = claves.map(({ clave, limite }) => {
      const contador = this.contadores.get(clave);
      return { clave, limite, contador: contador && contador.venceEn > ahora ? contador : undefined };
    });

    let esperaMs = 0;
    for (const { limite, contador } of registros) {
      if (contador && contador.intentos >= limite) {
        esperaMs = Math.max(esperaMs, contador.venceEn - ahora);
      }
    }
    if (esperaMs > 0) return Math.ceil(esperaMs / 1000);

    const nuevasClaves = registros.filter(({ clave }) => !this.contadores.has(clave)).length;
    if (this.contadores.size + nuevasClaves > MAXIMO_CONTADORES) {
      return Math.ceil((this.proximaLimpieza - ahora) / 1000);
    }

    // Reserva el intento antes de iniciar la verificación asíncrona de bcrypt.
    for (const { clave, contador } of registros) {
      if (contador) {
        contador.intentos++;
      } else {
        this.contadores.set(clave, { intentos: 1, venceEn: ahora + VENTANA_MS });
      }
    }
    return 0;
  }

  /** Un inicio de sesión correcto no cuenta: solo los fallos acercan al bloqueo. */
  liberar(ip: string, username: string): void {
    this.contadores.delete(`cuenta:${ip}:${username.toLowerCase()}`);
    const porIp = this.contadores.get(`ip:${ip}`);
    if (porIp && porIp.intentos > 0) porIp.intentos--;
  }
}
