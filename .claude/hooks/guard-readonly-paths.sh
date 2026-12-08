#!/usr/bin/env bash
# Bloquea cualquier escritura sobre cv-optimizer.
#
# cv-optimizer se consulta desde este proyecto SOLO PARA LECTURA (es la fuente de verdad del CV).
# Este hook convierte esa regla en algo mecanico en vez de una buena intencion.
#
# Se registra como PreToolUse sobre Edit|Write|NotebookEdit en .claude/settings.json.
# Sustituye a guard-readonly-paths.ps1, que llamaba a powershell.exe y en macOS no se ejecutaba.
#
# Si no puede leer la entrada, no bloquea: deja pasar al flujo normal de permisos.

set -u

payload=$(cat) || exit 0
command -v jq >/dev/null 2>&1 || exit 0

target=$(jq -r '.tool_input.file_path // .tool_input.notebook_path // empty' <<<"$payload" 2>/dev/null) || exit 0
[ -n "$target" ] || exit 0

# Una ruta relativa se resuelve contra el directorio de trabajo de la sesion.
if [[ "$target" != /* ]]; then
  cwd=$(jq -r '.cwd // empty' <<<"$payload" 2>/dev/null)
  target="${cwd:-$PWD}/$target"
fi

# Se compara tambien la ruta real, para que ni un enlace simbolico ni un "../" la esquiven.
# realpath -m no existe en macOS, asi que se resuelve el directorio existente mas cercano.
resolve() {
  local path=$1 dir rest=""
  dir=$path
  while [ ! -d "$dir" ] && [ "$dir" != "/" ]; do
    rest="/$(basename "$dir")$rest"
    dir=$(dirname "$dir")
  done
  printf '%s%s' "$(cd "$dir" 2>/dev/null && pwd -P)" "$rest"
}
real=$(resolve "$target")

for path in "$target" "$real"; do
  case "$path" in
    */cv-optimizer|*/cv-optimizer/*)
      jq -cn --arg t "$target" '{hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: ("cv-optimizer es de SOLO LECTURA en este proyecto. Ruta bloqueada: " + $t)
      }}'
      exit 0
      ;;
  esac
done

exit 0
