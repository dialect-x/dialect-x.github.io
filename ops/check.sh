#!/usr/bin/env bash
# Compares the public DNS records and both entry paths without provider credentials.
set -euCo pipefail
unset CDPATH
export LC_ALL=C
cd -P -- "${BASH_SOURCE[0]%/*}"
failed=0
servers=$(dig +time=5 +tries=2 +short NS dialect-x.com. | sort)
[[ -n $servers ]] || { echo 'No nameservers found for dialect-x.com.' >&2; exit 1; }
for server in $servers; do
  for pair in 'dialect-x.com. A' 'dialect-x.com. AAAA' 'www.dialect-x.com. CNAME'; do
    read -r host type <<< "$pair"
    expected=$(awk -v host="$host" -v type="$type" '$1 == host && $4 == type {print $5}' cloudflare.zone | sort)
    actual=$(dig +time=5 +tries=2 +short "@$server" "$host" "$type" | sort)
    if [[ -z $expected || $expected != "$actual" ]]; then
      echo "$server returned unexpected $type records for $host" >&2
      failed=1
    fi
  done
  txt=$(dig +time=5 +tries=2 +short "@$server" _github-pages-challenge-dialect-x.dialect-x.com. TXT)
  if [[ -z $txt ]]; then
    echo "$server has no GitHub Pages verification record." >&2
    failed=1
  fi
done

# A cached HTTP homepage can still be reachable after a nested page starts redirecting.
for path in / '/library/?visit=dx'; do
  for entry in https://dialect-x.com http://dialect-x.com https://www.dialect-x.com http://www.dialect-x.com https://dialect-x.github.io; do
    url=$entry$path
    if ! result=$(curl -q -fsSL --max-time 20 --max-redirs 5 --proto-redir '=https' \
      -o /dev/null -w '%{http_code} %{url_effective}' "$url") || [[ $result != "200 https://dialect-x.com$path" ]]; then
      printf 'Unexpected response from %s → %s\n' "$url" "$result" >&2
      failed=1
    fi
  done
done
if [[ $failed == 0 ]]; then echo 'Checked the DNS records, HTTPS homepage and library redirects.'; fi
exit "$failed"
