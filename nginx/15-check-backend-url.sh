#!/bin/sh
# Runs from the official Nginx entrypoint before the template is rendered.
# Stops the container with a clear message if BACKEND_URL is missing or malformed.
set -eu

if ! printf '%s' "${BACKEND_URL:-}" | grep -Eq '^https?://[A-Za-z0-9.-]+(:[0-9]{1,5})?$'; then
    echo "$0: BACKEND_URL must look like http://host:port (no path or trailing slash), got '${BACKEND_URL:-}'" >&2
    exit 1
fi
