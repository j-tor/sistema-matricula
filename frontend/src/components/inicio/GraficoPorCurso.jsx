import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tarjeta, { TarjetaEncabezado } from '../ui/Tarjeta';

const ALTURA_MAXIMA = 190; // px que ocupa una barra con el valor más alto de la escala
const DIVISIONES = 4;

// Gráfico de barras: estudiantes matriculados por curso
export default function GraficoPorCurso({ datos = [] }) {
  // La escala se ajusta a los datos y siempre se divide en números enteros
  const tope = Math.max(DIVISIONES, Math.ceil(Math.max(0, ...datos.map((d) => d.estudiantes)) / DIVISIONES) * DIVISIONES);
  const escala = Array.from({ length: DIVISIONES + 1 }, (_, i) => tope - (tope / DIVISIONES) * i);
  const paso = ALTURA_MAXIMA / DIVISIONES;

  return (
    <Tarjeta sx={{ minHeight: 325 }}>
      <TarjetaEncabezado
        titulo="Estudiantes por curso"
        descripcion="Distribución de matrículas vigentes"
        extra={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary', fontSize: 11 }}>
            <Box component="i" sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: 'primary.main' }} />
            Estudiantes
          </Box>
        }
      />
      <Box sx={{ height: 235, display: 'flex' }}>
        <Box
          sx={{
            width: 35,
            pt: '14px',
            pb: '19px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: 'text.secondary',
            fontSize: 10,
          }}
        >
          {escala.map((valor) => (
            <span key={valor}>{valor}</span>
          ))}
        </Box>
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'flex-end',
              borderBottom: 1,
              borderColor: 'divider',
              background: `repeating-linear-gradient(to top, transparent 0, transparent ${paso - 1}px, #EDF1F6 ${paso - 1}px, #EDF1F6 ${paso}px)`,
            }}
          >
            {datos.map(({ curso, estudiantes }) => (
              <Box key={curso} sx={{ width: 50, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 700, fontSize: 11, mb: 0.625 }}>{estudiantes}</Typography>
                <Box
                  sx={{
                    width: 28,
                    height: (estudiantes / tope) * ALTURA_MAXIMA,
                    background: 'linear-gradient(#2789D6, #0D4F8B)',
                    borderRadius: '10px 10px 0 0',
                  }}
                />
              </Box>
            ))}
          </Box>
          <Box sx={{ height: 25, display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
            {datos.map(({ curso }) => (
              <Typography key={curso} sx={{ width: 50, textAlign: 'center', fontSize: 11, fontWeight: 700, color: 'text.secondary' }}>
                {curso}
              </Typography>
            ))}
          </Box>
        </Box>
      </Box>
    </Tarjeta>
  );
}
