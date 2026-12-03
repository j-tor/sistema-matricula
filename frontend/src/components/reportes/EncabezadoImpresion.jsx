import Logo from '../ui/Logo';

const fechaHonduras = new Intl.DateTimeFormat('es-HN', {
  dateStyle: 'long',
  timeZone: 'America/Tegucigalpa',
});

export default function EncabezadoImpresion({ titulo, anio, curso, seccion, fecha = new Date() }) {
  return (
    <header className="encabezado-impresion">
      <Logo />
      <div>
        <strong>Centro de Educación Media Gubernamental Técnico «Dr. Jorge Fidel Durón»</strong>
        <h1>{titulo}</h1>
        <p>Año lectivo {anio || 'Todos'} · Curso {curso || 'Todos'} · Sección {seccion || 'Todas'}</p>
        <p>Fecha de impresión {fechaHonduras.format(fecha)}</p>
      </div>
    </header>
  );
}
