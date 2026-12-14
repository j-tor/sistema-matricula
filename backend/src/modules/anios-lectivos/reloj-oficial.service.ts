import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

const URL_HORA =
  "https://worldtime.timezone.io/api/timezone/America/Tegucigalpa";

// Cada minuto solo se compara el mes local con el último mes verificado.
// Se consulta a internet al arrancar y, después, solo cuando cambia el mes
// (o mientras no se haya logrado verificar la hora).
const INTERVALO_MS = 60_000;

type RespuestaHora = {
  timezone?: unknown;
  utc_offset?: unknown;
  unixtime?: unknown;
};

@Injectable()
export class RelojOficialService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RelojOficialService.name);
  private intervalo?: ReturnType<typeof setInterval>;
  private sincronizando = false;
  private mesVerificado?: string;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    await this.sincronizar();

    this.intervalo = setInterval(() => {
      if (this.mesVerificado !== this.mesLocal()) {
        void this.sincronizar();
      }
    }, INTERVALO_MS);
    this.intervalo.unref?.();
  }

  // Solo sirve para decidir cuándo volver a preguntar; el año oficial
  // siempre sale de la fuente externa.
  protected mesLocal(): string {
    return mesEnHonduras(new Date());
  }

  onModuleDestroy(): void {
    if (this.intervalo) {
      clearInterval(this.intervalo);
    }
  }

  async sincronizar(): Promise<void> {
    if (this.sincronizando) return;

    this.sincronizando = true;

    try {
      const respuesta = await fetch(URL_HORA, {
        signal: AbortSignal.timeout(8_000),
        headers: {
          Accept: "application/json",
          "Cache-Control": "no-cache",
        },
      });

      if (!respuesta.ok) {
        throw new Error(`Servicio horario HTTP ${respuesta.status}`);
      }

      const datos = (await respuesta.json()) as RespuestaHora;

      if (
        datos.timezone !== "America/Tegucigalpa" ||
        datos.utc_offset !== "-06:00" ||
        typeof datos.unixtime !== "number" ||
        !Number.isInteger(datos.unixtime) ||
        datos.unixtime <= 0
      ) {
        throw new Error("Respuesta horaria inválida");
      }
      const fechaUtc = new Date(datos.unixtime * 1000);
      if (Number.isNaN(fechaUtc.getTime())) {
        throw new Error("Fecha externa inválida");
      }

      const anioOficial = Number(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Tegucigalpa",
          year: "numeric",
        }).format(fechaUtc),
      );

      if (
        !Number.isInteger(anioOficial) ||
        anioOficial < 1 ||
        anioOficial > 32767
      ) {
        throw new Error("Año externo fuera de rango");
      }

      await this.prisma.$executeRaw`
        INSERT INTO "matricula"."reloj_anio_oficial" AS reloj
          ("id", "anio", "fecha_fuente_utc", "fuente")
        VALUES
          (1, ${anioOficial}, ${fechaUtc}, ${URL_HORA})
        ON CONFLICT ("id") DO UPDATE SET
          "anio" = EXCLUDED."anio",
          "fecha_fuente_utc" = EXCLUDED."fecha_fuente_utc",
          "fuente" = EXCLUDED."fuente"
        WHERE EXCLUDED."fecha_fuente_utc" >
          reloj."fecha_fuente_utc"
      `;

      // Si el año oficial no existe todavía, se crea; si ya existe, no pasa nada.
      await this.prisma.$executeRaw`
        INSERT INTO "matricula"."anio_lectivo" ("anio", "activo")
        VALUES (${anioOficial}, true)
        ON CONFLICT ("anio") DO NOTHING
      `;

      this.mesVerificado = mesEnHonduras(fechaUtc);
    } catch (error) {
      const mensaje =
        error instanceof Error ? error.message : "Error desconocido";

      this.logger.warn(`No se pudo verificar la hora de Honduras: ${mensaje}`);
    } finally {
      this.sincronizando = false;
    }
  }
}

export function mesEnHonduras(fecha: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Tegucigalpa",
    year: "numeric",
    month: "2-digit",
  }).format(fecha);
}
