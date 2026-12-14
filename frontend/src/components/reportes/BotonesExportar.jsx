import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import DownloadIcon from '@mui/icons-material/Download';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import { generarExcel, generarPdf } from './exportarListados';

export default function BotonesExportar({ titulo, columnas, filas, detalle }) {
  const [enCurso, setEnCurso] = useState(false);
  const [error, setError] = useState('');
  const bloqueado = enCurso || filas.length === 0;

  async function descargar(generar, extension) {
    setEnCurso(true);
    setError('');
    try {
      const exportables = columnas.filter(({ valor }) => valor);
      const datos = filas.map((fila, indice) => exportables.map(({ valor }) => valor(fila, indice)));
      const archivo = await generar(titulo, exportables.map(({ titulo }) => titulo), datos, detalle);
      const url = URL.createObjectURL(archivo);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = titulo.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.' + extension;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError(`No se pudo descargar el archivo ${extension === 'xlsx' ? 'Excel' : 'PDF'}.`);
    } finally {
      setEnCurso(false);
    }
  }

  return (
    <>
      <Button variant="outlined" startIcon={<PrintOutlinedIcon />} disabled={bloqueado} onClick={() => window.print()}>
        Imprimir listado
      </Button>
      <Button variant="outlined" startIcon={<DownloadIcon />} disabled={bloqueado} onClick={() => descargar(generarExcel, 'xlsx')}>
        Exportar a Excel
      </Button>
      <Button variant="contained" startIcon={<DownloadIcon />} disabled={bloqueado} onClick={() => descargar(generarPdf, 'pdf')}>
        Descargar PDF
      </Button>
      <Snackbar open={Boolean(error)} autoHideDuration={6000} onClose={() => setError('')}>
        <Alert severity="error" onClose={() => setError('')}>{error}</Alert>
      </Snackbar>
    </>
  );
}
