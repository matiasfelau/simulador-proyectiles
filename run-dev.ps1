param(
  [string]$BackendCmd = "python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000",
  [string]$FrontendCmd = "npm run dev"
)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"

if (-not (Test-Path (Join-Path $frontendDir "package.json"))) {
  Write-Error "No se encontro frontend/package.json."
  exit 1
}

$viteCmd = Join-Path $frontendDir "node_modules\.bin\vite.cmd"
$needsFrontendInstall = -not (Test-Path $viteCmd)

if ($needsFrontendInstall) {
  $frontendLauncher = "Set-Location '$frontendDir'; Write-Host 'Instalando dependencias del frontend...'; npm install; if (`$LASTEXITCODE -ne 0) { Write-Error 'Fallo la instalacion de dependencias (npm install).'; exit 1 }; $FrontendCmd"
} else {
  $frontendLauncher = "Set-Location '$frontendDir'; $FrontendCmd"
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendLauncher

$backendMainPy = Join-Path $backendDir "main.py"
$hasCustomBackendCmd = $PSBoundParameters.ContainsKey("BackendCmd")

if ((Test-Path $backendMainPy) -or $hasCustomBackendCmd) {
  $backendLauncher = "Set-Location '$backendDir'; $BackendCmd"
  Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendLauncher
  Write-Host "Frontend y backend iniciados en terminales separadas."
  exit 0
}

Write-Warning "No se encontro backend/main.py, asi que solo se inicio el frontend."
Write-Host "Si tu backend se arranca distinto, ejecuta: .\\run-dev.ps1 -BackendCmd '<tu comando>'"
