import { BadRequestException } from "@nestjs/common";
import { TipoResponsable } from "@prisma/client";

type Datos = Record<string, unknown>;
const objeto = (valor: unknown, nombre: string): Datos => {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    throw new BadRequestException(`Debe proporcionar ${nombre}.`);
  }

  return valor as Datos;
};

const texto = (
  datos: Datos,
  campo: string,
  maximo: number,
  obligatorio = false,
): string | null => {
  const valor = datos[campo];

  if (valor == null || valor === "") {
    if (obligatorio) {
      throw new BadRequestException(`${campo} es obligatorio.`);
    }
    return null;
  }

  if (typeof valor !== "string") {
    throw new BadRequestException(`${campo} debe ser un texto.`);
  }

  const limpio = valor.trim();
  if (!limpio && obligatorio) {
    throw new BadRequestException(`${campo} es obligatorio.`);
  }

  if (limpio.length > maximo) {
    throw new BadRequestException(
      `${campo} no puede superar ${maximo} caracteres.`,
    );
  }

  return limpio || null;
};

const nombre = (datos: Datos, campo: string): string => {
  const valor = texto(datos, campo, 100, true)!;
  if (!/^(?=.*\p{L})[\p{L}\p{M} '’-]+$/u.test(valor)) {
    throw new BadRequestException(
      `${campo} solo debe contener letras y espacios, guiones o apóstrofes.`,
    );
  }

  return valor;
};

const identidad = (datos: Datos, campo: string): string => {
  const valor = texto(datos, campo, 20, true)!;
  if (!/^\d{4}-\d{4}-\d{5}$/.test(valor)) {
    throw new BadRequestException(
      `${campo} debe tener el formato 0000-0000-00000.`,
    );
  }

  return valor;
};

const telefono = (
  datos: Datos,
  campo: string,
  obligatorio = false,
): string | null => {
  const valor = texto(datos, campo, 20, obligatorio);

  if (valor && !/^\d{4}-\d{4}$/.test(valor)) {
    throw new BadRequestException(`${campo} debe tener el formato 0000-0000.`);
  }

  return valor;
};

const fecha = (
  datos: Datos,
  campo: string,
  obligatorio = false,
): Date | null => {
  const valor = texto(datos, campo, 10, obligatorio);

  if (!valor) return null;
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!partes) {
    throw new BadRequestException(`${campo} debe tener una fecha válida.`);
  }

  const [, anioTexto, mesTexto, diaTexto] = partes;
  const anio = Number(anioTexto);
  const mes = Number(mesTexto);
  const dia = Number(diaTexto);
  const resultado = new Date(Date.UTC(anio, mes - 1, dia));
  const hoy = new Date();
  const hoyUTC = new Date(
    Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate()),
  );

  if (
    anio < 1900 ||
    resultado.getUTCFullYear() !== anio ||
    resultado.getUTCMonth() + 1 !== mes ||
    resultado.getUTCDate() !== dia ||
    resultado > hoyUTC
  ) {
    throw new BadRequestException(`${campo} debe tener una fecha válida.`);
  }

  return resultado;
};

const entero = (valor: unknown, campo: string, maximo = 2147483647): number => {
  if (
    typeof valor !== "number" ||
    !Number.isInteger(valor) ||
    valor < 1 ||
    valor > maximo
  ) {
    throw new BadRequestException(`${campo} debe ser un entero válido.`);
  }

  return valor;
};

const booleano = (datos: Datos, campo: string): boolean => {
  if (typeof datos[campo] !== "boolean") {
    throw new BadRequestException(
      `${campo} debe responderse con verdadero o falso.`,
    );
  }

  return datos[campo] as boolean;
};

const detalleSalud = (
  datos: Datos,
  campo: string,
  respuesta: boolean,
): string | null => {
  const valor = texto(datos, campo, 200, respuesta);
  return respuesta ? valor : null;
};

function validarAlumnoParaMatricula(ficha: Datos) {
  if (Object.hasOwn(ficha, "idAlumno")) {
    if (Object.hasOwn(ficha, "alumno") || Object.hasOwn(ficha, "emergencia")) {
      throw new BadRequestException("Envíe idAlumno o los datos del alumno y de emergencia.");
    }
    return { idAlumno: entero(ficha.idAlumno, "idAlumno"), alumno: null };
  }

  const alumno = objeto(ficha.alumno, "los datos del alumno");
  const emergencia = objeto(ficha.emergencia, "el contacto de emergencia");
  return {
    idAlumno: null,
    alumno: {
      nombreCompleto: nombre(alumno, "nombreCompleto"),
      identidad: identidad(alumno, "identidad"),
      fechaNacimiento: fecha(alumno, "fechaNacimiento", true)!,
      telefono: telefono(alumno, "telefono"),
      direccion: texto(alumno, "direccion", 200),
      emergenciaNombre: nombre(emergencia, "emergenciaNombre"),
      emergenciaDireccion: texto(emergencia, "emergenciaDireccion", 200),
      emergenciaTelefono: telefono(emergencia, "emergenciaTelefono", true)!,
    },
  };
}

