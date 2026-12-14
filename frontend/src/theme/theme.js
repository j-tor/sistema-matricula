import { alpha, createTheme } from '@mui/material/styles';

// Colores institucionales (los mismos de siempre; ver docs/ESTILOS.md)
const colores = {
  azul: '#1677C8', // Azul primario
  azulOscuro: '#0D4F8B', // Azul oscuro institucional
  azulClaro: '#EAF4FC',
  dorado: '#F5B400', // Amarillo dorado
  doradoSuave: '#FFF4D1',
  exito: '#2E9E5B',
  error: '#D64545',
};

const noche = '#082F55'; // azul profundo
const celeste = '#A9D8FA'; // azul primario aclarado: legible sobre fondo azul

export const fuenteTitulos = '"Monda", "Inter", "Segoe UI", sans-serif';
export const fuenteMono = '"IBM Plex Mono", "Consolas", monospace';

// Antetítulo pequeño, monoespaciado y espaciado
export const antetituloSx = {
  fontFamily: fuenteMono,
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: '.16em',
  textTransform: 'uppercase',
  color: 'secondary.main',
};

/** Vidrio esmerilado para las superficies sobre fondo azul (inicio de sesión y menú). */
export const vidrio = {
  backgroundColor: 'rgba(255,255,255,.075)',
  backgroundImage: 'linear-gradient(160deg, rgba(255,255,255,.07), rgba(255,255,255,0) 55%)',
  backdropFilter: 'blur(22px) saturate(115%)',
  WebkitBackdropFilter: 'blur(22px) saturate(115%)',
  border: '1px solid rgba(255,255,255,.2)',
  borderTopColor: 'rgba(255,255,255,.38)',
  boxShadow: '0 24px 60px rgba(2,18,36,.32)',
};

/** Superficie de la aplicación sobre fondo blanco: borde fino y sombra amplia y suave. */
export const superficieClara = {
  backgroundColor: '#FFFFFF',
  backgroundImage: 'none',
  border: '1px solid #E2E9F1',
  boxShadow: '0 10px 30px rgba(13,79,139,.08)',
};

// Lo que cambia entre el tema claro (aplicación) y el de vidrio (sobre azul)
const modos = {
  claro: {
    paleta: {
      mode: 'light',
      primary: { main: colores.azul, light: colores.azulClaro, dark: colores.azulOscuro, contrastText: '#FFFFFF' },
      // Dorado oscurecido para que se lea como texto sobre blanco
      secondary: { main: '#946A00', light: colores.doradoSuave, contrastText: '#FFFFFF' },
      success: { main: '#23794A', contrastText: '#FFFFFF' },
      error: { main: '#C23A3A', dark: '#A82F2F', contrastText: '#FFFFFF' },
      text: { primary: '#10233A', secondary: '#55657A', disabled: '#9AA6B5' },
      divider: '#E2E9F1',
      background: { default: '#FFFFFF', paper: '#FFFFFF' },
      superficie: { suave: '#FFFFFF', hundida: '#F4F7FB' },
    },
    papel: superficieClara,
    flotante: { ...superficieClara, boxShadow: '0 20px 50px rgba(13,50,90,.2)' },
    telon: 'rgba(10,36,64,.42)',
    campo: {
      fondo: '#FFFFFF',
      foco: '#FFFFFF',
      apagado: '#F4F7FB',
      borde: '#D3DDE8',
      bordeSobre: '#9FB4CA',
      bordeApagado: '#E2E9F1',
      resalte: colores.azul,
      error: '#C23A3A',
      guia: '#8593A6',
    },
    // Botón principal: azul institucional sólido
    principal: {
      backgroundColor: colores.azulOscuro,
      color: '#FFFFFF',
      '&:hover': { backgroundColor: '#0A3F70', boxShadow: '0 10px 24px rgba(13,79,139,.25)' },
    },
    secundario: {
      color: colores.azulOscuro,
      borderColor: '#C5D5E6',
      backgroundColor: '#FFFFFF',
      '&:hover': { borderColor: colores.azul, backgroundColor: colores.azulClaro },
    },
    apagado: { backgroundColor: '#E6ECF3', color: '#8593A6' },
    alertas: [
      ['error', '#FDF0F0', '#F0C4C4', '#8F2A2A'],
      ['warning', '#FFF7DF', '#EFD46F', '#6C5010'],
      ['success', '#EEF8F2', '#B9DFC8', '#1F6340'],
      ['info', '#EAF4FC', '#BBD9F2', '#0D4F8B'],
    ],
    ayuda: { backgroundColor: noche, color: '#FFFFFF' },
  },
  vidrio: {
    paleta: {
      mode: 'dark',
      primary: { main: celeste, light: 'rgba(169,216,250,.18)', dark: colores.azulOscuro, contrastText: noche },
      secondary: { main: colores.dorado, light: 'rgba(245,180,0,.16)', contrastText: noche },
      success: { main: '#7FE0A6', contrastText: noche },
      error: { main: '#FFC4C4', dark: colores.error, contrastText: noche },
      text: { primary: '#FFFFFF', secondary: 'rgba(255,255,255,.82)', disabled: 'rgba(255,255,255,.46)' },
      divider: 'rgba(255,255,255,.16)',
      background: { default: noche, paper: '#0B3E6F' },
      superficie: { suave: 'rgba(255,255,255,.07)', hundida: 'rgba(3,24,46,.34)' },
    },
    papel: vidrio,
    flotante: { ...vidrio, backgroundColor: 'rgba(11,62,111,.92)' },
    telon: 'rgba(3,20,38,.62)',
    campo: {
      fondo: 'rgba(255,255,255,.09)',
      foco: 'rgba(255,255,255,.13)',
      apagado: 'rgba(255,255,255,.04)',
      borde: 'rgba(255,255,255,.26)',
      bordeSobre: 'rgba(255,255,255,.45)',
      bordeApagado: 'rgba(255,255,255,.12)',
      resalte: celeste,
      error: '#FFC4C4',
      guia: 'rgba(255,255,255,.62)',
    },
    // Botón principal: blanco sólido con texto azul
    principal: {
      backgroundColor: '#FFFFFF',
      color: noche,
      '&:hover': { backgroundColor: colores.azulClaro, boxShadow: '0 10px 26px rgba(2,18,36,.35)' },
    },
    secundario: {
      color: '#FFFFFF',
      borderColor: 'rgba(255,255,255,.34)',
      backgroundColor: 'rgba(255,255,255,.07)',
      '&:hover': { borderColor: 'rgba(255,255,255,.6)', backgroundColor: 'rgba(255,255,255,.14)' },
    },
    apagado: { backgroundColor: 'rgba(255,255,255,.2)', color: 'rgba(255,255,255,.55)' },
    alertas: [
      ['error', 'rgba(214,69,69,.3)', 'rgba(255,196,196,.55)', '#FFFFFF'],
      ['warning', 'rgba(245,180,0,.2)', 'rgba(245,180,0,.55)', '#FFFFFF'],
      ['success', 'rgba(46,158,91,.32)', 'rgba(127,224,166,.55)', '#FFFFFF'],
      ['info', 'rgba(22,119,200,.32)', 'rgba(169,216,250,.5)', '#FFFFFF'],
    ],
    ayuda: { backgroundColor: '#FFFFFF', color: noche },
  },
};

