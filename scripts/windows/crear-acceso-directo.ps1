# Crea el acceso directo "Sistema de Matricula" en el escritorio.
$raiz = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$escritorio = [Environment]::GetFolderPath("Desktop")
$shell = New-Object -ComObject WScript.Shell

function Crear($nombre, $bat, $ventana) {
  $acceso = $shell.CreateShortcut((Join-Path $escritorio "$nombre.lnk"))
  $acceso.TargetPath = Join-Path $PSScriptRoot $bat
  $acceso.WorkingDirectory = $raiz
  $acceso.IconLocation = (Join-Path $PSScriptRoot "icono.ico")
  $acceso.WindowStyle = $ventana
  $acceso.Save()
}
Crear "Sistema de Matricula" "iniciar-sistema.bat" 1
Crear "Detener Sistema de Matricula" "detener-sistema.bat" 7
Write-Host "Accesos directos creados en el escritorio."
