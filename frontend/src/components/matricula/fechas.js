// Las fechas llegan del campo como "AAAA-MM-DD". Se separan a mano para evitar
// que la zona horaria cambie el día.

export const fechaDeHoy = (hoy = new Date()) =>
  [hoy.getFullYear(), String(hoy.getMonth() + 1).padStart(2, '0'), String(hoy.getDate()).padStart(2, '0')].join('-');

/** Años cumplidos a la fecha `hoy`. Devuelve null si la fecha está vacía, incompleta o es futura. */
export const calcularEdad = (fechaNacimiento, hoy = new Date()) => {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaNacimiento ?? '');
  if (!partes) return null;

  const [anio, mes, dia] = partes.slice(1).map(Number);
  // Mientras se escribe el año el campo entrega valores como 0002 o 0020
  if (anio < 1900 || fechaNacimiento > fechaDeHoy(hoy)) return null;

  const yaCumplio = hoy.getMonth() + 1 > mes || (hoy.getMonth() + 1 === mes && hoy.getDate() >= dia);
  return hoy.getFullYear() - anio - (yaCumplio ? 0 : 1);
};
