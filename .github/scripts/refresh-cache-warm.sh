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

ssh -i ~/.ssh/deploy_key "$SSH_USER@$SSH_HOST" bash -s <<'REMOTE'
set -euo pipefail
sudo install -o root -g root -m 755 /tmp/kotlinskidev-cache-warm.mjs /usr/local/bin/kotlinskidev-cache-warm.mjs
rm -f /tmp/kotlinskidev-cache-warm.mjs
sudo -u www-data bash -c 'NODE_NO_WARNINGS=1 nohup flock -n /tmp/kotlinskidev-cache-warm.lock /usr/bin/node /usr/local/bin/kotlinskidev-cache-warm.mjs --mode full >> /var/log/kotlinskidev-cache-warm.log 2>&1 < /dev/null &'
REMOTE
echo "Cache warm-up started on the server. Follow it with: tail -f /var/log/kotlinskidev-cache-warm.log"
