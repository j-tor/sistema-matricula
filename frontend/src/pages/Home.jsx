import { Link, useOutletContext } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PageIntro from '../components/layout/PageIntro';
import StatCard from '../components/inicio/StatCard';
import GraficoPorCurso from '../components/inicio/GraficoPorCurso';
import PorMatriculador from '../components/inicio/PorMatriculador';
import ResumenPorSeccion from '../components/inicio/ResumenPorSeccion';
import useResumenInicio from '../components/inicio/useResumenInicio';

const saludo = () => {
  const hora = new Date().getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 18) return 'Buenas tardes';
  return 'Buenas noches';
};

function Home() {
  const { usuario, anioLectivo } = useOutletContext();
  const nombre = usuario.nombreCompleto.split(' ')[0];
  const { resumen, cargando, error, reintentar } = useResumenInicio(anioLectivo);
  const totales = resumen?.totales;

  return (
    <>
      <PageIntro
        antetitulo={`AÑO LECTIVO SELECCIONADO: ${anioLectivo || 'Cargando...'}`}
        titulo={`${saludo()}, ${nombre}`}
        descripcion="Consulte el estado actual de las matrículas del centro educativo."
        acciones={
          <Button component={Link} to="/nueva-matricula" variant="contained" startIcon={<NoteAddOutlinedIcon />}>
            Registrar nueva matrícula
          </Button>
        }
      />

      {cargando && <LinearProgress sx={{ mb: 2.25 }} />}

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2.25 }}
          action={
            <Button color="inherit" size="small" onClick={reintentar}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {resumen && (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2, mb: 2.25 }}>
            <StatCard
              icono={PeopleOutlinedIcon}
              color="azul"
              titulo="Total de matriculados"
              valor={totales.matriculados}
              detalle={
                <>
                  <b>+{totales.nuevosSemana}</b> en los últimos 7 días
                </>
              }
            />
            <StatCard
              icono={MenuBookOutlinedIcon}
              color="dorado"
              titulo="Por curso"
              valor={totales.promedioPorCurso}
              detalle="Promedio por curso"
            />
            <StatCard
              icono={DescriptionOutlinedIcon}
              color="marino"
              titulo="Por bachillerato"
              valor={totales.bachillerato}
              detalle="10mo a 12vo"
            />
            <StatCard
              icono={PersonOutlinedIcon}
              color="verde"
              titulo="Mis matrículas"
              valor={totales.misMatriculas}
              detalle={`${totales.porcentajeMias}% del total`}
            />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.65fr 1fr' }, gap: 2.25, mb: 2.25 }}>
            <GraficoPorCurso datos={resumen.porCurso} />
            <PorMatriculador matriculadores={resumen.porMatriculador} hoy={resumen.hoy} />
          </Box>

          <Box sx={{ mb: 2.25 }}>
            <GraficoPorCurso
              datos={resumen.porBachillerato}
              campo="bachillerato"
              titulo="Estudiantes por bachillerato"
              descripcion="Matrículas vigentes de 10mo a 12vo"
              vacio="Todavía no hay estudiantes de bachillerato en este año."
              anchoBarra={140}
            />
          </Box>

          <ResumenPorSeccion secciones={resumen.porSeccion} anio={resumen.anio} />
        </>
      )}
    </>
  );
}

export default Home;
