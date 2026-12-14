import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useParams, useSearchParams, } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import MenuItem from '@mui/material/MenuItem';
import Campo from '../components/ui/Campo';
import { PARENTESCOS } from '../components/listados/etiquetas';
import { calcularEdad } from '../components/matricula/fechas';
import { areaDeCurso } from '../components/matricula/validacion';
import api from '../services/api';
import './ficha-impresion.css';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import Logo from '../components/ui/Logo';
import Tarjeta from '../components/ui/Tarjeta';
import AvisoEjemplo from '../components/listados/AvisoEjemplo';
import { fichaEjemplo, matriculasEjemplo } from '../mocks/listados';

// Un dato de la ficha de papel: etiqueta y valor sobre una línea
function Dato({ etiqueta, valor, ancho }) {
  return (
    <Box sx={{ gridColumn: ancho ? '1 / -1' : 'auto', display: 'flex', gap: 0.75, borderBottom: '1px solid #C9D3DE', pb: 0.5 }}>
      <Typography component="b" sx={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap' }}>
        {etiqueta}:
      </Typography>
      <Typography sx={{ fontSize: 12.5, overflowWrap: 'anywhere' }}>{valor ?? '—'}</Typography>
    </Box>
  );
}

function Parte({ titulo, children }) {
  return (
    <Box className="parte-ficha" sx={{ mt: 3 }}>
      <Typography component="h3" sx={{ fontSize: 13, fontWeight: 700, bgcolor: 'primary.light', color: 'primary.dark', px: 1.5, py: 0.75, borderRadius: '8px', mb: 1.75 }}>
        {titulo}
      </Typography>
      <Box className="datos-ficha" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.75 }}>{children}</Box>
    </Box>
  );
}

const formatoFecha = new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium', timeZone: 'UTC' });
const fecha = (valor) => valor ? formatoFecha.format(new Date(valor)) : null;
const respuesta = (valor) => typeof valor === 'boolean' ? (valor ? 'Sí' : 'No') : null;

const conDetalle = (valor, detalle) => (valor && detalle ? `Sí: ${detalle}` : respuesta(valor));

function adaptarFicha(registro, vinculo) {
  const { alumno, seccion, salud } = registro;
  const responsable = vinculo?.responsable;
  return {
    m: {
      ...registro,
      nombre: alumno.nombreCompleto,
      identidad: alumno.identidad,
      edad: calcularEdad(alumno.fechaNacimiento.slice(0, 10)),
      curso: seccion.curso.codigo,
      area: areaDeCurso(seccion.curso),
      seccion: seccion.numero,
      bachillerato: seccion.bachillerato?.nombre,
    },
    ficha: {
      alumno: { ...alumno, fechaNacimiento: fecha(alumno.fechaNacimiento) },
      salud: {
        enfermedad: conDetalle(salud?.padeceEnfermedad, salud?.enfermedadDetalle),
        medicamento: conDetalle(salud?.tomaMedicamento, salud?.medicamentoDetalle),
        problemaFisico: conDetalle(salud?.tieneProblemaFisico, salud?.problemaFisicoDetalle),
      },
      emergencia: { nombre: alumno.emergenciaNombre, direccion: alumno.emergenciaDireccion, telefono: alumno.emergenciaTelefono },
      responsable: {
        ...responsable,
        nombre: responsable?.nombreCompleto,
        fechaNacimiento: fecha(responsable?.fechaNacimiento),
        parentesco: PARENTESCOS[vinculo?.parentesco],
        procedencia: [responsable?.aldeaColonia, responsable?.municipio, responsable?.departamento].filter(Boolean).join(', '),
      },
      fechaMatricula: fecha(registro.fechaMatricula),
      expediente: alumno.idAlumno,
    },
  };
}

