// Las fechas llegan del campo como "AAAA-MM-DD". Se separan a mano para evitar
// que la zona horaria cambie el día.

export const fechaDeHoy = (hoy = new Date()) =>
  [
    hoy.getFullYear(),
    String(hoy.getMonth() + 1).padStart(2, "0"),
    String(hoy.getDate()).padStart(2, "0"),
  ].join("-");

/**
 * Años cumplidos a la fecha `hoy`.
 * Devuelve null si la fecha está vacía, incompleta, es inexistente o futura.
 */
export const calcularEdad = (fechaNacimiento, hoy = new Date()) => {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaNacimiento ?? "");

  if (!partes) return null;

  const [anio, mes, dia] = partes.slice(1).map(Number);
  if (anio < 1900 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return null;
  }

  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  if (
    fecha.getUTCFullYear() !== anio ||
    fecha.getUTCMonth() + 1 !== mes ||
    fecha.getUTCDate() !== dia
  ) {
    return null;
  }

  if (fechaNacimiento > fechaDeHoy(hoy)) {
    return null;
  }

  const yaCumplio =
    hoy.getMonth() + 1 > mes ||
    (hoy.getMonth() + 1 === mes && hoy.getDate() >= dia);

  return hoy.getFullYear() - anio - (yaCumplio ? 0 : 1);
};
