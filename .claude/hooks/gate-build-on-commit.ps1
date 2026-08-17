# Bloquea "git commit" si la build de produccion no pasa.
#
# Motivo: este repo no tiene tests ni linter, y va a atravesar cuatro saltos de major de Angular.
# "npm run build" es el UNICO gate que valida plantillas (strictTemplates). Sin el, es
# perfectamente posible commitear un estado a medio migrar que compila en tsc y revienta en Vercel.
#
# Escape: incluye [skip-build] en el mensaje del commit (util para commits de docs o de assets).
# Si node_modules no esta instalado, el hook no bloquea: avisa y deja pasar.

$ErrorActionPreference = 'Stop'

try {
    $payload = [Console]::In.ReadToEnd() | ConvertFrom-Json
} catch {
    exit 0
}

$command = $payload.tool_input.command
if ([string]::IsNullOrWhiteSpace($command)) { exit 0 }

# Solo nos interesan los commits reales.
if ($command -notmatch '\bgit\s+commit\b') { exit 0 }

# Escape hatch explicito.
if ($command -match '\[skip-build\]') { exit 0 }

$projectDir = $payload.cwd
if ([string]::IsNullOrWhiteSpace($projectDir)) { $projectDir = (Get-Location).Path }

if (-not (Test-Path (Join-Path $projectDir 'node_modules'))) {
    @{
        systemMessage = 'gate-build-on-commit: node_modules no esta instalado, se omite la verificacion de build.'
    } | ConvertTo-Json -Depth 5 -Compress
    exit 0
}

Push-Location $projectDir
try {
    $output = & npm run build 2>&1 | Out-String
    $failed = ($LASTEXITCODE -ne 0)
} catch {
    $output = $_.Exception.Message
    $failed = $true
} finally {
    Pop-Location
}

if ($failed) {
    # Nos quedamos con la cola, que es donde el compilador de Angular pone los errores.
    $tail = ($output -split "`n" | Select-Object -Last 40) -join "`n"
    @{
        hookSpecificOutput = @{
            hookEventName            = 'PreToolUse'
            permissionDecision       = 'deny'
            permissionDecisionReason = "La build falla; commit bloqueado. Arregla la build o usa [skip-build] en el mensaje si el commit no toca src/.`n`n$tail"
        }
    } | ConvertTo-Json -Depth 5 -Compress
    exit 0
}

exit 0
