/**
 * CONTROLLER LAYER — LegalController
 * Hydrates shared header branding and official export contact block on legal pages.
 */
(function (global) {
  'use strict';

  var SiteModel = global.NafqModels.Site;

  function applyLegalBrand() {
    var s = SiteModel.get();
    var comp = s.company || {};
    var c = s.contact || {};
    var logoUrl = SiteModel.sanitizeImageUrl(comp.logo) || SiteModel.DEFAULT_LOGO_PATH;
    var logoEl = global.document.getElementById('headerLogo');
    if (logoEl && logoUrl) logoEl.src = logoUrl;
    var favEl = global.document.querySelector('link[rel="icon"]');
    if (favEl && logoUrl) favEl.href = logoUrl;

    var brandEl = global.document.getElementById('headerBrandName');
    if (brandEl) brandEl.textContent = comp.name || 'NAFQ Industries';
    var tagEl = global.document.getElementById('headerTagline');
    if (tagEl) tagEl.textContent = comp.tagline || 'Crafting Premium Fashion';

    var contactEl = global.document.getElementById('legalContactBlock');
    if (contactEl) {
      contactEl.textContent =
        (comp.name || 'NAFQ Industries') +
        ' — ' +
        (c.address || 'Khadim Ali Rd, Sialkot, Pakistan') +
        (c.email ? ' · Email: ' + c.email : '') +
        (c.whatsapp ? ' · WhatsApp: ' + c.whatsapp : '');
    }
  }

  applyLegalBrand();
  SiteModel.syncFromServer().then(function (r) {
    if (r && r.updated) applyLegalBrand();
  });
})(window);

