# Bloquea cualquier escritura fuera del repo del portfolio, en particular sobre cv-optimizer.
#
# cv-optimizer esta adjunto a la sesion como directorio adicional SOLO PARA LECTURA.
# Este hook convierte esa regla en algo mecanico en vez de una buena intencion.
#
# Se registra como PreToolUse sobre Edit|Write|NotebookEdit en .claude/settings.json.

$ErrorActionPreference = 'Stop'

try {
    $payload = [Console]::In.ReadToEnd() | ConvertFrom-Json
} catch {
    # Si no podemos parsear la entrada, no bloqueamos: dejamos pasar al flujo normal de permisos.
    exit 0
}

$target = $payload.tool_input.file_path
if ([string]::IsNullOrWhiteSpace($target)) { exit 0 }

# Normalizamos separadores para comparar de forma fiable en Windows.
$normalized = $target -replace '/', '\'

$blockedPatterns = @(
    '\\cv-optimizer\\',
    '\\cv-optimizer$'
)

foreach ($pattern in $blockedPatterns) {
    if ($normalized -match $pattern) {
        @{
            hookSpecificOutput = @{
                hookEventName          = 'PreToolUse'
                permissionDecision     = 'deny'
                permissionDecisionReason = "cv-optimizer es de SOLO LECTURA en este proyecto. Ruta bloqueada: $target"
            }
        } | ConvertTo-Json -Depth 5 -Compress
        exit 0
    }
}

exit 0
