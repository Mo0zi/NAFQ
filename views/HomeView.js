/**
 * VIEW LAYER — HomeView
 * Renders all sections of the Customer Homepage (Hero, Marquee, Collections, About,
 * Featured Products preview, Process, OEM, Why Us, FAQ, Contact & Bulk Quote, Scrollspy).
 */
(function (global) {
  'use strict';

  var SiteModel = global.NafqModels.Site;
  var ProductModel = global.NafqModels.Product;
  var SharedView = global.NafqViews.CustomerShared;
  var CatalogView = global.NafqViews.Catalog;
  var $ = SharedView.$;
  var isActive = SharedView.isActive;
  var esc = SiteModel.escapeHtml;

  function renderCoreSections(site, trFn) {
    var sec = site.sections || {};
    var company = site.company || {};
    var hero = site.hero || {};
    var about = site.about || {};
    var oem = site.oem || {};
    var companyName = company.name || 'NAFQ Industries';
    var safeLogo = SiteModel.sanitizeImageUrl(company.logo);

    SharedView.renderHeaderBrand(site, { trFn: trFn });
    SharedView.setSectionVisible('top', sec.hero !== false);
    SharedView.setSectionVisible('marqueeSection', sec.marquee !== false);
    SharedView.setSectionVisible('collections', sec.collections !== false);
    SharedView.setSectionVisible('about', sec.about !== false);
    SharedView.setSectionVisible('products', sec.products !== false);
    SharedView.setSectionVisible('process', sec.process !== false);
    SharedView.setSectionVisible('oem', sec.oem !== false);
    SharedView.setSectionVisible('why-us', sec.why !== false);
    SharedView.setSectionVisible('faq', sec.faq !== false);
    SharedView.setSectionVisible('quote', sec.quote !== false);

    // Hero
    SharedView.setImgState($('heroPhoto'), SiteModel.sanitizeImageUrl(hero.image), hero.imageAlt || companyName);
    SharedView.setImgState($('heroLogo'), safeLogo, companyName + ' emblem');
    SharedView.setImgState($('aboutLogo'), safeLogo, companyName + ' emblem');
    $('heroKicker').textContent = hero.kicker || '';
    $('heroLine1').textContent = hero.line1 || '';
    $('heroLine2').textContent = hero.line2 || '';
    $('heroLine3').textContent = hero.line3 || '';
    $('heroTagline').textContent = company.tagline || '';
    $('heroSubtitle').textContent = hero.subtitle || '';
    $('heroSecondaryCta').textContent = hero.secondaryCta || 'Request a Bulk Quote';
    $('heroPrimaryCta').textContent = (hero.primaryCta || 'View Products') + ' →';

    $('heroBadges').innerHTML = (hero.badges || [])
      .filter(isActive)
      .map(function (badge) {
        return '<li>' + esc(badge.text) + '</li>';
      })
      .join('');

    // Marquee & Collections
    var activeCats = SiteModel.getActiveCategories(site);
    var marqueeLabels = activeCats.length
      ? activeCats.map(function (cat) {
          return (cat.name || '').replace(/^Wholesale\s+/i, '');
        })
      : [
          'Wholesale Leather Garments',
          'OEM & Private Label',
          'Custom Designs',
          'Bulk Export',
          'Sialkot, Pakistan'
        ];
    var marqueeItems = marqueeLabels.concat(marqueeLabels);
    $('marqueeTrack').innerHTML = marqueeItems
      .map(function (label) {
        return '<span>' + esc(label) + ' ◆</span>';
      })
      .join('');

    $('collectionsHeading').textContent = site.collectionsHeading || 'Product Collections';
    $('collectionsIntro').textContent = site.collectionsIntro || '';
    $('collectionsGrid').innerHTML = activeCats.length
      ? activeCats
          .map(function (cat, idx) {
            var imgUrl = SiteModel.sanitizeImageUrl(cat.image);
            var activeSubCount = (cat.children || []).filter(isActive).length;
            var mediaHtml = imgUrl
              ? '<img loading="lazy" src="' +
                esc(imgUrl) +
                '" alt="' +
                esc(cat.imageAlt || cat.name) +
                '">'
              : '<div class="cat-no-photo">' +
                '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
                '<path d="M12 2L4 6v6c0 5.5 3.4 9.8 8 11 4.6-1.2 8-5.5 8-11V6l-8-4z"/>' +
                '</svg>' +
                '<span>' +
                esc(trFn('oemPhotoPending')) +
                '</span>' +
                '</div>';
            return (
              '<article class="cat">' +
              mediaHtml +
              '<div class="over"></div>' +
              '<div class="txt">' +
              '<div class="num">' +
              String(idx + 1).padStart(2, '0') +
              (activeSubCount ? ' · ' + activeSubCount + ' ' + esc(trFn('subcatPrefix')) : ' · B2B') +
              '</div>' +
              '<h3 class="display">' +
              esc(cat.name) +
              '</h3>' +
              '<p>' +
              esc(cat.desc) +
              '</p>' +
              '<button type="button" class="explore" data-explore-cat-id="' +
              esc(cat.id) +
              '">' +
              esc(trFn('exploreBtn')) +
              ' &rarr;</button>' +
              '</div>' +
              '</article>'
            );
          })
          .join('')
      : '<p class="panel" style="grid-column: 1 / -1;">' + esc(trFn('noCatsAdded')) + '</p>';

    // About
    $('aboutKicker').textContent = about.kicker || '';
    $('aboutHeadingMain').textContent = about.heading || '';
    $('aboutHeadingAccent').textContent = about.headingAccent || '';
    $('aboutBody1').textContent = about.body1 || '';
    $('aboutBody2').textContent = about.body2 || '';
    $('aboutPoints').innerHTML = (about.points || [])
      .filter(isActive)
      .map(function (pt) {
        return '<li>' + esc(pt.text) + '</li>';
      })
      .join('');
    SharedView.setImgState(
      $('aboutPhoto'),
      SiteModel.sanitizeImageUrl(about.image),
      about.imageAlt || companyName + ' workshop'
    );
    var aboutBadge = $('aboutBadge');
    if (about.badge && about.badge.trim()) {
      aboutBadge.textContent = about.badge.trim();
      aboutBadge.hidden = false;
    } else {
      aboutBadge.hidden = true;
    }

    // Products Heading
    $('productsHeading').textContent = site.productsHeading || 'Wholesale Products & Styles';
    $('productsIntro').textContent = site.productsIntro || '';

    // Manufacturing Process
    $('processHeading').textContent = site.processHeading || 'From Brief to Bulk Shipment';
    $('processList').innerHTML = (site.processSteps || [])
      .filter(isActive)
      .map(function (step, idx) {
        return (
          '<li class="step">' +
          '<div class="display n">' +
          String(idx + 1).padStart(2, '0') +
          '</div>' +
          '<h3>' +
          esc(step.title) +
          '</h3>' +
          '<p class="muted">' +
          esc(step.desc) +
          '</p>' +
          '</li>'
        );
      })
      .join('');

    // OEM & Private Label
    SharedView.setImgState(
      $('oemPhoto'),
      SiteModel.sanitizeImageUrl(oem.image),
      oem.imageAlt || 'OEM private label leather grain'
    );
    $('oemKicker').textContent = oem.kicker || '';
    $('oemHeading').textContent = oem.heading || '';
    $('oemBody').textContent = oem.body || '';
    $('oemPoints').innerHTML = (oem.points || [])
      .filter(isActive)
      .map(function (pt) {
        return '<li>' + esc(pt.text) + '</li>';
      })
      .join('');

    var capGrid = $('oemCapabilitiesGrid');
    if (capGrid) {
      var caps = (oem.capabilities || []).filter(function (c) {
        return c && c.active !== false && (c.label || c.value);
      });
      capGrid.innerHTML = caps
        .map(function (c) {
          return (
            '<div class="oem-spec-item">' +
            '<dt>' +
            esc(c.label) +
            '</dt>' +
            '<dd>' +
            esc(c.value) +
            '</dd>' +
            '</div>'
          );
        })
        .join('');
      capGrid.hidden = !caps.length;
    }

    // Why Us
    $('whyHeading').textContent = site.whyHeading || 'Why Business Buyers Work With Us';
    $('whyGrid').innerHTML = (site.why || [])
      .filter(isActive)
      .map(function (item, idx) {
        return (
          '<article class="why">' +
          '<div class="display n">' +
          String(idx + 1).padStart(2, '0') +
          '</div>' +
          '<h3>' +
          esc(item.title) +
          '</h3>' +
          '<p class="muted">' +
          esc(item.desc) +
          '</p>' +
          '</article>'
        );
      })
      .join('');

    // FAQ
    if ($('faqHeading')) {
      $('faqHeading').innerHTML =
        esc(trFn('faqMainTitle')) + ' <span class="tan">' + esc(trFn('faqMainAccent')) + '</span>';
    }
    $('faqList').innerHTML = (site.faqs || [])
      .filter(isActive)
      .map(function (faq, idx) {
        return (
          '<details' +
          (idx === 0 ? ' open' : '') +
          '>' +
          '<summary>' +
          esc(faq.q) +
          '</summary>' +
          '<p>' +
          esc(faq.a) +
          '</p>' +
          '</details>'
        );
      })
      .join('');

    // Quote & Contact & Footer
    $('quoteHeading').textContent = site.quoteHeading || 'Request a Bulk Quote';
    $('quoteIntro').textContent = site.quoteIntro || '';
    renderQuoteContact(site, trFn);
    populateProductSelect(site, trFn);
    SharedView.renderFooterAndWhatsapp(site, {
      quoteHref: '#quote',
      footerCatAttr: 'data-explore-cat-id',
      inlineSeoQuote: true,
      trFn: trFn
    });
  }

  function renderQuoteContact(site, trFn) {
    var tr = trFn || function (k) {
      return k;
    };
    var sec = site.sections || {};
    var contact = site.contact || {};
    var social = site.social || {};
    var waDigits = (contact.whatsapp || '').replace(/\D/g, '');

    var addrParts = [];
    if (contact.address && contact.address.trim()) {
      addrParts.push('<b>' + esc(tr('factoryOffice')) + '</b>' + esc(contact.address.trim()));
    }
    if (contact.phone && contact.phone.trim()) {
      var tel = 'tel:' + contact.phone.replace(/[^+\d]/g, '');
      addrParts.push('<b>' + esc(tr('phoneLabel')) + '</b><a href="' + esc(tel) + '">' + esc(contact.phone.trim()) + '</a>');
    }
    if (contact.email && contact.email.trim()) {
      addrParts.push(
        '<b>' +
          esc(tr('businessEmailLabel')) +
          '</b><a href="mailto:' +
          esc(contact.email.trim()) +
          '">' +
          esc(contact.email.trim()) +
          '</a>'
      );
    }
    if (waDigits && sec.whatsapp !== false) {
      addrParts.push(
        '<b>' +
          esc(tr('whatsappLabel')) +
          '</b><a target="_blank" rel="noopener noreferrer" href="https://wa.me/' +
          waDigits +
          '">' +
          esc(contact.whatsapp.trim()) +
          '</a>'
      );
    }
    if (contact.hours && contact.hours.trim()) {
      addrParts.push('<b>' + esc(tr('workingHoursLabel')) + '</b>' + esc(contact.hours.trim()));
    }
    if (!contact.phone && !contact.email && !waDigits) {
      addrParts.push(
        '<p class="note" style="border: 1px dashed var(--gold); padding: 14px; margin-top: 20px;">Direct phone and email contact channels can be updated in the site administrator portal.</p>'
      );
    }
    $('contactAddress').innerHTML = addrParts.join('');

    var socialList = [
      ['Facebook', social.facebook],
      ['Instagram', social.instagram],
      ['LinkedIn', social.linkedin],
      ['X', social.x],
      ['Pinterest', social.pinterest],
      ['Threads', social.threads]
    ].filter(function (entry) {
      return entry[1] && entry[1].active !== false && entry[1].url && entry[1].url.trim();
    });

    $('socialLinks').innerHTML = socialList
      .map(function (entry) {
        var safe = SiteModel.sanitizeExternalUrl(entry[1].url);
        return (
          '<a class="btn ghost" target="_blank" rel="noopener noreferrer" href="' +
          esc(safe) +
          '">' +
          esc(entry[0]) +
          '</a>'
        );
      })
      .join('');
  }

  function populateProductSelect(site, trFn) {
    var select = $('q-product');
    var prev = select.value;
    var items = [];
    (site.products || []).forEach(function (p) {
      var treeInfo = ProductModel.resolveTree(p, site.categories);
      if (treeInfo.isVisible && p.name) items.push(p.name);
    });
    SiteModel.getActiveCategories(site).forEach(function (c) {
      if (c.name && items.indexOf(c.name) === -1) items.push(c.name);
    });
    items.push(trFn ? trFn('oemQuoteOption') : 'OEM / Private Label Manufacturing');

    select.innerHTML = items
      .map(function (item) {
        return '<option value="' + esc(item) + '">' + esc(item) + '</option>';
      })
      .join('');

    if (prev && items.indexOf(prev) !== -1) {
      select.value = prev;
    }
  }

  function renderFeaturedProducts(site, state, trFn, labels) {
    CatalogView.renderTreeFilters(site, state, trFn);

    var products = site.products || [];
    var filtered = ProductModel.filterProducts(products, site.categories, {
      l1Id: state.activeL1Id,
      l2Id: state.activeL2Id,
      l3Id: state.activeL3Id,
      query: state.searchQuery
    });

    var wrap = $('productGridWrap');
    if (!filtered.length) {
      wrap.innerHTML = '<p class="panel" style="margin-top: 32px;">' + esc(trFn('noProductsMsg')) + '</p>';
      return;
    }

    var homeLimit = Math.max(1, Number(site.homeProductsLimit) || 3);
    var displayed = filtered.slice(0, homeLimit);
    var queryParts = [];
    if (state.activeL1Id !== 'All') queryParts.push('cat=' + encodeURIComponent(state.activeL1Id));
    if (state.activeL2Id !== 'All') queryParts.push('sub=' + encodeURIComponent(state.activeL2Id));
    if (state.activeL3Id !== 'All') queryParts.push('sub3=' + encodeURIComponent(state.activeL3Id));
    if (state.searchQuery.trim()) queryParts.push('q=' + encodeURIComponent(state.searchQuery.trim()));
    var viewAllHref = './products.html' + (queryParts.length ? '?' + queryParts.join('&') : '');

    wrap.innerHTML =
      '<div class="grid3">' +
      displayed
        .map(function (prod) {
          var originalIdx = products.indexOf(prod);
          var treeInfo = ProductModel.resolveTree(prod, site.categories);
          return SharedView.renderProductCardHtml(prod, originalIdx, treeInfo, labels);
        })
        .join('') +
      '</div>' +
      '<div class="row" style="margin-top: 28px; align-items: center; justify-content: space-between;">' +
      '<p class="note" style="margin: 0;">' +
      esc(
        global.NafqI18n && global.NafqI18n.tf
          ? global.NafqI18n.tf(state.lang, 'showingFeaturedTpl', { shown: displayed.length, total: filtered.length })
          : 'Showing ' +
              displayed.length +
              ' featured of ' +
              filtered.length +
              (filtered.length === 1 ? ' wholesale product' : ' wholesale products')
      ) +
      '</p>' +
      '<a class="btn" id="viewAllProductsBtn" href="' +
      esc(viewAllHref) +
      '">' +
      esc(
        global.NafqI18n && global.NafqI18n.tf
          ? global.NafqI18n.tf(state.lang, 'viewAllProductsTpl', { total: filtered.length })
          : 'View All Products (' + filtered.length + ')'
      ) +
      ' &rarr;</a>' +
      '</div>';
  }

  function updateScrollSpy() {
    var trackedIds = ['about', 'products', 'process', 'oem', 'faq', 'quote'];
    var headerEl = global.document.querySelector('header');
    var headerH = headerEl ? headerEl.offsetHeight : 80;
    var scrollTop = global.scrollY || global.pageYOffset || 0;
    var docHeight = global.document.documentElement.scrollHeight;
    var winHeight = global.innerHeight || 800;
    var probeY = scrollTop + headerH + 90;

    var visibleSections = [];
    trackedIds.forEach(function (id) {
      var el = $(id);
      if (el && !el.hidden) {
        visibleSections.push({
          id: id,
          top: el.getBoundingClientRect().top + scrollTop
        });
      }
    });

    var activeId = '';
    if (visibleSections.length) {
      if (scrollTop + winHeight >= docHeight - 24 && scrollTop > 40) {
        activeId = visibleSections[visibleSections.length - 1].id;
      } else {
        for (var i = 0; i < visibleSections.length; i++) {
          if (probeY >= visibleSections[i].top) {
            activeId = visibleSections[i].id;
          }
        }
      }
    }

    global.document
      .querySelectorAll('nav.main a[href^="#"], #mobileNav a[href^="#"]')
      .forEach(function (link) {
        var targetId = (link.getAttribute('href') || '').slice(1);
        var isMatch = Boolean(activeId) && targetId === activeId;
        link.classList.toggle('is-active', isMatch);
        if (isMatch) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
  }

  global.NafqViews = global.NafqViews || {};
  global.NafqViews.Home = {
    renderCoreSections: renderCoreSections,
    renderFeaturedProducts: renderFeaturedProducts,
    populateProductSelect: populateProductSelect,
    updateScrollSpy: updateScrollSpy
  };
})(window);

