# Inicia el Sistema de Matricula (backend + frontend) usando PostgreSQL local.
$ErrorActionPreference = "Stop"
$raiz = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
Set-Location $raiz
$envBackend = Join-Path $raiz "backend\.env"
$marca = Join-Path $raiz "backend\.sistema-inicializado"
$huella = Join-Path $raiz "backend\.ultima-compilacion"

function Fallo($mensaje) {
  Write-Host ""
  Write-Host "ERROR: $mensaje" -ForegroundColor Red
  Read-Host "Presione Enter para cerrar"
  exit 1
}

function Paso($texto) { Write-Host ""; Write-Host "==> $texto" -ForegroundColor Cyan }

Write-Host "Sistema de Matricula Estudiantil - CEMG Dr. Jorge Fidel Duron" -ForegroundColor Green

# 1. Programas necesarios
Paso "Revisando Node.js y pnpm"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Fallo "Node.js no esta instalado. Instalelo desde https://nodejs.org" }
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
  Write-Host "Instalando pnpm..."
  npm install -g pnpm
  if ($LASTEXITCODE -ne 0) { Fallo "No se pudo instalar pnpm." }
}

# 2. Configuracion de la base de datos (solo la primera vez)
if (-not (Test-Path $envBackend)) {
  Paso "Configuracion inicial de PostgreSQL"
  $usuario = Read-Host "Usuario de PostgreSQL [postgres]"
  if (-not $usuario) { $usuario = "postgres" }
  $clave = Read-Host "Contrasena de PostgreSQL"
  $puerto = Read-Host "Puerto de PostgreSQL [5432]"
  if (-not $puerto) { $puerto = "5432" }
  $claveUrl = [uri]::EscapeDataString($clave)
  $url = "postgresql://${usuario}:${claveUrl}@localhost:${puerto}/sistema_matricula"

  # Un administrador (el unico que puede cambiar contrasenas) y dos matriculadores
  $seed = @{}
  $titulos = @{ 1 = "el ADMINISTRADOR"; 2 = "el matriculador 1 de 2"; 3 = "el matriculador 2 de 2" }
  $logins = @()
  foreach ($n in 1, 2, 3) {
    Write-Host ""
    Write-Host "Cree $($titulos[$n]):"
    foreach ($dato in @(@("NAME", "Nombre completo"), @("USERNAME", "Nombre de usuario"), @("PASSWORD", "Contrasena del usuario"))) {
      do {
        $valor = Read-Host $dato[1]
        $valido = $valor.Trim() -and $valor -notmatch "['$]"
        if ($dato[0] -eq "USERNAME" -and $logins -contains $valor) { $valido = $false }
        if ($dato[0] -eq "PASSWORD" -and $valor.Length -lt 8) { $valido = $false }
        if (-not $valido) { Write-Host "No puede quedar vacio, llevar comilla simple o signo de dolar, ni repetir un usuario anterior. La contrasena necesita 8 caracteres o mas." -ForegroundColor Yellow }
      } until ($valido)
      $seed["SEED_USER_${n}_$($dato[0])"] = $valor
    }
    $logins += $seed["SEED_USER_${n}_USERNAME"]
  }

  $plantilla = Get-Content (Join-Path $raiz "backend\.env.example") -Encoding UTF8
  $salida = foreach ($linea in $plantilla) {
    if ($linea -match "^DATABASE_URL=") { "DATABASE_URL=$url" }
    elseif ($linea -match "^NODE_ENV=") { "NODE_ENV=production" }
    elseif ($linea -match "^(SEED_USER_[123]_(NAME|USERNAME|PASSWORD))=") { "$($Matches[1])='$($seed[$Matches[1]])'" }
    else { $linea }
  }
  [System.IO.File]::WriteAllLines($envBackend, $salida, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "Configuracion guardada en backend\.env"
}

# 3. Leer la conexion
$lineaUrl = (Get-Content $envBackend -Encoding UTF8 | Where-Object { $_ -match "^DATABASE_URL=" } | Select-Object -First 1)
if (-not $lineaUrl) { Fallo "backend\.env no tiene DATABASE_URL." }
$uri = [System.Uri]($lineaUrl -replace "^DATABASE_URL=", "")
$partes = $uri.UserInfo.Split(":", 2)
$usuarioBd = [uri]::UnescapeDataString($partes[0])
$claveBd = [uri]::UnescapeDataString($partes[1])
$hostBd = $uri.Host
$puertoBd = $uri.Port
$nombreBd = $uri.AbsolutePath.TrimStart("/")

# 4. Crear la base de datos si no existe
Paso "Conectando con PostgreSQL"
$psql = Get-Command psql -ErrorAction SilentlyContinue
if ($psql) { $psql = $psql.Source }
else {
  $psql = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\psql.exe" -ErrorAction SilentlyContinue |
    Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $psql) { Fallo "No se encontro psql. Verifique que PostgreSQL este instalado." }

$env:PGPASSWORD = $claveBd
$existe = & $psql -h $hostBd -p $puertoBd -U $usuarioBd -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$nombreBd'" 2>&1
if ($LASTEXITCODE -ne 0) {
  Fallo "No se pudo conectar a PostgreSQL ($hostBd`:$puertoBd). Revise que el servicio este encendido y que el usuario y la contrasena de backend\.env sean correctos.`n$existe"
}
if (("$existe").Trim() -ne "1") {
  Write-Host "Creando la base de datos $nombreBd..."
  & $psql -h $hostBd -p $puertoBd -U $usuarioBd -d postgres -c "CREATE DATABASE `"$nombreBd`"" | Out-Null
  if ($LASTEXITCODE -ne 0) { Fallo "No se pudo crear la base de datos." }
}
Remove-Item Env:\PGPASSWORD

# 5. Dependencias y compilacion
if (-not (Test-Path (Join-Path $raiz "node_modules"))) {
  Paso "Instalando dependencias (solo la primera vez, puede tardar)"
  pnpm install
  if ($LASTEXITCODE -ne 0) { Fallo "Fallo la instalacion de dependencias." }
}

$actual = ""
if (Get-Command git -ErrorAction SilentlyContinue) { $actual = (git rev-parse HEAD 2>$null) }
$anterior = ""
if (Test-Path $huella) { $anterior = (Get-Content $huella -Raw).Trim() }
$compilado = (Test-Path (Join-Path $raiz "backend\dist\main.js")) -and (Test-Path (Join-Path $raiz "frontend\dist\index.html"))
if (-not $compilado -or ($actual -and $actual -ne $anterior)) {
  Paso "Compilando el sistema"
  # Ruta relativa: cada computadora de la red llama al mismo servidor que le abrio la pagina,
  # en lugar de usar la direccion "localhost" de frontend/.env
  $env:VITE_API_URL = "/api"
  pnpm build
  if ($LASTEXITCODE -ne 0) { Fallo "Fallo la compilacion." }
  if ($actual) { Set-Content $huella $actual }
}

# 6. Tablas y datos iniciales
Paso "Actualizando la base de datos"
pnpm --filter backend db:migrate
if ($LASTEXITCODE -ne 0) { Fallo "Fallaron las migraciones de la base de datos." }
if (-not (Test-Path $marca)) {
  pnpm --filter backend db:seed
  if ($LASTEXITCODE -ne 0) { Fallo "Fallo la carga de datos iniciales." }
  Set-Content $marca "ok"
}

# 7. Detener lo que estuviera corriendo y arrancar
& (Join-Path $PSScriptRoot "detener-sistema.ps1") -Silencioso

foreach ($puerto in 3005, 5174) {
  if (Get-NetTCPConnection -LocalPort $puerto -State Listen -ErrorAction SilentlyContinue) {
    Fallo "El puerto $puerto esta ocupado por otro programa (por ejemplo, Docker). Cierrelo y vuelva a intentar."
  }
}

Paso "Iniciando backend y frontend"
Start-Process -FilePath "cmd.exe" -ArgumentList "/c pnpm --filter backend start" -WorkingDirectory $raiz -WindowStyle Minimized
Start-Process -FilePath "cmd.exe" -ArgumentList "/c pnpm --filter frontend preview --host --port 5174 --strictPort" -WorkingDirectory $raiz -WindowStyle Minimized

$listo = $false
for ($i = 0; $i -lt 60; $i++) {
  Start-Sleep -Seconds 1
  try {
    $r = Invoke-WebRequest "http://localhost:3005/health" -UseBasicParsing -TimeoutSec 2
    if ($r.StatusCode -eq 200) { $listo = $true; break }
  } catch { }
}
if (-not $listo) { Fallo "El backend no respondio. Revise la ventana minimizada del backend." }

# 8. Acceso desde otras computadoras
$ip = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notmatch "^(127|169\.254)" -and $_.PrefixOrigin -ne "WellKnown" } |
  Select-Object -First 1 -ExpandProperty IPAddress
try {
  if (-not (Get-NetFirewallRule -DisplayName "Sistema Matricula" -ErrorAction SilentlyContinue)) {
    New-NetFirewallRule -DisplayName "Sistema Matricula" -Direction Inbound -Protocol TCP -LocalPort 5174 -Action Allow -Profile Private,Domain | Out-Null
  }
} catch {
  Write-Host "Aviso: para que otras computadoras entren, ejecute este programa una vez como administrador (permite el puerto 5174 en el firewall)." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Sistema listo." -ForegroundColor Green
Write-Host "  En esta computadora:   http://localhost:5174"
if ($ip) { Write-Host "  En las demas del colegio: http://${ip}:5174" -ForegroundColor Yellow }
Start-Process "http://localhost:5174"
Write-Host ""
Write-Host "Puede cerrar esta ventana. Para apagar el sistema use 'Detener sistema'."
Start-Sleep -Seconds 8
