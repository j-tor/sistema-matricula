import Box from '@mui/material/Box';
import logoColegio from '../../assets/logo-colegio.jpg';

/**
 * Logo oficial del CEMG Técnico "Dr. Jorge Fidel Durón".
 * La imagen tiene fondo blanco, así que se muestra como una insignia circular
 * para que se vea bien también sobre azul.
 * - large: versión grande para espacios destacados.
 * - mono: versión en grises para documentos impresos.
 */
export default function Logo({ large = false, mono = false, sx }) {
  const size = large ? 112 : 64;

  return (
    <Box
      sx={{
        width: size,
        height: size,
        flex: '0 0 auto',
        p: '2px',
        borderRadius: '50%',
        bgcolor: '#FFFFFF',
        ...sx,
      }}
    >
      <Box
        component="img"
        src={logoColegio}
        alt="Logo del CEMG Técnico Dr. Jorge Fidel Durón"
        width={size}
        height={size}
        sx={{
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          borderRadius: '50%',
          filter: mono ? 'grayscale(1)' : 'none',
        }}
      />
    </Box>
  );
}
