import { calcularEdad } from "./fechas.js";
import { DEPARTAMENTOS, MUNICIPIOS } from "./ubicaciones.js";

export const MENSAJES = {
  obligatorio: "Este campo es obligatorio.",
  seleccion: "Seleccione una opción.",
  opcionInvalida: "Seleccione una opción válida.",
  fecha: "Ingrese una fecha de nacimiento válida.",
  correo: "Ingrese un correo válido, por ejemplo nombre@dominio.com.",
  bachillerato: "Seleccione el bachillerato: es obligatorio de 10mo a 12vo.",
  anio: "No se pudo cargar el año lectivo.",
  identidad: "Ingrese una identidad válida con formato 0000-0000-00000.",
  telefono: "Ingrese un teléfono válido con formato 0000-0000.",
  curso: "Seleccione un curso válido.",
  seccion: "Seleccione una sección válida del curso elegido.",
  parentesco: "Seleccione un parentesco válido.",
  jornada: "Seleccione una jornada válida.",
  area: "Seleccione un área válida.",
  departamento: "Seleccione un departamento válido.",
  municipio: "Seleccione un municipio válido.",
  nombre: "El nombre solo debe contener letras, espacios, guiones o apóstrofes.",
  areaCurso: "El área debe corresponder al curso seleccionado.",
};

const vacio = (valor) => String(valor ?? "").trim() === "";
const requeridos = (datos, campos, mensaje = MENSAJES.obligatorio) =>
  Object.fromEntries(
    campos
      .filter((campo) => vacio(datos[campo]))
      .map((campo) => [campo, mensaje]),
  );

