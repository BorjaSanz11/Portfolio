#!/usr/bin/env bash
# Bloquea "git commit" si la build de produccion no pasa.
#
# Motivo: "npm run build" es el UNICO gate que valida plantillas (strictTemplates). Sin el es
# posible commitear un estado que compila en tsc y revienta en Vercel.
#
# Escape: incluye [skip-build] en el mensaje del commit.
#
# Sustituye a gate-build-on-commit.ps1, que llamaba a powershell.exe y en macOS no se ejecutaba.
#
# Regla importante: si el hook NO PUEDE ejecutar la build (sin jq, sin node_modules, sin npm, o
# con un Node que no cumple los engines), NO bloquea: avisa y deja pasar. Decir "la build falla"
# cuando en realidad no se ha llegado a lanzar es un falso negativo que ensena a usar
# [skip-build] por reflejo.

set -u

payload=$(cat) || exit 0
command -v jq >/dev/null 2>&1 || exit 0

cmd=$(jq -r '.tool_input.command // empty' <<<"$payload" 2>/dev/null) || exit 0
[ -n "$cmd" ] || exit 0

# "git commit", tambien con opciones entre medias ("git -C . commit"), pero no "git commit-tree".
grep -Eq '(^|[^[:alnum:]_./-])git([[:space:]]+-[^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*[[:space:]]+commit([[:space:]]|$)' <<<"$cmd" || exit 0
grep -Fq '[skip-build]' <<<"$cmd" && exit 0

skip() {
  jq -cn --arg r "$1" '{systemMessage: ("gate-build-on-commit: " + $r + ". No se verifica la build.")}'
  exit 0
}

project_dir=${CLAUDE_PROJECT_DIR:-$(jq -r '.cwd // empty' <<<"$payload")}
[ -n "$project_dir" ] && cd "$project_dir" 2>/dev/null || skip 'no se encuentra el directorio del proyecto'
[ -d node_modules ] || skip 'node_modules no esta instalado'

# La build se lanza SIEMPRE con la version que fija .nvmrc, no con la que tenga activa el shell:
# con otra, el CLI de Angular aborta y el hook lo reportaria como "la build falla" en un commit
# correcto. Lo resuelve fnm; sin fnm, o sin esa version instalada, se usa el npm del PATH y la
# comprobacion de engines de mas abajo decide.
run_build() {
  if [ -f .nvmrc ] && command -v fnm >/dev/null 2>&1 \
     && fnm exec --using="$(tr -d '[:space:]' < .nvmrc)" node -v >/dev/null 2>&1; then
    fnm exec --using="$(tr -d '[:space:]' < .nvmrc)" npm run build
  elif command -v npm >/dev/null 2>&1; then
    npm run build
  else
    return 127
  fi
}

output=$(run_build 2>&1)
status=$?

[ "$status" -eq 127 ] && skip 'npm no se ha podido resolver'

# Distinguir "tu codigo esta roto" de "he usado el Node equivocado": en el segundo caso el hook no
# ha verificado nada, asi que no bloquea.
if [ "$status" -ne 0 ] && grep -Eq 'requires a minimum Node\.js version|Node\.js version v[0-9.]+ detected' <<<"$output"; then
  skip 'la version de Node activa no cumple los engines del proyecto, no se ha podido verificar'
fi

if [ "$status" -ne 0 ]; then
  tail=$(tail -n 40 <<<"$output")
  jq -cn --arg t "$tail" '{hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "deny",
    permissionDecisionReason: ("La build falla; commit bloqueado. Arregla la build o usa [skip-build] si el commit no toca src/.\n\n" + $t)
  }}'
fi

exit 0
