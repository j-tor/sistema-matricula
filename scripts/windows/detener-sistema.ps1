param([switch]$Silencioso)
foreach ($puerto in 3005, 5174) {
  $conexiones = Get-NetTCPConnection -LocalPort $puerto -State Listen -ErrorAction SilentlyContinue
  foreach ($c in $conexiones) {
    # Solo se cierra el backend y el frontend (node); nunca otros programas como Docker
    $proceso = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
    if ($proceso.ProcessName -eq "node") {
      Stop-Process -Id $proceso.Id -Force -ErrorAction SilentlyContinue
    } elseif ($proceso) {
      Write-Warning "El puerto $puerto lo usa otro programa ($($proceso.ProcessName)). No se cerró."
    }
  }
}
if (-not $Silencioso) {
  Write-Host "Sistema detenido." -ForegroundColor Green
  Start-Sleep -Seconds 2
}
