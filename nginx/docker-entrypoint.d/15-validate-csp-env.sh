#!/bin/sh
# Fail-closed validation of values that are substituted into nginx.conf.template.
# The official nginx entrypoint runs /docker-entrypoint.d/*.sh in version-sorted order
# under "set -e", so a non-zero exit here stops the container before 20-envsubst renders
# the config. Only variable NAMES are printed, never values.
set -eu

nl=$(printf '\n_')
nl=${nl%_}
fail=0

bad() {
    echo "15-validate-csp-env: invalid value in $1" >&2
    fail=1
}

# Characters that could break out of a quoted nginx string or a CSP directive.
check_chars() {
    eval "value=\${$1-}"
    case "$value" in
        *'"'* | *';'* | *'$'* | *'{'* | *'}'* | *'\'* | *"$nl"* | *"$(printf '\r')"*) bad "$1" ;;
    esac
}

case "${CSP_HEADER-}" in
    Content-Security-Policy | Content-Security-Policy-Report-Only) ;;
    *) bad CSP_HEADER ;;
esac

for name in CSP_FRAME_ANCESTORS CSP_CONNECT_SRC FRAME_OPTIONS \
    STYLE_SRC IMAGE_SRC CONNECT_SRC SCRIPT_SRC MEDIA_SRC FONT_SRC FRAME_SRC; do
    check_chars "$name"
done

if [ "$fail" -ne 0 ]; then
    exit 1
fi
