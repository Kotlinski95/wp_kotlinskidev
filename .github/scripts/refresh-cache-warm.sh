#!/usr/bin/env bash
set -euo pipefail

: "${SSH_USER:?}" "${SSH_HOST:?}"

if [[ "${1:-}" == "--purge" ]]; then
  if [[ -n "${CLOUDFLARE_API_TOKEN:-}" && -n "${CLOUDFLARE_ZONE_ID:-}" ]]; then
    curl -fsS -X POST "https://api.cloudflare.com/client/v4/zones/${CLOUDFLARE_ZONE_ID}/purge_cache" \
      -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
      -H "Content-Type: application/json" \
      --data '{"purge_everything":true}' | jq -e '.success == true' > /dev/null
    echo "Cloudflare cache purged."
  else
    echo "::warning::CLOUDFLARE_API_TOKEN or CLOUDFLARE_ZONE_ID is not set, so the Cloudflare cache was not purged."
  fi
fi

scp -i ~/.ssh/deploy_key scripts/cache-warm.mjs "$SSH_USER@$SSH_HOST:/tmp/kotlinskidev-cache-warm.mjs"

output_file="$(mktemp)"

ssh -i ~/.ssh/deploy_key "$SSH_USER@$SSH_HOST" bash -s <<'REMOTE' | tee "$output_file"
set -euo pipefail
log=/var/log/kotlinskidev-cache-warm.log
sudo install -o root -g root -m 755 /tmp/kotlinskidev-cache-warm.mjs /usr/local/bin/kotlinskidev-cache-warm.mjs
rm -f /tmp/kotlinskidev-cache-warm.mjs
start=$(wc -l < "$log")
sudo -u www-data bash -c 'NODE_NO_WARNINGS=1 nohup flock -n /tmp/kotlinskidev-cache-warm.lock /usr/bin/node /usr/local/bin/kotlinskidev-cache-warm.mjs --mode full >> /var/log/kotlinskidev-cache-warm.log 2>&1 < /dev/null &'
for _ in $(seq 1 90); do
  sleep 5
  if [ "$(tail -n +"$((start + 1))" "$log" | grep -c '^done in')" -gt 0 ]; then
    break
  fi
done
tail -n +"$((start + 1))" "$log"
REMOTE

problems=0

if grep -q '^done in' "$output_file"; then
  echo "Cache warm-up finished."
else
  echo "::error::The warm-up did not report completion within 7.5 minutes. Another run may hold the lock, or it is still running. Check /var/log/kotlinskidev-cache-warm.log on the server."
  problems=1
fi

while read -r line; do
  echo "::error::$line"
  problems=1
done < <(grep '^failed:' "$output_file" || true)

{
  echo "### Cache warm-up"
  echo '```text'
  cat "$output_file"
  echo '```'
} >> "${GITHUB_STEP_SUMMARY:-/dev/null}"

exit "$problems"