function validarResponsableParaMatricula(responsable: Datos) {
  const parentesco = texto(responsable, "parentesco", 10, true)!;

  if (!Object.values(TipoResponsable).includes(parentesco as TipoResponsable)) {
    throw new BadRequestException("Seleccione un parentesco válido.");
  }

  if (Object.hasOwn(responsable, "idResponsable")) {
    if (Object.keys(responsable).some((campo) => campo !== "idResponsable" && campo !== "parentesco")) {
      throw new BadRequestException("Para vincular un responsable, envíe únicamente idResponsable y parentesco.");
    }
    return {
      idResponsable: entero(responsable.idResponsable, "idResponsable"),
      parentesco: parentesco as TipoResponsable,
      datos: null,
    };
  }

  const correo = texto(responsable, "correo", 100);

  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    throw new BadRequestException("Ingrese un correo electrónico válido.");
  }

  return {
    idResponsable: null,
    parentesco: parentesco as TipoResponsable,
    datos: {
      nombreCompleto: nombre(responsable, "nombreCompleto"),
      identidad: identidad(responsable, "identidad"),
      telefonoFijo: telefono(responsable, "telefonoFijo"),
      celular: telefono(responsable, "celular", true)!,
      correo,
      fechaNacimiento: fecha(responsable, "fechaNacimiento"),
      ocupacion: texto(responsable, "ocupacion", 60),
      direccion: texto(responsable, "direccion", 200),
      departamento: texto(responsable, "departamento", 50),
      municipio: texto(responsable, "municipio", 60),
      aldeaColonia: texto(responsable, "aldeaColonia", 100),
    },
  };
}

export const validarNuevaMatricula = (body: unknown) => {
  const ficha = objeto(body, "la ficha de matrícula");
  const alumno = validarAlumnoParaMatricula(ficha);
  const responsable = validarResponsableParaMatricula(objeto(ficha.responsable, "los datos del responsable"));
  const salud = objeto(ficha.salud, "los datos de salud");
  const matricula = objeto(ficha.matricula, "los datos de matrícula");
  const jornada = texto(matricula, "jornada", 20, true)!;

  if (!["Matutina", "Vespertina"].includes(jornada)) {
    throw new BadRequestException("Seleccione una jornada válida.");
  }

  const padeceEnfermedad = booleano(salud, "padeceEnfermedad");
  const tomaMedicamento = booleano(salud, "tomaMedicamento");
  const tieneProblemaFisico = booleano(salud, "tieneProblemaFisico");

  return {
    anio: entero(ficha.anioLectivo, "anioLectivo", 32767),
    ...alumno,
    responsable,

    salud: {
      padeceEnfermedad,
      enfermedadDetalle: detalleSalud(
        salud,
        "enfermedadDetalle",
        padeceEnfermedad,
      ),
      tomaMedicamento,
      medicamentoDetalle: detalleSalud(
        salud,
        "medicamentoDetalle",
        tomaMedicamento,
      ),
      tieneProblemaFisico,
      problemaFisicoDetalle: detalleSalud(
        salud,
        "problemaFisicoDetalle",
        tieneProblemaFisico,
      ),
    },

    matricula: {
      idCurso: entero(matricula.idCurso, "idCurso"),
      idSeccion: entero(matricula.idSeccion, "idSeccion"),
      idBachillerato:
        matricula.idBachillerato == null || matricula.idBachillerato === ""
          ? null
          : entero(matricula.idBachillerato, "idBachillerato"),
      jornada,
      materiaRetrasada: texto(matricula, "materiaRetrasada", 100),
    },
  };
};

export type NuevaMatriculaValidada = ReturnType<typeof validarNuevaMatricula>;

function camposPresentes<T extends Record<string, () => unknown>>(datos: Datos, validadores: T) {
  const resultado: Record<string, unknown> = {};
  for (const campo of Object.keys(datos)) {
    if (!Object.hasOwn(validadores, campo)) {
      throw new BadRequestException(`Campo no permitido: ${campo}.`);
    }
    resultado[campo] = validadores[campo]();
  }
  return resultado as Partial<{ [K in keyof T]: ReturnType<T[K]> }>;
}

export function validarEdicionFicha(idMatricula: number, body: unknown) {
  entero(idMatricula, "idMatricula");
  const ficha = objeto(body, "la ficha de matrícula");
  const datos = camposPresentes(ficha, {
    alumno: () => {
      const alumno = objeto(ficha.alumno, "los datos del alumno");
      return camposPresentes(alumno, {
        nombreCompleto: () => nombre(alumno, "nombreCompleto"),
        identidad: () => identidad(alumno, "identidad"),
        fechaNacimiento: () => fecha(alumno, "fechaNacimiento", true)!,
        telefono: () => telefono(alumno, "telefono"),
        direccion: () => texto(alumno, "direccion", 200),
      });
    },
    responsable: () => {
      const responsable = objeto(ficha.responsable, "los datos del responsable");
      return camposPresentes(responsable, {
        nombreCompleto: () => nombre(responsable, "nombreCompleto"),
        identidad: () => identidad(responsable, "identidad"),
        telefonoFijo: () => telefono(responsable, "telefonoFijo"),
        celular: () => telefono(responsable, "celular", true)!,
        correo: () => {
          const correo = texto(responsable, "correo", 100);
          if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            throw new BadRequestException("Ingrese un correo electrónico válido.");
          }
          return correo;
        },
        fechaNacimiento: () => fecha(responsable, "fechaNacimiento"),
        ocupacion: () => texto(responsable, "ocupacion", 60),
        direccion: () => texto(responsable, "direccion", 200),
        departamento: () => texto(responsable, "departamento", 50),
        municipio: () => texto(responsable, "municipio", 60),
        aldeaColonia: () => texto(responsable, "aldeaColonia", 100),
      });
    },
    idResponsable: () => entero(ficha.idResponsable, "idResponsable"),
    confirmarResponsableCompartido: () => booleano(ficha, "confirmarResponsableCompartido"),
  });

  const editaResponsable = Object.keys(datos.responsable ?? {}).length > 0;
  if (Object.keys(datos.alumno ?? {}).length === 0 && !editaResponsable) {
    throw new BadRequestException("Proporcione al menos un campo para corregir.");
  }
  if (editaResponsable && datos.idResponsable === undefined) {
    throw new BadRequestException("Indique el idResponsable que desea corregir.");
  }
  return datos;
}