const FORMATO_IDENTIDAD = /^\d{4}-\d{4}-\d{5}$/;
const FORMATO_TELEFONO = /^\d{4}-\d{4}$/;
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMATO_NOMBRE = /^(?=.*\p{L})[\p{L}\p{M} '’-]+$/u;
export const limpiarNombre = (valor) =>
  String(valor ?? "").replace(/[^\p{L}\p{M} '’-]/gu, "");
export const areaDeCurso = (curso) => {
  if (curso?.nivel === "BASICA") return "Ciclo básico";
  if (curso?.nivel === "MEDIA") return "Educación media";
  return "";
};


const validarFormato = (datos, errores, campo, formato, mensaje) => {
  const valor = String(datos[campo] ?? "").trim();

  if (valor && !formato.test(valor)) {
    errores[campo] = mensaje;
  }
};

const validarOpcion = (
  datos,
  errores,
  campo,
  opciones,
  mensaje = MENSAJES.opcionInvalida,
) => {
  const valor = datos[campo];

  if (
    !vacio(valor) &&
    !opciones.some((opcion) => String(opcion) === String(valor))
  ) {
    errores[campo] = mensaje;
  }
};

const LONGITUDES = {
  alumno: {
    nombreCompleto: 100,
    identidad: 20,
    telefono: 20,
    direccion: 200,
  },

  salud: {
    enfermedadDetalle: 200,
    medicamentoDetalle: 200,
    problemaFisicoDetalle: 200,
  },

  emergencia: {
    emergenciaNombre: 100,
    emergenciaDireccion: 200,
    emergenciaTelefono: 20,
  },

  matricula: {
    area: 40,
    jornada: 20,
    materiaRetrasada: 100,
  },

  responsable: {
    nombreCompleto: 100,
    identidad: 20,
    telefonoFijo: 20,
    celular: 20,
    correo: 100,
    ocupacion: 60,
    direccion: 200,
    departamento: 50,
    municipio: 60,
    aldeaColonia: 100,
  },
};

const validarLongitudes = (datos, errores, limites) => {
  Object.entries(limites).forEach(([campo, maximo]) => {
    const valor = String(datos[campo] ?? "").trim();

    if (!errores[campo] && valor.length > maximo) {
      errores[campo] = `Este campo no puede superar los ${maximo} caracteres.`;
    }
  });
};

export const requiereBachillerato = (curso) => curso?.nivel === "MEDIA";
export const validarFicha = (
  {
    alumno,
    salud,
    emergencia,
    matricula,
    responsable,
    anioLectivo,
    cursos = [],
  },
  hoy = new Date(),
) => {
  const curso = cursos.find(
    (c) => String(c.idCurso) === String(matricula.idCurso),
  );

  const errores = {
    alumno: requeridos(alumno, [
      "nombreCompleto",
      "identidad",
      "fechaNacimiento",
    ]),

    // Los detalles de salud se exigen solo si se responde "Sí"
    salud: requeridos(
      salud,
      [
        ["padeceEnfermedad", "enfermedadDetalle"],
        ["tomaMedicamento", "medicamentoDetalle"],
        ["tieneProblemaFisico", "problemaFisicoDetalle"],
      ]
        .filter(([pregunta]) => salud[pregunta])
        .map(([, detalle]) => detalle),
    ),

    emergencia: requeridos(emergencia, [
      "emergenciaNombre",
      "emergenciaTelefono",
    ]),

    matricula: requeridos(
      matricula,
      ["idCurso", "idSeccion", "jornada"],
      MENSAJES.seleccion,
    ),

    responsable: {
      ...requeridos(responsable, ["nombreCompleto", "identidad", "celular"]),
      ...requeridos(responsable, ["parentesco"], MENSAJES.seleccion),
    },
  };

  validarFormato(
    alumno,
    errores.alumno,
    "identidad",
    FORMATO_IDENTIDAD,
    MENSAJES.identidad,
  );

  validarFormato(
    responsable,
    errores.responsable,
    "identidad",
    FORMATO_IDENTIDAD,
    MENSAJES.identidad,
  );

  validarFormato(
    alumno,
    errores.alumno,
    "telefono",
    FORMATO_TELEFONO,
    MENSAJES.telefono,
  );

  validarFormato(
    responsable,
    errores.responsable,
    "telefonoFijo",
    FORMATO_TELEFONO,
    MENSAJES.telefono,
  );

  validarFormato(
    responsable,
    errores.responsable,
    "celular",
    FORMATO_TELEFONO,
    MENSAJES.telefono,
  );

  validarFormato(
    emergencia,
    errores.emergencia,
    "emergenciaTelefono",
    FORMATO_TELEFONO,
    MENSAJES.telefono,
  );

  validarFormato(
    alumno,
    errores.alumno,
    "nombreCompleto",
    FORMATO_NOMBRE,
    MENSAJES.nombre,
  );

  validarFormato(
    responsable,
    errores.responsable,
    "nombreCompleto",
    FORMATO_NOMBRE,
    MENSAJES.nombre,
  );

  validarFormato(
    emergencia,
    errores.emergencia,
    "emergenciaNombre",
    FORMATO_NOMBRE,
    MENSAJES.nombre,
  );

  if (
    !vacio(alumno.fechaNacimiento) &&
    calcularEdad(alumno.fechaNacimiento, hoy) === null
  ) {
    errores.alumno.fechaNacimiento = MENSAJES.fecha;
  }

  if (
    !vacio(responsable.fechaNacimiento) &&
    calcularEdad(responsable.fechaNacimiento, hoy) === null
  ) {
    errores.responsable.fechaNacimiento = MENSAJES.fecha;
  }

  validarFormato(
    responsable,
    errores.responsable,
    "correo",
    FORMATO_CORREO,
    MENSAJES.correo,
  );

  validarOpcion(
    responsable,
    errores.responsable,
    "parentesco",
    ["MADRE", "PADRE", "TUTOR", "OTRO"],
    MENSAJES.parentesco,
  );

  validarOpcion(
    responsable,
    errores.responsable,
    "departamento",
    DEPARTAMENTOS,
    MENSAJES.departamento,
  );

  const municipios = MUNICIPIOS[responsable.departamento];

  if (municipios) {
    validarOpcion(
      responsable,
      errores.responsable,
      "municipio",
      municipios,
      MENSAJES.municipio,
    );
  }

  if (!vacio(matricula.idCurso) && !curso) {
    errores.matricula.idCurso = MENSAJES.curso;
  }

  if (curso && !vacio(matricula.idSeccion)) {
    const seccionValida = (curso.secciones ?? []).some(
      (seccion) =>
        String(seccion.idSeccion) === String(matricula.idSeccion) &&
        (!requiereBachillerato(curso) ||
          vacio(matricula.idBachillerato) ||
          String(seccion.idBachillerato) === String(matricula.idBachillerato)),
    );

    if (!seccionValida) {
      errores.matricula.idSeccion = MENSAJES.seccion;
    }
  }

  if (requiereBachillerato(curso) && vacio(matricula.idBachillerato)) {
    errores.matricula.idBachillerato = MENSAJES.bachillerato;
  }

  validarOpcion(
    matricula,
    errores.matricula,
    "jornada",
    ["Matutina", "Vespertina"],
    MENSAJES.jornada,
  );

  if (curso && matricula.area !== areaDeCurso(curso)) {
    errores.matricula.area = MENSAJES.areaCurso;
  }

  if (vacio(anioLectivo)) {
    errores.matricula.anioLectivo = MENSAJES.anio;
  }

  validarLongitudes(alumno, errores.alumno, LONGITUDES.alumno);
  validarLongitudes(salud, errores.salud, LONGITUDES.salud);
  validarLongitudes(emergencia, errores.emergencia, LONGITUDES.emergencia);
  validarLongitudes(matricula, errores.matricula, LONGITUDES.matricula);
  validarLongitudes(responsable, errores.responsable, LONGITUDES.responsable);
  if (responsable.idResponsable) {
    const { parentesco } = errores.responsable;
    errores.responsable = parentesco ? { parentesco } : {};
  }

  return errores;
};

export const contarErrores = (errores) =>
  Object.values(errores).reduce(
    (total, grupo) => total + Object.keys(grupo).length,
    0,
  );

export const marcar = (mensaje) => ({
  error: Boolean(mensaje),
  helperText: mensaje || undefined,
});

export const validarEdicionFicha = ({
  alumno,
  responsable,
  originalResponsable,
}) => {
  const errores = {
    alumno: requeridos(alumno, [
      "nombreCompleto",
      "identidad",
      "fechaNacimiento",
    ]),
    responsable: responsable
      ? {
          ...requeridos(responsable, [
            "nombreCompleto",
            "identidad",
            "celular",
          ]),
          ...requeridos(
            responsable,
            ["parentesco"],
            MENSAJES.seleccion,
          ),
        }
      : {},
  };

  validarFormato(
    alumno, errores.alumno,
    "nombreCompleto", FORMATO_NOMBRE, MENSAJES.nombre,
  );

  validarFormato(
    alumno, errores.alumno,
    "identidad", FORMATO_IDENTIDAD, MENSAJES.identidad,
  );

  validarFormato(
    alumno, errores.alumno,
    "telefono", FORMATO_TELEFONO, MENSAJES.telefono,
  );

  if (
    alumno.fechaNacimiento &&
    calcularEdad(alumno.fechaNacimiento) === null
  ) {
    errores.alumno.fechaNacimiento = MENSAJES.fecha;
  }

  validarLongitudes(
    alumno,
    errores.alumno,
    LONGITUDES.alumno,
  );

  if (responsable) {
    validarFormato(
      responsable, errores.responsable,
      "nombreCompleto", FORMATO_NOMBRE, MENSAJES.nombre,
    );

    validarFormato(
      responsable, errores.responsable,
      "identidad", FORMATO_IDENTIDAD, MENSAJES.identidad,
    );

    validarFormato(
      responsable, errores.responsable,
      "telefonoFijo", FORMATO_TELEFONO, MENSAJES.telefono,
    );

    validarFormato(
      responsable, errores.responsable,
      "celular", FORMATO_TELEFONO, MENSAJES.telefono,
    );

    validarFormato(
      responsable, errores.responsable,
      "correo", FORMATO_CORREO, MENSAJES.correo,
    );
    validarOpcion(
      responsable,
      errores.responsable,
      "parentesco",
      ["MADRE", "PADRE", "TUTOR", "OTRO"],
      MENSAJES.parentesco,
    );

    if (
      responsable.fechaNacimiento &&
      calcularEdad(responsable.fechaNacimiento) === null
    ) {
      errores.responsable.fechaNacimiento = MENSAJES.fecha;
    }

    if (
      originalResponsable?.identidad &&
      !responsable.identidad
    ) {
      errores.responsable.identidad =
        "No puede borrar la identidad del responsable.";
    }

    if (
      originalResponsable?.celular &&
      !responsable.celular
    ) {
      errores.responsable.celular =
        "No puede borrar el celular del responsable.";
    }

    validarOpcion(
      responsable, errores.responsable,
      "departamento", DEPARTAMENTOS, MENSAJES.departamento,
    );

    if (MUNICIPIOS[responsable.departamento]) {
      validarOpcion(
        responsable,
        errores.responsable,
        "municipio",
        MUNICIPIOS[responsable.departamento],
        MENSAJES.municipio,
      );
    }

    validarLongitudes(
      responsable,
      errores.responsable,
      LONGITUDES.responsable,
    );
  }

  return errores;
};
