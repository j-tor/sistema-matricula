import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import { ThemeProvider } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Logo from '../components/ui/Logo';
import { antetituloSx, temaVidrio } from '../theme/theme';
import api, { guardarSesion } from '../services/api';

// En esta pantalla el texto de guía va dentro del campo; el nombre se conserva para lectores de pantalla
function Campo({ label, ...props }) {
  return (
    <TextField
      fullWidth
      required
      placeholder={label}
      sx={{ mb: 1.5, '& .MuiOutlinedInput-input': { py: 1.625, fontSize: 15 } }}
      {...props}
      slotProps={{ htmlInput: { 'aria-label': label } }}
    />
  );
}

function mensajeDeError(respuesta) {
  if (respuesta?.status === 400 || respuesta?.status === 401) return 'Usuario o contraseña incorrectos.';
  if (respuesta?.status === 429) {
    const minutos = Math.ceil(Number(respuesta.headers?.['retry-after']) / 60);
    const espera = minutos > 0 ? `${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}` : 'unos minutos';
    return `Demasiados intentos fallidos. Espere ${espera} e intente de nuevo.`;
  }
  return 'No se pudo conectar con el servidor. Intente de nuevo.';
}

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (enviando) return;
    if (!usuario.trim() || !contrasena) {
      setError('Ingrese su usuario y contraseña.');
      return;
    }
    setError('');
    setEnviando(true);
    try {
      const { data } = await api.post('/autenticacion/login', { username: usuario, password: contrasena });
      guardarSesion(data);
      navigate(state?.destino ?? '/', { replace: true });
    } catch (causa) {
      setError(mensajeDeError(causa.response));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <ThemeProvider theme={temaVidrio}>
    <Box className="fondo-fluido" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: { xs: 2, sm: 6 } }}>
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 400,
          px: { xs: 3, sm: 4 },
          pt: 4.5,
          pb: 3,
          textAlign: 'center',
          animation: 'entrar .6s ease both',
        }}
      >
        {/* Identidad institucional */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, mb: 3.5 }}>
          <Logo large sx={{ mb: 1 }} />
          <Typography sx={antetituloSx}>CEMG Técnico</Typography>
          <Typography sx={{ fontSize: 15, fontWeight: 600 }}>“Dr. Jorge Fidel Durón”</Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: 11.5 }}>San Francisco de Yojoa, Cortés</Typography>
        </Box>

        {/* La clave cambia con cada mensaje para repetir la sacudida */}
        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit}
          sx={{ animation: error ? 'sacudir .4s ease' : 'none' }}
        >
          <Typography component="h2" sx={{ fontSize: 24, fontWeight: 700, mb: 1 }}>
            Iniciar sesión
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: 13, mb: 2.5 }}>
            Ingrese su usuario y contraseña para entrar al sistema de matrícula.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 1.5, textAlign: 'left' }}>
              {error}
            </Alert>
          )}

          <Campo
            label="Usuario"
            name="username"
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            error={Boolean(error && !usuario.trim())}
          />
          <Campo
            label="Contraseña"
            type="password"
            name="password"
            autoComplete="current-password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            error={Boolean(error && !contrasena)}
          />

          <Box sx={{ textAlign: 'left' }}>
            <FormControlLabel
              control={<Checkbox size="small" />}
              label="Recordar usuario"
              sx={{ mb: 1.5, '& .MuiFormControlLabel-label': { fontSize: 12.5, color: 'text.secondary' } }}
            />
          </Box>

          <Button type="submit" variant="contained" fullWidth disabled={enviando} sx={{ height: 48, fontSize: 15 }}>
            Ingresar
          </Button>
        </Box>

        <Box sx={{ mt: 3, pt: 2.25, borderTop: 1, borderColor: 'divider', color: 'text.secondary' }}>
          <Typography sx={{ fontSize: 11.5, fontWeight: 600 }}>Acceso exclusivo para personal autorizado</Typography>
          <Typography sx={{ fontSize: 10.5, mt: 0.25 }}>Centro educativo gubernamental</Typography>
        </Box>
      </Paper>
    </Box>
    </ThemeProvider>
  );
}
