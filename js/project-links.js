'use strict';
window.ProjectLinks = (() => {
  const domains = new Set(['ibnuandriano.com','ibnuandriano.my.id']);
  function safe(value) {
    if (!value) return '';
    try {
      const url = new URL(value, location.href);
      if ((url.protocol !== 'https:' && url.origin !== location.origin) || url.username || url.password) return '';
      return domains.has(url.hostname) ? url.pathname + url.search + url.hash : url.href;
    } catch { return ''; }
  }
  function links(project) {
    const scanner = project.slug === 'inventaris-pemindaian-barcode';
    const soto = project.slug === 'soto-lamongan-cak-joyo';
    const web = scanner ? 'https://pt-adis-dimension-footwear-production.up.railway.app/'
      : soto ? 'https://soto-lamongan-cak-joyo.pages.dev/'
      : safe(project.production_url || project.web_url || project.demo_url);
    const demo = scanner ? '/warehouse-demo/index.html' : soto ? '/soto-demo/index.html' : safe(project.demo_url);
    const detail = scanner ? '/warehouse-scanner.html' : '/portfolio.html#' + encodeURIComponent(String(project.id));
    return {web, demo, detail, webLabel: scanner ? 'Akses Web (login)' : web && web === demo ? 'Akses Web Demo' : 'Akses Web'};
  }
  return {links};
})();
