/**
 * VIEW LAYER — CustomerSharedView
 * Shared customer UI components: DOM utilities, theme, SEO head tags, cascading nav menu,
 * footer + SEO specialties, WhatsApp floating icon, product cards, modal gallery & hover zoom.
 */
(function (global) {
  'use strict';

  var SiteModel = global.NafqModels.Site;
  var ProductModel = global.NafqModels.Product;
  var esc = SiteModel.escapeHtml;
  var hoverZoomBound = false;
  var BASKET_KEY = 'nafq_quote_basket_v1';

  function getBasket() {
    try {
      var raw = global.localStorage.getItem(BASKET_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveBasket(items) {
    try {
      global.localStorage.setItem(BASKET_KEY, JSON.stringify(items || []));
    } catch (e) { }
    return items || [];
  }

  function toggleBasketItem(productName) {
    var name = String(productName || '').trim();
    if (!name) return getBasket();
    var list = getBasket();
    var idx = list.indexOf(name);
    if (idx === -1) list.push(name);
    else list.splice(idx, 1);
    return saveBasket(list);
  }

  function clearBasket() {
    return saveBasket([]);
  }

  function renderQuoteBasketBar(quoteHref, trFn) {
    var tr = trFn || function (k) {
      return (global.NafqI18n && global.NafqI18n.t(global.document.documentElement.lang || 'en', k)) || k;
    };
    var bar = $('quoteBasketBar');
    if (!bar) {
      bar = global.document.createElement('aside');
      bar.id = 'quoteBasketBar';
      bar.className = 'quote-basket-bar';
      bar.setAttribute('aria-label', 'Shortlisted Quote Styles');
      global.document.body.appendChild(bar);
    }
    var list = getBasket();
    if (!list.length) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    bar.hidden = false;
    bar.innerHTML =
      '<div class="quote-basket-head"><span>' +
      esc(tr('quoteListTitle') || 'Shortlisted Quote Styles') +
      ' (' +
      list.length +
      ')</span></div>' +
      '<div class="quote-basket-pills">' +
      list
        .map(function (name) {
          return (
            '<span class="basket-pill">' +
            esc(name) +
            '<button type="button" data-basket-remove="' +
            esc(name) +
            '" aria-label="Remove ' +
            esc(name) +
            '">&times;</button></span>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="quote-basket-actions">' +
      '<a class="btn" id="basketProceedBtn" href="' +
      esc(quoteHref || '#quote') +
      '" data-basket-proceed="1">' +
      esc(tr('proceedToQuote') || 'Proceed to Bulk Quote') +
      ' &rarr;</a>' +
      '<button type="button" class="btn ghost" data-basket-clear="1">' +
      esc(tr('clearList') || 'Clear') +
      '</button>' +
      '</div>';
  }

  function $(id) {
    return global.document.getElementById(id);
  }

  function isActive(item) {
    return item && item.active !== false;
  }

  function setImgState(imgEl, url, altText) {
    if (!imgEl) return;
    if (url) {
      imgEl.src = url;
      imgEl.alt = altText || '';
      imgEl.hidden = false;
    } else {
      imgEl.removeAttribute('src');
      imgEl.alt = '';
      imgEl.hidden = true;
    }
  }

  function setSectionVisible(elId, visible) {
    var el = $(elId);
    if (el) el.hidden = !visible;
  }

  var THEME_KEY = 'nafq_theme_mode_v1';
  var themeListenerBound = false;

  function getThemePref() {
    try {
      var val = global.localStorage.getItem(THEME_KEY);
      return val === 'dark' || val === 'light' || val === 'system' ? val : 'system';
    } catch (e) {
      return 'system';
    }
  }

  function resolveThemeMode(pref) {
    if (pref === 'dark' || pref === 'light') return pref;
    var prefersLight =
      global.matchMedia && global.matchMedia('(prefers-color-scheme: light)').matches;
    return prefersLight ? 'light' : 'dark';
  }

  function applyThemeMode(pref, trFn) {
    var mode = pref === 'dark' || pref === 'light' ? pref : 'system';
    var resolved = resolveThemeMode(mode);
    var docEl = global.document && global.document.documentElement;
    if (docEl) {
      docEl.setAttribute('data-theme-pref', mode);
      docEl.setAttribute('data-theme', resolved);
      docEl.style.colorScheme = resolved;
    }
    var sel = $('themeSelect');
    if (sel) {
      var tr = trFn || function (k) {
        return (global.NafqI18n && global.NafqI18n.t(docEl ? docEl.lang || 'en' : 'en', k)) || k;
      };
      var labels = {
        system: tr('themeSystem') || 'System',
        dark: tr('themeDark') || 'Dark',
        light: tr('themeLight') || 'White'
      };
      ['system', 'dark', 'light'].forEach(function (val) {
        var opt = sel.querySelector('option[value="' + val + '"]');
        if (opt && labels[val]) opt.textContent = labels[val];
      });
      sel.value = mode;
    }
    return resolved;
  }

  function initThemeSwitcher(trFn) {
    var pref = getThemePref();
    applyThemeMode(pref, trFn);
    var sel = $('themeSelect');
    if (sel && !sel.dataset.bound) {
      sel.dataset.bound = '1';
      sel.addEventListener('change', function (e) {
        var next = e.target.value || 'system';
        try {
          global.localStorage.setItem(THEME_KEY, next);
        } catch (err) {}
        applyThemeMode(next, trFn);
      });
    }
    if (!themeListenerBound && global.matchMedia) {
      themeListenerBound = true;
      var mq = global.matchMedia('(prefers-color-scheme: light)');
      var onChange = function () {
        if (getThemePref() === 'system') applyThemeMode('system');
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  function applyThemeVariables(theme) {
    if (!theme || !global.document || !global.document.documentElement) return;
    var root = global.document.documentElement.style;
    ['dark', 'brown', 'tan', 'gold', 'cream'].forEach(function (key) {
      if (theme[key]) root.setProperty('--' + key, theme[key]);
    });
  }

  function applyLanguageChrome(lang, i18n, trFn) {
    if (!i18n) return lang;
    var meta = i18n.getLangMeta(lang);
    global.document.documentElement.lang = meta.code;
    global.document.documentElement.dir = meta.dir;

    var langSelect = $('langSelect');
    if (langSelect) {
      langSelect.innerHTML = i18n.LANGUAGES.map(function (l) {
        return (
          '<option value="' +
          esc(l.code) +
          '"' +
          (l.code === meta.code ? ' selected' : '') +
          '>' +
          esc(l.label) +
          '</option>'
        );
      }).join('');
    }

    global.document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = trFn(el.getAttribute('data-i18n'));
    });

    if ($('productSearch')) $('productSearch').placeholder = trFn('searchPlaceholder');
    if ($('modalQuoteBtn')) $('modalQuoteBtn').textContent = trFn('modalQuoteBtn');
    if ($('modalDismissBtn')) $('modalDismissBtn').textContent = trFn('modalCloseBtn');
    initThemeSwitcher(trFn);
    return meta.code;
  }

  function applyPageSeo(opts) {
    var doc = global.document;
    var site = opts.site || {};
    var company = site.company || {};
    var seo = site.seo || {};
    var title = opts.title || seo.title || company.name || 'NAFQ Industries';
    var desc = opts.description || seo.description || '';
    var keywords = opts.keywords || seo.keywords || '';
    var pageUrl = opts.url || global.location.href.split('#')[0];
    var logoUrl = SiteModel.sanitizeImageUrl(company.logo) || SiteModel.DEFAULT_LOGO_PATH;
    var imageUrl = SiteModel.sanitizeImageUrl(opts.image) || logoUrl;
    var absImg = SiteModel.toAbsolutePublicUrl(imageUrl) || imageUrl;

    function setAttr(id, attr, val) {
      var el = $(id);
      if (el && val != null) el.setAttribute(attr, val);
    }

    doc.title = title;
    setAttr('metaDesc', 'content', desc);
    setAttr('metaKeywords', 'content', keywords);
    setAttr('canonicalLink', 'href', pageUrl);
    setAttr('ogSiteName', 'content', company.name || 'NAFQ Industries');
    setAttr('ogUrl', 'content', pageUrl);
    setAttr('ogTitle', 'content', title);
    setAttr('ogDesc', 'content', desc);
    setAttr('ogImage', 'content', absImg);
    setAttr('twTitle', 'content', title);
    setAttr('twDesc', 'content', desc);
    setAttr('twImage', 'content', absImg);
    setAttr('siteFavicon', 'href', logoUrl);

    var sdEl = $('structuredData');
    if (sdEl && Array.isArray(opts.graph)) {
      sdEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': opts.graph
      });
    }
  }

  function renderProductsNavMenu(menuEl, mobileTreeEl, site) {
    var activeCats = SiteModel.getActiveCategories(site).filter(function (c) {
      return Boolean(c.name);
    });

    function buildSubList(items, hrefFn) {
      return (
        '<div class="flyout-sub"><ul class="flyout-panel">' +
        items
          .map(function (it) {
            return (
              '<li class="flyout-item"><a class="flyout-link" href="' +
              hrefFn(it) +
              '"><span>' +
              esc(it.name) +
              '</span></a></li>'
            );
          })
          .join('') +
        '</ul></div>'
      );
    }

    if (menuEl) {
      if (!activeCats.length) {
        var allProdTxt = esc((window.NafqI18n && window.NafqI18n.t(document.documentElement.lang || 'en', 'allProductsLabel')) || 'All Products');
        menuEl.innerHTML =
          '<ul class="flyout-panel">' +
          '<li class="flyout-item"><a class="flyout-link" href="./products.html"><span>' + allProdTxt + '</span></a></li>' +
          '</ul>';
      } else {
        var allProdLabel = esc((window.NafqI18n && window.NafqI18n.t(document.documentElement.lang || 'en', 'allProductsLabel')) || 'All Products');
        menuEl.innerHTML =
          '<ul class="flyout-panel">' +
          '<li class="flyout-item"><a class="flyout-link" href="./products.html"><span>' + allProdLabel + '</span><span class="flyout-arrow" aria-hidden="true">&#8594;</span></a></li>' +
          activeCats
            .map(function (cat) {
              var activeL2 = (cat.children || []).filter(function (c2) {
                return c2 && c2.active !== false && c2.name;
              });
              var l2Html = '';
              if (activeL2.length) {
                l2Html =
                  '<div class="flyout-sub"><ul class="flyout-panel">' +
                  activeL2
                    .map(function (sub2) {
                      var activeL3 = (sub2.children || []).filter(function (c3) {
                        return c3 && c3.active !== false && c3.name;
                      });
                      var l3Html = activeL3.length
                        ? buildSubList(activeL3, function (sub3) {
                          return (
                            './category.html?id=' +
                            encodeURIComponent(cat.id) +
                            '&sub=' +
                            encodeURIComponent(sub2.id) +
                            '&sub3=' +
                            encodeURIComponent(sub3.id)
                          );
                        })
                        : '';
                      return (
                        '<li class="flyout-item' +
                        (activeL3.length ? ' has-sub' : '') +
                        '">' +
                        '<a class="flyout-link" href="./category.html?id=' +
                        encodeURIComponent(cat.id) +
                        '&sub=' +
                        encodeURIComponent(sub2.id) +
                        '"><span>' +
                        esc(sub2.name) +
                        '</span>' +
                        (activeL3.length ? '<span class="flyout-arrow" aria-hidden="true">&#8250;</span>' : '') +
                        '</a>' +
                        l3Html +
                        '</li>'
                      );
                    })
                    .join('') +
                  '</ul></div>';
              }
              return (
                '<li class="flyout-item' +
                (activeL2.length ? ' has-sub' : '') +
                '">' +
                '<a class="flyout-link" href="./category.html?id=' +
                encodeURIComponent(cat.id) +
                '"><span>' +
                esc(cat.name) +
                '</span>' +
                (activeL2.length ? '<span class="flyout-arrow" aria-hidden="true">&#8250;</span>' : '') +
                '</a>' +
                l2Html +
                '</li>'
              );
            })
            .join('') +
          '</ul>';
      }
    }

    if (mobileTreeEl) {
      var mobAllProd = esc((window.NafqI18n && window.NafqI18n.t(document.documentElement.lang || 'en', 'allProductsLabel')) || 'All Products');
      mobileTreeEl.innerHTML =
        '<a href="./products.html">' + mobAllProd + '</a>' +
        activeCats
          .map(function (cat) {
            var activeL2 = (cat.children || []).filter(function (c2) {
              return c2 && c2.active !== false && c2.name;
            });
            var subsHtml = activeL2
              .map(function (sub2) {
                return (
                  '<a class="mobile-sub-link" href="./category.html?id=' +
                  encodeURIComponent(cat.id) +
                  '&sub=' +
                  encodeURIComponent(sub2.id) +
                  '">&#8627; ' +
                  esc(sub2.name) +
                  '</a>'
                );
              })
              .join('');
            return (
              '<a href="./category.html?id=' +
              encodeURIComponent(cat.id) +
              '">' +
              esc(cat.name) +
              '</a>' +
              subsHtml
            );
          })
          .join('');
      mobileTreeEl.hidden = false;
    }

    var wrapEl = menuEl ? menuEl.closest('.nav-dropdown') : null;
    if (wrapEl && !wrapEl.dataset.flyoutBound) {
      wrapEl.dataset.flyoutBound = '1';
      var closeTimer = null;

      wrapEl.addEventListener('mouseenter', function () {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
        wrapEl.classList.add('is-open');
      });

      wrapEl.addEventListener('mouseleave', function () {
        closeTimer = setTimeout(function () {
          wrapEl.classList.remove('is-open');
          wrapEl.querySelectorAll('.flyout-item.is-open').forEach(function (el) {
            el.classList.remove('is-open');
          });
        }, 160);
      });

      wrapEl.addEventListener('mouseover', function (e) {
        var item = e.target && e.target.closest ? e.target.closest('.flyout-item') : null;
        if (!item || !wrapEl.contains(item)) return;
        var parentList = item.parentElement;
        if (parentList) {
          Array.prototype.forEach.call(parentList.children, function (sib) {
            if (sib !== item) sib.classList.remove('is-open');
          });
        }
        item.classList.add('is-open');
      });
    }
  }

  function renderHeaderBrand(site) {
    var sec = site.sections || {};
    var company = site.company || {};
    var companyName = company.name || 'NAFQ Industries';
    var safeLogo = SiteModel.sanitizeImageUrl(company.logo);

    applyThemeVariables(site.theme);
    setSectionVisible('topBarSection', sec.topBar !== false);
    setSectionVisible('langSwitcherWrap', sec.languageSwitcher !== false);
    $('topBarText').textContent = company.topBarText || '';

    setImgState($('headerLogo'), safeLogo, companyName + ' logo — ' + (company.descriptor || ''));
    $('headerBrandName').textContent = companyName;
    $('headerTagline').textContent = company.tagline || company.descriptor || '';
    renderProductsNavMenu($('navProductsMenu'), $('mobileProductsTree'), site);
  }

  function renderFooterAndWhatsapp(site, opts) {
    var cfg = opts || {};
    var sec = site.sections || {};
    var company = site.company || {};
    var contact = site.contact || {};
    var seo = site.seo || {};
    var companyName = company.name || 'NAFQ Industries';
    var safeLogo = SiteModel.sanitizeImageUrl(company.logo);
    var waDigits = (contact.whatsapp || '').replace(/\D/g, '');
    var quoteUrl = cfg.quoteHref || '#quote';

    setImgState($('footerLogo'), safeLogo, companyName + ' logo');
    $('footerCompanyName').textContent = companyName;
    $('footerTagline').textContent = company.tagline || '';
    $('footerText').textContent = site.footerText || '';

    var footLines = [];
    var tr = cfg.trFn || function (k) {
      return (window.NafqI18n && window.NafqI18n.t(document.documentElement.lang || 'en', k)) || k;
    };
    if (contact.address && contact.address.trim()) footLines.push('<div>' + esc(contact.address.trim()) + '</div>');
    if (contact.phone && contact.phone.trim()) footLines.push('<div>' + esc(tr('phoneLabel')) + ': ' + esc(contact.phone.trim()) + '</div>');
    if (contact.email && contact.email.trim()) footLines.push('<div>' + esc(tr('emailLabel')) + ': ' + esc(contact.email.trim()) + '</div>');
    if (waDigits && sec.whatsapp !== false) {
      footLines.push(
        '<div>' + esc(tr('whatsappLabel')) + ': <a target="_blank" rel="noopener noreferrer" href="https://wa.me/' +
        waDigits +
        '" style="color: var(--gold);">' +
        esc(contact.whatsapp.trim()) +
        '</a></div>'
      );
    }
    $('footerContact').innerHTML = footLines.join('');

    var activeCats = SiteModel.getActiveCategories(site);
    var catAttr = cfg.footerCatAttr || 'data-nav-cat-id';
    $('footerCategories').innerHTML = activeCats.length
      ? activeCats
        .map(function (cat) {
          return (
            '<button type="button" ' +
            catAttr +
            '="' +
            esc(cat.id) +
            '">' +
            esc(cat.name) +
            '</button>'
          );
        })
        .join('')
      : '<a href="' + esc(quoteUrl) + '" style="color: var(--gold);">' + esc(tr('requestCustomOem')) + ' &rarr;</a>';

    var activeSeoItems = (seo.footerItems || []).filter(function (item) {
      return isActive(item) && item.text;
    });
    var seoHeading = (seo.footerHeading || '').trim();
    var seoSummary = (seo.footerSummary || '').trim();
    var seoBlock = $('footerSeoBlock');
    if (seoBlock) {
      if (seoHeading || seoSummary || activeSeoItems.length) {
        $('footerSeoHeading').textContent = seoHeading;
        $('footerSeoHeading').hidden = !seoHeading;
        $('footerSeoSummary').textContent = seoSummary;
        $('footerSeoSummary').hidden = !seoSummary;
        $('footerSeoList').innerHTML = activeSeoItems
          .map(function (item) {
            if (cfg.inlineSeoQuote) {
              return (
                '<li><a href="#quote" data-seo-quote="' +
                esc(item.text) +
                '">' +
                esc(item.text) +
                '</a></li>'
              );
            }
            return (
              '<li><a href="./index.html?product=' +
              encodeURIComponent(item.text) +
              '#quote">' +
              esc(item.text) +
              '</a></li>'
            );
          })
          .join('');
        $('footerSeoList').hidden = !activeSeoItems.length;
        seoBlock.hidden = false;
      } else {
        seoBlock.hidden = true;
      }
    }

    $('footerCopyright').textContent =
      '© ' +
      new Date().getFullYear() +
      ' ' +
      companyName +
      ' · ' +
      (company.descriptor || 'Leather Garments Manufacturing') +
      ' · ' +
      (company.location || 'Sialkot, Pakistan');

    var waBtn = $('whatsappBtn');
    if (waBtn) {
      if (waDigits && sec.whatsapp !== false) {
        var waMsg = cfg.whatsappText || 'Hello ' + companyName + ', I would like a bulk quote for leather products.';
        waBtn.href = 'https://wa.me/' + waDigits + '?text=' + encodeURIComponent(waMsg);
        waBtn.hidden = false;
      } else {
        waBtn.href = '#';
        waBtn.hidden = true;
      }
    }
  }

  function renderProductCardHtml(prod, originalIdx, treeInfo, labels) {
    var imgs = ProductModel.getImages(prod);
    var primaryImg = imgs[0] || '';
    var moqLabel = (prod.moq || 'MOQ on request').trim();
    var altBase = prod.imageAlt || prod.name || 'Product';
    var thumbsHtml =
      imgs.length > 1
        ? '<div class="card-thumbs">' +
          imgs
            .map(function (u, tIdx) {
              return (
                '<button type="button" class="card-thumb-btn' +
                (tIdx === 0 ? ' active' : '') +
                '" data-card-thumb="' +
                esc(u) +
                '" aria-label="Show photo ' +
                (tIdx + 1) +
                ' for ' +
                esc(prod.name) +
                '">' +
                '<img loading="lazy" width="960" height="1200" src="' +
                esc(u) +
                '" alt="' +
                esc(altBase + ' view ' + (tIdx + 1)) +
                '">' +
                '</button>'
              );
            })
            .join('') +
          '</div>'
        : '';

    var inBasket = getBasket().indexOf(prod.name) !== -1;
    var addListTxt = labels.addToQuoteList || '+ Quote List';
    var inListTxt = labels.inQuoteList || 'In Quote List';
    return (
      '<article class="card" data-product-index="' +
      originalIdx +
      '">' +
      (primaryImg
        ? '<div class="zoomable-media"><img class="card-main-img" width="960" height="1200" src="' +
        esc(primaryImg) +
        '" alt="' +
        esc(altBase) +
        '"></div>'
        : '') +
      thumbsHtml +
      '<div class="body">' +
      '<div class="num">' +
      esc(treeInfo.pathLabel.toUpperCase()) +
      '</div>' +
      '<h3>' +
      esc(prod.name) +
      '</h3>' +
      '<p class="muted" style="flex: 1;">' +
      esc(prod.desc) +
      '</p>' +
      '<div class="spec">' +
      '<b>' +
      esc(labels.moqLabel) +
      '</b> ' +
      esc(moqLabel) +
      (prod.material ? '<br><b>' + esc(labels.leatherLabel) + '</b> ' + esc(prod.material) : '') +
      '</div>' +
      '<div class="card-actions">' +
      '<button type="button" class="btn ghost" data-product-details="' +
      originalIdx +
      '">' +
      esc(labels.viewDetails) +
      '</button>' +
      '<button type="button" class="btn" data-quick-quote="' +
      esc(prod.name) +
      '">' +
      esc(labels.requestQuote) +
      '</button>' +
      '<button type="button" class="btn-basket-toggle' +
      (inBasket ? ' is-added' : '') +
      '" data-basket-toggle="' +
      esc(prod.name) +
      '">' +
      esc(inBasket ? '✓ ' + inListTxt : addListTxt) +
      '</button>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function renderProductModalHtml(prod, treeInfo, labels) {
    var imgs = ProductModel.getImages(prod);
    var primaryImg = imgs[0] || '';
    var altBase = prod.imageAlt || prod.name || 'Product';
    var specRows = [
      '<b>' + esc(labels.moqLabel) + ':</b> ' + esc(prod.moq || 'MOQ on request'),
      prod.material ? '<b>' + esc(labels.leatherLabel) + ':</b> ' + esc(prod.material) : '',
      prod.sizes ? '<b>' + esc(labels.sizesLabel) + ':</b> ' + esc(prod.sizes) : '',
      prod.colors ? '<b>' + esc(labels.colorsLabel) + ':</b> ' + esc(prod.colors) : '',
      prod.branding ? '<b>' + esc(labels.brandingLabel) + ':</b> ' + esc(prod.branding) : '',
      prod.leadTime ? '<b>' + esc(labels.leadTimeLabel) + ':</b> ' + esc(prod.leadTime) : ''
    ]
      .filter(Boolean)
      .join('<br>');

    var modalThumbsHtml =
      imgs.length > 1
        ? '<div class="modal-thumbs">' +
        imgs
          .map(function (u, tIdx) {
            return (
              '<button type="button" class="modal-thumb-btn' +
              (tIdx === 0 ? ' active' : '') +
              '" data-modal-thumb="' +
              esc(u) +
              '" aria-label="View photo ' +
              (tIdx + 1) +
              '">' +
              '<img src="' +
              esc(u) +
              '" alt="' +
              esc(altBase + ' view ' + (tIdx + 1)) +
              '">' +
              '</button>'
            );
          })
          .join('') +
        '</div>'
        : '';

    return (
      (primaryImg
        ? '<div class="modal-media"><div class="zoomable-media modal-zoom-wrap"><img id="modalMainImg" src="' +
        esc(primaryImg) +
        '" alt="' +
        esc(altBase) +
        '"></div>' +
        modalThumbsHtml +
        '</div>'
        : '') +
      '<div class="num">' +
      esc(treeInfo.pathLabel.toUpperCase()) +
      '</div>' +
      '<h2 class="display modal-title" id="modalTitle">' +
      esc(prod.name) +
      '</h2>' +
      '<p class="muted">' +
      esc(prod.desc) +
      '</p>' +
      '<div class="spec" style="margin-top: 16px;">' +
      specRows +
      '</div>'
    );
  }

  function enableHoverZoom() {
    if (hoverZoomBound || !global.document) return;
    hoverZoomBound = true;
    global.document.addEventListener('mousemove', function (e) {
      var box = e.target && e.target.closest ? e.target.closest('.zoomable-media') : null;
      if (!box) return;
      var img = box.querySelector('img');
      if (!img) return;
      var rect = box.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      var yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      img.style.transformOrigin = xPct.toFixed(1) + '% ' + yPct.toFixed(1) + '%';
    });
    global.document.addEventListener('mouseout', function (e) {
      var box = e.target && e.target.closest ? e.target.closest('.zoomable-media') : null;
      if (!box || (e.relatedTarget && box.contains(e.relatedTarget))) return;
      var img = box.querySelector('img');
      if (img) img.style.transformOrigin = '50% 50%';
    });
  }

  global.NafqViews = global.NafqViews || {};
  global.NafqViews.CustomerShared = {
    $: $,
    isActive: isActive,
    setImgState: setImgState,
    setSectionVisible: setSectionVisible,
    applyThemeVariables: applyThemeVariables,
    applyThemeMode: applyThemeMode,
    initThemeSwitcher: initThemeSwitcher,
    applyLanguageChrome: applyLanguageChrome,
    applyPageSeo: applyPageSeo,
    renderHeaderBrand: renderHeaderBrand,
    renderFooterAndWhatsapp: renderFooterAndWhatsapp,
    renderProductCardHtml: renderProductCardHtml,
    renderProductModalHtml: renderProductModalHtml,
    enableHoverZoom: enableHoverZoom,
    getBasket: getBasket,
    toggleBasketItem: toggleBasketItem,
    clearBasket: clearBasket,
    renderQuoteBasketBar: renderQuoteBasketBar
  };
})(window);

