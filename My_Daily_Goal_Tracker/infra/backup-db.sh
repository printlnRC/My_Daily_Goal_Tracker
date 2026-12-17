#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

umask 077
backup_dir="${BACKUP_DIR:-$repo_root/backups}"
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$backup_dir"
backup_file="$(mktemp "$backup_dir/goal_tracker_${timestamp}_XXXXXX.dump")"

compose=(docker compose)
if [[ -n "${COMPOSE_FILE:-}" ]]; then
  compose+=(-f "$COMPOSE_FILE")
fi
if [[ -n "${COMPOSE_ENV_FILE:-}" ]]; then
  compose+=(--env-file "$COMPOSE_ENV_FILE")
fi

if ! "${compose[@]}" exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$backup_file"; then
  rm -f -- "$backup_file"
  printf 'Database backup failed.\n' >&2
  exit 1
fi

if [[ ! -s "$backup_file" ]]; then
  rm -f -- "$backup_file"
  printf 'Database backup is empty.\n' >&2
  exit 1
fi

printf 'Database backup created: %s\n' "$backup_file"
