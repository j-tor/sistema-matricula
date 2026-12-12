param([switch]$Silencioso)
foreach ($puerto in 3005, 5174) {
  $conexiones = Get-NetTCPConnection -LocalPort $puerto -State Listen -ErrorAction SilentlyContinue
  foreach ($c in $conexiones) {
    Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
  }
}
if (-not $Silencioso) {
  Write-Host "Sistema detenido." -ForegroundColor Green
  Start-Sleep -Seconds 2
}
