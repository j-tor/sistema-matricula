import { NavLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { ThemeProvider } from '@mui/material/styles';
import Logo from '../ui/Logo';
import CerrarSesionButton from '../ui/CerrarSesionButton';
import menu from './menu';
import { antetituloSx, fuenteTitulos, temaVidrio } from '../../theme/theme';

const PANEL = 250;
const MARGEN = 16;
// Espacio horizontal que ocupa el menú, contando su margen
export const SIDEBAR_WIDTH = PANEL + MARGEN;

const itemSx = {
  position: 'relative',
  height: 46,
  px: 1.75,
  gap: 1.5,
  flexShrink: 0,
  justifyContent: 'flex-start',
  color: 'text.secondary',
  fontSize: 14,
  fontWeight: 500,
  borderRadius: '15px',
  '&:hover': { bgcolor: 'rgba(255,255,255,.1)', color: '#FFFFFF' },
  // NavLink agrega la clase "active" a la opción de la página actual
  '&.active, &.active:hover': {
    bgcolor: '#FFFFFF',
    color: 'secondary.contrastText',
    fontWeight: 700,
    boxShadow: '0 10px 24px rgba(2,18,36,.3)',
  },
  // Punto dorado que acompaña a la opción actual
  '&.active::after': {
    content: '""',
    position: 'absolute',
    right: 14,
    width: 8,
    height: 8,
    borderRadius: '50%',
    bgcolor: 'secondary.main',
  },
  '&.active .atajo': { display: 'none' },
};

export default function Sidebar({ esAdmin = false }) {
  return (
    <ThemeProvider theme={temaVidrio}>
    <Box
      component="aside"
      className="fondo-fluido"
      sx={{
        borderRadius: '24px',
        boxShadow: '0 18px 40px rgba(13,79,139,.22)',
        width: PANEL,
        color: '#FFFFFF',
        position: 'fixed',
        top: MARGEN,
        bottom: MARGEN,
        left: MARGEN,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 20,
        overflowY: 'auto',
      }}
    >
      {/* Identidad institucional */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.5, pt: 3.25, pb: 2.75 }}>
        <Logo />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography sx={{ fontFamily: fuenteTitulos, fontSize: 16, fontWeight: 700 }}>CEMG Técnico</Typography>
          <Typography sx={{ fontSize: 11, color: 'text.secondary', lineHeight: 1.35 }}>“Dr. Jorge Fidel Durón”</Typography>
        </Box>
      </Box>
      <Box sx={{ mx: 2.5, mb: 2, height: '1px', flexShrink: 0, bgcolor: 'divider' }} />

      {/* Opciones del menú */}
      <Box component="nav" sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, px: 1.5 }}>
        {menu.filter((opcion) => !opcion.soloAdmin || esAdmin).map(({ label, path, icon: Icon, atajo }) => (
          <ButtonBase key={path} component={NavLink} to={path} end={path === '/'} sx={itemSx}>
            <Icon sx={{ fontSize: 20 }} />
            <span>{label}</span>
            {atajo && (
              <Box
                component="span"
                className="atajo"
                sx={{
                  ml: 'auto',
                  width: 24,
                  height: 24,
                  borderRadius: '8px',
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: 'rgba(255,255,255,.13)',
                }}
              >
                +
              </Box>
            )}
          </ButtonBase>
        ))}
      </Box>

      {/* Ubicación del centro educativo */}
      <Box
        sx={{
          mt: 'auto',
          mx: 1.5,
          mb: 1.5,
          p: 1.75,
          bgcolor: 'superficie.hundida',
          border: 1,
          borderColor: 'divider',
          borderRadius: '16px',
        }}
      >
        <Typography sx={{ ...antetituloSx, fontSize: 9.5 }}>
          Centro educativo
        </Typography>
        <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.75, lineHeight: 1.6 }}>
          San Francisco de Yojoa
          <br />
          Cortés, Honduras
        </Typography>
      </Box>

      <CerrarSesionButton
        sx={{
          ...itemSx,
          mx: 1.5,
          mb: 1.5,
          height: 46,
          border: '1px solid rgba(255,255,255,.2)',
          '& .MuiButton-startIcon': { mr: 0, ml: 0 },
        }}
      />
    </Box>
    </ThemeProvider>
  );
}
