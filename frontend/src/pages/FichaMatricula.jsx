import { Link, Navigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import Logo from '../components/ui/Logo';
import Tarjeta from '../components/ui/Tarjeta';
import AvisoEjemplo from '../components/listados/AvisoEjemplo';
import usePendiente from '../components/listados/usePendiente';
// DATOS DE EJEMPLO: reemplazar por la ficha del backend
import { fichaEjemplo, matriculasEjemplo } from '../mocks/listados';

// Un dato de la ficha de papel: etiqueta y valor sobre una línea
function Dato({ etiqueta, valor, ancho }) {
  return (
    <Box sx={{ gridColumn: ancho ? '1 / -1' : 'auto', display: 'flex', gap: 0.75, borderBottom: '1px solid #C9D3DE', pb: 0.5 }}>
      <Typography component="b" sx={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap' }}>
        {etiqueta}:
      </Typography>
      <Typography sx={{ fontSize: 12.5 }}>{valor}</Typography>
    </Box>
  );
}

function Parte({ titulo, children }) {
  return (
    <Box sx={{ mt: 3 }}>
      <Typography component="h3" sx={{ fontSize: 13, fontWeight: 700, bgcolor: 'primary.light', color: 'primary.dark', px: 1.5, py: 0.75, borderRadius: '8px', mb: 1.75 }}>
        {titulo}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.75 }}>{children}</Box>
    </Box>
  );
}

export default function FichaMatricula() {
  const { id } = useParams();
  const { pendiente, avisoPendiente } = usePendiente();
  const m = matriculasEjemplo.find((fila) => String(fila.idMatricula) === id);

  if (!m) return <Navigate to="/buscar-matriculas" replace />;
  const ficha = fichaEjemplo(m);

  return (
    <Box sx={{ maxWidth: 820, mx: 'auto' }}>
      <AvisoEjemplo />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.25, mb: 2 }}>
        <Button component={Link} to="/buscar-matriculas" variant="outlined" startIcon={<ArrowBackIcon />}>
          Volver
        </Button>
        <Button variant="contained" startIcon={<PrintOutlinedIcon />} onClick={() => pendiente('Imprimir ficha')}>
          Imprimir ficha
        </Button>
      </Box>

      <Tarjeta sx={{ p: { xs: 2.5, sm: 5 } }}>
        <Box component="header" sx={{ display: 'flex', alignItems: 'center', gap: 2.5, pb: 2.5, borderBottom: '3px double #0D4F8B' }}>
          <Logo large />
          <Box sx={{ flex: 1, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '.04em' }}>
              CENTRO DE EDUCACIÓN MEDIA GUBERNAMENTAL TÉCNICO
            </Typography>
            <Typography component="h2" sx={{ fontSize: 20, fontWeight: 700, color: 'primary.dark' }}>
              “DR. JORGE FIDEL DURÓN”
            </Typography>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>San Francisco de Yojoa, Cortés, Honduras</Typography>
            <Typography sx={{ fontSize: 13, fontWeight: 700, mt: 0.5 }}>Ficha de matrícula · Año lectivo {m.anio}</Typography>
          </Box>
          <Box sx={{ width: 92, height: 112, flexShrink: 0, display: { xs: 'none', sm: 'grid' }, placeItems: 'center', textAlign: 'center', border: '1px dashed #8593A6', color: 'text.secondary', fontSize: 10 }}>
            FOTOGRAFÍA
            <br />3 × 4 cm
          </Box>
        </Box>

        <Parte titulo="I. DATOS DEL ALUMNO">
          <Dato ancho etiqueta="Nombre completo" valor={m.nombre} />
          <Dato etiqueta="N.º de identidad" valor={m.identidad} />
          <Dato etiqueta="Fecha de nacimiento" valor={ficha.alumno.fechaNacimiento} />
          <Dato etiqueta="Edad" valor={`${m.edad} años`} />
          <Dato etiqueta="Teléfono/Cel." valor={ficha.alumno.telefono} />
          <Dato ancho etiqueta="Dirección actual" valor={ficha.alumno.direccion} />
          <Dato etiqueta="Curso y sección" valor={`${m.curso}-${m.seccion}`} />
          <Dato etiqueta="Jornada" valor={m.jornada} />
          {m.bachillerato && <Dato ancho etiqueta="Bachillerato" valor={m.bachillerato} />}
          <Dato etiqueta="Padece enfermedad" valor={ficha.salud.enfermedad} />
          <Dato etiqueta="Toma medicamento" valor={ficha.salud.medicamento} />
          <Dato etiqueta="Problema físico" valor={ficha.salud.problemaFisico} />
        </Parte>

        <Parte titulo="CONTACTO DE EMERGENCIA">
          <Dato etiqueta="Nombre" valor={ficha.emergencia.nombre} />
          <Dato etiqueta="Tel./Cel." valor={ficha.emergencia.telefono} />
        </Parte>

        <Parte titulo="II. DATOS DEL PADRE O ENCARGADO">
          <Dato ancho etiqueta="Nombre y apellido" valor={ficha.responsable.nombre} />
          <Dato etiqueta="Parentesco" valor={ficha.responsable.parentesco} />
          <Dato etiqueta="N.º de identidad" valor={ficha.responsable.identidad} />
          <Dato etiqueta="Celular" valor={ficha.responsable.celular} />
          <Dato etiqueta="Ocupación" valor={ficha.responsable.ocupacion} />
          <Dato ancho etiqueta="Dirección actual" valor={ficha.responsable.direccion} />
          <Dato ancho etiqueta="Lugar de procedencia" valor={ficha.responsable.procedencia} />
        </Parte>

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, mt: 8 }}>
          {['Firma del padre o encargado', 'Secretaría'].map((firma) => (
            <Typography key={firma} sx={{ borderTop: '1px solid #10233A', textAlign: 'center', pt: 0.75, fontSize: 12, fontWeight: 700 }}>
              {firma}
            </Typography>
          ))}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 4, color: 'text.secondary', fontSize: 11.5 }}>
          <span>Fecha de matrícula: {ficha.fechaMatricula}</span>
          <span>N.º de expediente: {ficha.expediente}</span>
        </Box>
      </Tarjeta>
      {avisoPendiente}
    </Box>
  );
}
