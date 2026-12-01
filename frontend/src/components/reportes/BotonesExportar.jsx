import Button from '@mui/material/Button';
import DownloadIcon from '@mui/icons-material/Download';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';

// Botones de salida de un listado. `onAccion` recibe el nombre de lo que se pidió.
export default function BotonesExportar({ onAccion }) {
  return (
    <>
      <Button variant="outlined" startIcon={<PrintOutlinedIcon />} onClick={() => onAccion('Imprimir listado')}>
        Imprimir listado
      </Button>
      <Button variant="outlined" startIcon={<DownloadIcon />} onClick={() => onAccion('Exportar a Excel')}>
        Exportar a Excel
      </Button>
      <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => onAccion('Descargar PDF')}>
        Descargar PDF
      </Button>
    </>
  );
}