export default function FichaMatricula() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const rutaVolver = pathname.startsWith('/reportes/estudiantes/') ? '/reportes/estudiantes' : '/buscar-matriculas';
  const [parametros] = useSearchParams();
  const ejemplo = parametros.get('ejemplo') === '1';
  const [carga, setCarga] = useState(null);
  const [elegido, setElegido] = useState(null);

  useEffect(() => {
    if (ejemplo) return undefined;
    const controller = new AbortController();
    api.get('/matriculas/' + id + '/ficha', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setCarga({ id, data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setCarga({ id, error: true });
      });
    return () => controller.abort();
  }, [id, ejemplo]);

  const registro = carga?.id === id ? carga.data : null;
  const vinculos = registro?.alumno.responsables ?? [];
  const preferido = elegido?.id === id ? elegido.responsable : parametros.get('responsable');
  const vinculo = vinculos.find(({ responsable }) => String(responsable.idResponsable) === preferido) ?? vinculos[0];
  const muestra = ejemplo ? matriculasEjemplo.find((fila) => String(fila.idMatricula) === id) : null;
  const datos = muestra ? { m: muestra, ficha: fichaEjemplo(muestra) } : registro && !ejemplo ? adaptarFicha(registro, vinculo) : null;

  const volver = (
    <Button
      component={Link}
      to={rutaVolver}
      variant="outlined"
      startIcon={<ArrowBackIcon />}
    >
      Volver
    </Button>
  );
  if (!datos) {
    const error = ejemplo || (carga?.id === id && carga.error);
    return (
      <Box sx={{ display: 'grid', gap: 2, justifyItems: 'start' }}>
        {volver}
        <Alert severity={error ? 'error' : 'info'}>
          {error ? 'No se pudo obtener la ficha de matrícula.' : 'Cargando ficha…'}
        </Alert>
      </Box>
    );
  }

  const { m, ficha } = datos;
  const papel = (
      <Tarjeta sx={{ p: { xs: 2.5, sm: 5 } }}>
        <Box component="header" className="cabecera-ficha" sx={{ display: 'flex', alignItems: 'center', gap: 2.5, pb: 2.5, borderBottom: '3px double #0D4F8B' }}>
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
          <Box className="foto-ficha" sx={{ width: 92, height: 112, flexShrink: 0, display: { xs: 'none', sm: 'grid' }, placeItems: 'center', textAlign: 'center', border: '1px dashed #8593A6', color: 'text.secondary', fontSize: 10 }}>
            FOTOGRAFÍA
            <br />3 × 4 cm
          </Box>
        </Box>

        {ejemplo && <Typography className="aviso-ficha" sx={{ mt: 1 }}>Datos de ejemplo</Typography>}
        <Parte titulo="I. DATOS DEL ALUMNO">
          <Dato ancho etiqueta="Nombre completo" valor={m.nombre} />
          <Dato etiqueta="N.º de identidad" valor={m.identidad} />
          <Dato etiqueta="Fecha de nacimiento" valor={ficha.alumno.fechaNacimiento} />
          <Dato etiqueta="Edad" valor={m.edad == null ? null : m.edad + " años"} />
          <Dato etiqueta="Teléfono/Cel." valor={ficha.alumno.telefono} />
          <Dato ancho etiqueta="Dirección actual" valor={ficha.alumno.direccion} />
          <Dato etiqueta="Curso y sección" valor={`${m.curso}-${m.seccion}`} />
          <Dato etiqueta="Jornada" valor={m.jornada} />
          <Dato etiqueta="Área" valor={m.area} />
          {m.bachillerato && <Dato ancho etiqueta="Bachillerato" valor={m.bachillerato} />}
          <Dato ancho etiqueta="Padece enfermedad" valor={ficha.salud.enfermedad} />
          <Dato ancho etiqueta="Toma medicamento" valor={ficha.salud.medicamento} />
          <Dato ancho etiqueta="Problema físico" valor={ficha.salud.problemaFisico} />
        </Parte>

        <Parte titulo="CONTACTO DE EMERGENCIA">
          <Dato etiqueta="Nombre" valor={ficha.emergencia.nombre} />
          <Dato etiqueta="Tel./Cel." valor={ficha.emergencia.telefono} />
          <Dato ancho etiqueta="Dirección" valor={ficha.emergencia.direccion} />
        </Parte>

        <Parte titulo="II. DATOS DEL PADRE O ENCARGADO">
          <Dato ancho etiqueta="Nombre y apellido" valor={ficha.responsable.nombre} />
          <Dato etiqueta="Parentesco" valor={ficha.responsable.parentesco} />
          <Dato etiqueta="N.º de identidad" valor={ficha.responsable.identidad} />
          <Dato etiqueta="Fecha de nacimiento" valor={ficha.responsable.fechaNacimiento} />
          <Dato etiqueta="Teléfono fijo" valor={ficha.responsable.telefonoFijo} />
          <Dato etiqueta="Celular" valor={ficha.responsable.celular} />
          <Dato etiqueta="Correo electrónico" valor={ficha.responsable.correo} />
          <Dato etiqueta="Ocupación" valor={ficha.responsable.ocupacion} />
          <Dato ancho etiqueta="Dirección actual" valor={ficha.responsable.direccion} />
          <Dato ancho etiqueta="Lugar de procedencia" valor={ficha.responsable.procedencia} />
        </Parte>

        <Box className="firmas-ficha" sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, mt: 8 }}>
          {['Firma del padre o encargado', 'Secretaría'].map((firma) => (
            <Typography key={firma} sx={{ borderTop: '1px solid #10233A', textAlign: 'center', pt: 0.75, fontSize: 12, fontWeight: 700 }}>
              {firma}
            </Typography>
          ))}
        </Box>
        <Box className="pie-ficha" sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 4, color: 'text.secondary', fontSize: 11.5 }}>
          <span>Fecha de matrícula: {ficha.fechaMatricula}</span>
          <span>N.º de expediente: {ficha.expediente}</span>
        </Box>
      </Tarjeta>
  );

  return (
    <Box sx={{ maxWidth: 820, mx: 'auto' }}>
      {ejemplo && <AvisoEjemplo />}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.25, mb: 2 }}>
        {volver}
        {vinculos.length > 1 && (
          <Campo label="Responsable en la ficha" select value={String(vinculo.responsable.idResponsable)}
            onChange={(evento) => setElegido({ id, responsable: evento.target.value })}>
            {vinculos.map(({ responsable }) => (
              <MenuItem key={responsable.idResponsable} value={String(responsable.idResponsable)}>{responsable.nombreCompleto}</MenuItem>
            ))}
          </Campo>
        )}
        <Button variant="contained" startIcon={<PrintOutlinedIcon />} onClick={() => window.print()}>
          Imprimir ficha
        </Button>
      </Box>
      {papel}
      {createPortal(<article className="ficha-impresion">{papel}</article>, document.body)}
    </Box>
  );
}
