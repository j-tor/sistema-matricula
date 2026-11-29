import { calcularEdad } from './fechas.js';

export const MENSAJES = {
  obligatorio: 'Este campo es obligatorio.',
  seleccion: 'Seleccione una opción.',
  fecha: 'Ingrese una fecha de nacimiento válida.',
  correo: 'Ingrese un correo válido, por ejemplo nombre@dominio.com.',
  bachillerato: 'Seleccione el bachillerato: es obligatorio de 10mo a 12vo.',
  anio: 'No se pudo cargar el año lectivo.',
};

const vacio = (valor) => String(valor ?? '').trim() === '';

// Devuelve { campo: mensaje } con los campos de texto obligatorios que están vacíos
const requeridos = (datos, campos, mensaje = MENSAJES.obligatorio) =>
  Object.fromEntries(campos.filter((campo) => vacio(datos[campo])).map((campo) => [campo, mensaje]));

/** El bachillerato aplica, y es obligatorio, solo en los cursos de nivel MEDIA (10mo a 12vo). */
export const requiereBachillerato = (curso) => curso?.nivel === 'MEDIA';

/**
 * Revisa la ficha completa. Devuelve los errores agrupados por parte;
 * un grupo sin errores queda como objeto vacío.
 */
export const validarFicha = ({ alumno, salud, emergencia, matricula, responsable, anioLectivo, cursos }, hoy = new Date()) => {
  const curso = cursos.find((c) => c.idCurso === matricula.idCurso);

  const errores = {
    alumno: requeridos(alumno, ['nombreCompleto', 'identidad', 'fechaNacimiento']),
    // El detalle solo se exige cuando la respuesta es "Sí"
    salud: requeridos(
      salud,
      [
        ['padeceEnfermedad', 'enfermedadDetalle'],
        ['tomaMedicamento', 'medicamentoDetalle'],
        ['tieneProblemaFisico', 'problemaFisicoDetalle'],
      ]
        .filter(([pregunta]) => salud[pregunta])
        .map(([, detalle]) => detalle),
    ),
    emergencia: requeridos(emergencia, ['emergenciaNombre', 'emergenciaTelefono']),
    matricula: requeridos(matricula, ['idCurso', 'idSeccion', 'jornada'], MENSAJES.seleccion),
    responsable: {
      ...requeridos(responsable, ['nombreCompleto', 'identidad', 'celular']),
      ...requeridos(responsable, ['parentesco'], MENSAJES.seleccion),
    },
  };

  if (alumno.fechaNacimiento && calcularEdad(alumno.fechaNacimiento, hoy) === null) {
    errores.alumno.fechaNacimiento = MENSAJES.fecha;
  }
  // La fecha del encargado y el correo son opcionales, pero si se llenan deben ser válidos
  if (responsable.fechaNacimiento && calcularEdad(responsable.fechaNacimiento, hoy) === null) {
    errores.responsable.fechaNacimiento = MENSAJES.fecha;
  }
  if (!vacio(responsable.correo) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(responsable.correo.trim())) {
    errores.responsable.correo = MENSAJES.correo;
  }
  if (requiereBachillerato(curso) && vacio(matricula.idBachillerato)) {
    errores.matricula.idBachillerato = MENSAJES.bachillerato;
  }
  if (vacio(anioLectivo)) errores.matricula.anioLectivo = MENSAJES.anio;

  return errores;
};

export const contarErrores = (errores) =>
  Object.values(errores).reduce((total, grupo) => total + Object.keys(grupo).length, 0);

// Props que marcan un campo en rojo y muestran su mensaje debajo
export const marcar = (mensaje) => ({ error: Boolean(mensaje), helperText: mensaje || undefined });
