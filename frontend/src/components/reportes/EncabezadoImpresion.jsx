import Logo from '../ui/Logo';
import { INSTITUTO } from './exportarListados';

const fechaHonduras = new Intl.DateTimeFormat('es-HN', {
  dateStyle: 'long',
  timeZone: 'America/Tegucigalpa',
});

export default function EncabezadoImpresion({ titulo, anio, curso, seccion, detalle, fecha = new Date() }) {
  return (
    <header className="encabezado-impresion">
      <Logo />
      <div>
        <strong>{INSTITUTO}</strong>
        <h1>{titulo}</h1>
        <p>{detalle ?? `Año lectivo ${anio || "Todos"} · Curso ${curso || "Todos"} · Sección ${seccion || "Todas"}`}</p>
        <p>Fecha de impresión {fechaHonduras.format(fecha)}</p>
      </div>
    </header>
  );
}
