$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

docker compose up --build
