# Demo pública del Escudo de Pago: prende la app y un túnel de Cloudflare para abrirla desde cualquier celular.
# Uso: clic derecho > "Ejecutar con PowerShell", o en la terminal:  powershell -ExecutionPolicy Bypass -File .\demo-publica.ps1
# Necesita cloudflared (winget install --id Cloudflare.cloudflared). No usa cuentas ni claves.

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$exe = Get-ChildItem "C:\Program Files*\cloudflared\cloudflared.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
if (-not $exe) { $exe = (Get-Command cloudflared -ErrorAction SilentlyContinue).Source }
if (-not $exe) { Write-Host "Falta cloudflared. Instálalo con: winget install --id Cloudflare.cloudflared"; exit 1 }

# 1. Túnel: Cloudflare entrega una dirección pública nueva cada vez.
$log = Join-Path $env:TEMP "escudo-tunel.log"
Remove-Item $log -ErrorAction SilentlyContinue
$tunel = Start-Process -FilePath $exe -ArgumentList "tunnel", "--url", "http://localhost:3000", "--no-autoupdate" -RedirectStandardError $log -WindowStyle Hidden -PassThru
$url = $null
for ($i = 0; $i -lt 40 -and -not $url; $i++) {
  Start-Sleep 1
  $m = Select-String -Path $log -Pattern "https://[a-z0-9-]+\.trycloudflare\.com" -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($m) { $url = $m.Matches[0].Value }
}
if (-not $url) { Write-Host "No se pudo crear el túnel. Revisa tu internet."; Stop-Process -Id $tunel.Id -ErrorAction SilentlyContinue; exit 1 }

# 2. La app usa esa dirección en los links que comparte (solo cambia la línea ESCUDO_URL_BASE de .env.local).
$envFile = Join-Path $PSScriptRoot ".env.local"
$lineas = if (Test-Path $envFile) { [IO.File]::ReadAllLines($envFile) } else { @() }
if ($lineas -match "^ESCUDO_URL_BASE=") { $lineas = $lineas -replace "^ESCUDO_URL_BASE=.*", "ESCUDO_URL_BASE=$url" } else { $lineas += "ESCUDO_URL_BASE=$url" }
[IO.File]::WriteAllLines($envFile, $lineas, (New-Object System.Text.UTF8Encoding($false)))

Write-Host ""
Write-Host "==============================================="
Write-Host " Abre la demo aquí (también en el celular):"
Write-Host " $url/escudo"
Write-Host " Usa SIEMPRE esta dirección, no localhost."
Write-Host " Para apagar: Ctrl + C en esta ventana."
Write-Host "==============================================="
Write-Host ""

# 3. La app. Al cerrarla, también se apaga el túnel.
try { npm run dev } finally { Stop-Process -Id $tunel.Id -ErrorAction SilentlyContinue }
