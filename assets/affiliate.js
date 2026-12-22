// Single-edit Apify Affiliate Program helper.
// Once approved on affiliate.apify.com, set e.g. APIFY_AFFILIATE_PARAM = "fpr=yourcode".
(function () {
  const APIFY_AFFILIATE_PARAM = "";
  if (!APIFY_AFFILIATE_PARAM) return;
  const [key, val] = APIFY_AFFILIATE_PARAM.split("=");
  if (!key || !val) return;
  document.querySelectorAll('a[href*="apify.com"]').forEach(function (a) {
    try {
      const url = new URL(a.href);
      if (url.hostname === "apify.com" || url.hostname.endsWith(".apify.com")) {
        if (!url.searchParams.has(key)) {
          url.searchParams.set(key, val);
          a.href = url.toString();
        }
      }
    } catch (_) {}
  });
})();