const crearTema = (modo) =>
  createTheme({
    palette: { ...modo.paleta, institucional: colores },
    typography: {
      fontFamily: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'].join(','),
      button: {
        textTransform: 'none', // Sin MAYÚSCULAS en botones
        fontWeight: 600,
      },
    },
    shape: { borderRadius: 8 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          // Los títulos usan la tipografía de rótulo
          'h1.MuiTypography-root, h2.MuiTypography-root, h3.MuiTypography-root, h4.MuiTypography-root': {
            fontFamily: fuenteTitulos,
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { ...modo.papel, borderRadius: 22 } } },
      MuiPopover: { styleOverrides: { paper: { ...modo.flotante, borderRadius: 16 } } },
      MuiDialog: { styleOverrides: { paper: { ...modo.flotante, borderRadius: 24 } } },
      MuiBackdrop: {
        styleOverrides: {
          root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: modo.telon, backdropFilter: 'blur(4px)' } },
        },
      },
      MuiDialogTitle: { styleOverrides: { root: { fontFamily: fuenteTitulos } } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { minHeight: 42, paddingInline: 20, borderRadius: 16 } },
        variants: [
          { props: { variant: 'contained', color: 'primary' }, style: modo.principal },
          {
            props: { variant: 'contained', color: 'error' },
            style: { backgroundColor: colores.error, color: '#FFFFFF', '&:hover': { backgroundColor: '#BD3232' } },
          },
          { props: { variant: 'outlined', color: 'primary' }, style: modo.secundario },
          // Un botón deshabilitado no debe parecer disponible
          {
            props: ({ ownerState }) => ownerState.disabled && ownerState.variant === 'contained',
            style: { '&.Mui-disabled': modo.apagado },
          },
        ],
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: 14 } } },
      // Campos de esquinas amplias
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 15,
            backgroundColor: modo.campo.fondo,
            transition: 'background-color .18s, box-shadow .18s',
            '& .MuiOutlinedInput-notchedOutline': { borderColor: modo.campo.borde },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: modo.campo.bordeSobre },
            '&.Mui-focused': {
              backgroundColor: modo.campo.foco,
              boxShadow: `0 0 0 3px ${alpha(modo.campo.resalte, 0.2)}`,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1, borderColor: modo.campo.resalte },
            '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: modo.campo.error },
            '&.Mui-disabled': { backgroundColor: modo.campo.apagado },
            '&.Mui-disabled .MuiOutlinedInput-notchedOutline': { borderColor: modo.campo.bordeApagado },
          },
          input: {
            // El calendario y demás controles nativos siguen el modo del tema
            colorScheme: modo.paleta.mode,
            '&::placeholder': { color: modo.campo.guia, opacity: 1 },
          },
        },
      },
      MuiAlert: {
        styleOverrides: { root: { borderRadius: 16, boxShadow: 'none' } },
        variants: modo.alertas.map(([severity, fondo, borde, color]) => ({
          props: { severity },
          style: { backgroundColor: fondo, backgroundImage: 'none', border: `1px solid ${borde}`, color },
        })),
      },
      MuiTooltip: { styleOverrides: { tooltip: { ...modo.ayuda, borderRadius: 8, fontWeight: 600 } } },
    },
  });

// La aplicación usa el tema claro; el inicio de sesión y el menú, el de vidrio sobre azul
export const temaVidrio = crearTema(modos.vidrio);
export default crearTema(modos.claro);
