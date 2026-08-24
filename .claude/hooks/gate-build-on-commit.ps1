# Bloquea "git commit" si la build de produccion no pasa.
#
# Motivo: este repo no tiene tests ni linter, asi que "npm run build" es el UNICO gate que
# valida plantillas (strictTemplates). Sin el es posible commitear un estado que compila en
# tsc y revienta en Vercel.
#
# Escape: incluye [skip-build] en el mensaje del commit.
#
# Regla importante: si el hook NO PUEDE ejecutar la build (npm no resoluble, node_modules
# ausente), NO bloquea. Decir "la build falla" cuando en realidad no se ha llegado a lanzar
# es un falso negativo que ensena a usar [skip-build] por reflejo.

$ErrorActionPreference = 'Stop'

try {
    $payload = [Console]::In.ReadToEnd() | ConvertFrom-Json
} catch {
    exit 0
}

$command = $payload.tool_input.command
if ([string]::IsNullOrWhiteSpace($command)) { exit 0 }
if ($command -notmatch '\bgit\s+commit\b') { exit 0 }
if ($command -match '\[skip-build\]') { exit 0 }

$projectDir = $payload.cwd
if ([string]::IsNullOrWhiteSpace($projectDir)) { $projectDir = (Get-Location).Path }

function Write-Skip($reason) {
    @{ systemMessage = "gate-build-on-commit: $reason. No se verifica la build." } |
        ConvertTo-Json -Depth 5 -Compress
}

if (-not (Test-Path (Join-Path $projectDir 'node_modules'))) {
    Write-Skip 'node_modules no esta instalado'
    exit 0
}

# Resolver npm. Se prefiere SIEMPRE la version que fija .nvmrc, no la que tenga activa nvm.
#
# Antes se hacia al reves: si `Get-Command npm` encontraba algo, se usaba y no se miraba .nvmrc.
# Como el shim de nvm4w apunta a la version activa del sistema, el hook acababa lanzando la build
# con Node 22 en un proyecto que exige Node 24, el CLI de Angular abortaba y el hook lo reportaba
# como "la build falla". Es el peor fallo posible en un guardarrail: bloquea un commit correcto y
# senala al sitio equivocado.
$npm = $null
$nvmRoot = $env:NVM_HOME
if (-not $nvmRoot) { $nvmRoot = Join-Path $env:LOCALAPPDATA 'nvm' }

$wanted = $null
$nvmrc = Join-Path $projectDir '.nvmrc'
if (Test-Path $nvmrc) { $wanted = 'v' + (Get-Content $nvmrc -Raw).Trim() }

if ($wanted -and (Test-Path $nvmRoot)) {
    $exacta = Join-Path (Join-Path $nvmRoot $wanted) 'npm.cmd'
    if (Test-Path $exacta) { $npm = $exacta }
}

# Sin .nvmrc, o si esa version no esta instalada, se usa lo que haya en el PATH.
if (-not $npm) { $npm = (Get-Command npm -ErrorAction SilentlyContinue).Source }

# Y como ultimo recurso, la mas reciente que tenga nvm.
if (-not $npm -and (Test-Path $nvmRoot)) {
    foreach ($c in @(Get-ChildItem $nvmRoot -Directory -Filter 'v*' -ErrorAction SilentlyContinue |
                     Sort-Object { [version]($_.Name.TrimStart('v')) } -Descending)) {
        $try = Join-Path $c.FullName 'npm.cmd'
        if (Test-Path $try) { $npm = $try; break }
    }
}

if (-not $npm) {
    Write-Skip 'npm no se ha podido resolver (revisa el symlink de nvm: ejecuta "nvm use" como administrador)'
    exit 0
}

# npm.cmd invoca "node" internamente, asi que su directorio tiene que estar en PATH:
# no basta con llamar a npm por ruta absoluta.
$npmDir = Split-Path $npm -Parent
if ($env:PATH -notlike "*$npmDir*") { $env:PATH = "$npmDir;$env:PATH" }

Push-Location $projectDir
try {
    # ErrorActionPreference=Stop convierte cualquier escritura a stderr de un comando nativo
    # en error terminante, y la build escribe ahi sus avisos de deprecacion de Sass. Sin
    # relajarlo aqui, un aviso inofensivo se reportaria como "la build falla".
    $ErrorActionPreference = 'Continue'
    $output = & $npm run build 2>&1 | Out-String
    $failed = ($LASTEXITCODE -ne 0)
} catch {
    $output = $_.Exception.Message
    $failed = $true
} finally {
    Pop-Location
    $ErrorActionPreference = 'Stop'
}

# Distinguir "tu codigo esta roto" de "he usado el Node equivocado". Si el CLI aborta por la
# version de Node, el hook no ha llegado a verificar nada, asi que se aplica su regla general: si
# no puede verificar, NO bloquea.
if ($failed -and $output -match 'requires a minimum Node\.js version|Node\.js version v[\d.]+ detected') {
    Write-Skip 'la version de Node activa no cumple los engines del proyecto, no se ha podido verificar'
    exit 0
}

if ($failed) {
    $tail = ($output -split "`n" | Select-Object -Last 40) -join "`n"
    @{
        hookSpecificOutput = @{
            hookEventName            = 'PreToolUse'
            permissionDecision       = 'deny'
            permissionDecisionReason = "La build falla; commit bloqueado. Arregla la build o usa [skip-build] si el commit no toca src/.`n`n$tail"
        }
    } | ConvertTo-Json -Depth 5 -Compress
    exit 0
}

exit 0
