# Connecting dialect-x.com

The canonical address is `https://dialect-x.com/`.
GitHub Pages also serves the redirect from `www.dialect-x.com`.
Cloudflare provides DNS and the registrar stays unchanged.

1. Open the [organization Pages settings](https://github.com/organizations/dialect-x/settings/pages) and add `dialect-x.com` if it is missing.
   Add GitHub's TXT record in [Cloudflare DNS](https://dash.cloudflare.com/?to=/:account/dialect-x.com/dns/records), click **Verify** on GitHub and retain the record.
2. Check a successful [Pages deployment](https://github.com/dialect-x/dialect-x.github.io/actions) at `https://dialect-x.github.io/` before the first switch.
   Confirm that [Pages for this repository](https://github.com/dialect-x/dialect-x.github.io/settings/pages) lists `dialect-x.com` as the custom domain before importing web records.
3. Download [cloudflare.zone](https://raw.githubusercontent.com/dialect-x/dialect-x.github.io/main/ops/cloudflare.zone) and review existing address records for the root and `www`.
   Resolve any conflicts with the site owner first.
   In Cloudflare open **DNS → Records → Import and Export → Import**, choose the file, uncheck **Proxy imported DNS records** and click **Import**.
   The [zone file](cloudflare.zone) contains only the four A records, four AAAA records and one CNAME for the site.
   Keep all nine **DNS only**.
4. Wait for GitHub to validate DNS and issue a certificate for both names.
   Enable **Enforce HTTPS** in the repository's Pages settings as soon as it is available.
   Check that HTTP and the `www` address redirect to the HTTPS root and preserve a path such as `/library/`.

Follow [GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) and [Cloudflare's import guide](https://developers.cloudflare.com/dns/manage-dns-records/how-to/import-and-export/) when revising the records.
Remove obsolete web records before retiring the GitHub Pages site.
