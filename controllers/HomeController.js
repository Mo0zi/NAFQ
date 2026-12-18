/**
 * CONTROLLER LAYER — HomeController
 * Orchestrates homepage state, events, language switching, scrollspy, quote submission & Model/View sync.
 */
(function (global) {
  'use strict';

  var SiteModel = global.NafqModels.Site;
  var ProductModel = global.NafqModels.Product;
  var InquiryModel = global.NafqModels.Inquiry;
  var SharedView = global.NafqViews.CustomerShared;
  var HomeView = global.NafqViews.Home;
  var i18n = global.NafqI18n;
  var $ = SharedView.$;
  var isActive = SharedView.isActive;
  var esc = SiteModel.escapeHtml;
  var LANG_KEY = 'nafq_customer_lang_v1';

  var initialSite = SiteModel.get();
  var savedLang = '';
  try {
    savedLang = global.localStorage.getItem(LANG_KEY) || '';
  } catch (e) {
    savedLang = '';
  }

  var state = {
    site: initialSite,
    lang: savedLang || (initialSite.company && initialSite.company.defaultLanguage) || 'en',
    activeL1Id: 'All',
    activeL2Id: 'All',
    activeL3Id: 'All',
    searchQuery: '',
    selectedProductName: ''
  };

  function tr(key) {
    return i18n ? i18n.t(state.lang, key) : key;
  }

  function getLabels() {
    return {
      moqLabel: tr('moqLabel'),
      leatherLabel: tr('leatherLabel'),
      sizesLabel: tr('sizesLabel'),
      colorsLabel: tr('colorsLabel'),
      brandingLabel: tr('brandingLabel'),
      leadTimeLabel: tr('leadTimeLabel'),
      viewDetails: tr('viewDetails'),
      requestQuote: tr('requestQuote'),
      addToQuoteList: tr('addToQuoteList'),
      inQuoteList: tr('inQuoteList')
    };
  }

  function getLocalizedSite() {
    return i18n && i18n.translateSiteData ? i18n.translateSiteData(state.site, state.lang) : state.site;
  }

  function applyTranslations() {
    state.lang = SharedView.applyLanguageChrome(state.lang, i18n, tr);
    if ($('q-qty')) $('q-qty').placeholder = tr('formQtyPlaceholder');
    if ($('q-msg')) $('q-msg').placeholder = tr('formMsgPlaceholder');
    if ($('seeHowBtn')) $('seeHowBtn').textContent = tr('seeHowWeWork') + ' →';
    if ($('oemQuoteBtn')) $('oemQuoteBtn').textContent = tr('startPrivateLabel') + ' →';
    if ($('quoteSubmitBtn')) $('quoteSubmitBtn').textContent = tr('formSubmit') + ' →';
    if ($('quoteFormNote')) $('quoteFormNote').textContent = tr('formNote');
  }

  function updateSeo() {
    var site = getLocalizedSite();
    var seo = site.seo || {};
    var company = site.company || {};
    var pageUrl = global.location.href.split('#')[0];
    var activeFaqs = (site.faqs || []).filter(function (item) {
      return isActive(item) && item.q && item.a;
    });
    var visibleProducts = (site.products || []).filter(function (prod) {
      return ProductModel.resolveTree(prod, site.categories).isVisible;
    });

    var graph = [
      SiteModel.buildOrgSchema(site),
      {
        '@type': 'WebSite',
        name: company.name || 'NAFQ Industries',
        url: pageUrl,
        description: seo.description || ''
      }
    ];
    if (visibleProducts.length) {
      graph.push({
        '@type': 'ItemList',
        name: site.productsHeading || 'Wholesale Leather Products',
        itemListElement: visibleProducts.map(function (p, idx) {
          return {
            '@type': 'ListItem',
            position: idx + 1,
            item: { '@type': 'Product', name: p.name, description: p.desc }
          };
        })
      });
    }
    if (activeFaqs.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: activeFaqs.map(function (item) {
          return {
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a }
          };
        })
      });
    }

    SharedView.applyPageSeo({
      site: site,
      title: seo.title || company.name || 'NAFQ Industries',
      description: seo.description || company.tagline || '',
      keywords: seo.keywords || '',
      url: pageUrl,
      graph: graph
    });
  }

  function openProductModal(index) {
    var viewSite = getLocalizedSite();
    var prod = (viewSite.products || [])[index];
    if (!prod) return;
    var treeInfo = ProductModel.resolveTree(prod, viewSite.categories);
    state.selectedProductName = prod.name;
    $('modalContent').innerHTML = SharedView.renderProductModalHtml(prod, treeInfo, getLabels());
    $('productModal').hidden = false;
    $('modalCloseBtn').focus();
  }

  function closeProductModal() {
    $('productModal').hidden = true;
  }

  function goToQuoteWithProduct(productName) {
    closeProductModal();
    var select = $('q-product');
    if (productName) {
      var exists = Array.prototype.some.call(select.options, function (opt) {
        return opt.value === productName;
      });
      if (!exists) {
        var opt = global.document.createElement('option');
        opt.value = productName;
        opt.textContent = productName;
        select.insertBefore(opt, select.firstChild);
      }
      select.value = productName;
    }
    var quoteEl = $('quote');
    if (quoteEl) quoteEl.scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () {
      $('q-name').focus();
    }, 300);
  }

  function renderAll() {
    state.site = SiteModel.get();
    applyTranslations();
    updateSeo();
    var viewSite = getLocalizedSite();
    HomeView.renderCoreSections(viewSite, tr);
    HomeView.renderFeaturedProducts(viewSite, state, tr, getLabels());
    SharedView.renderQuoteBasketBar('#quote', tr);
    HomeView.updateScrollSpy();
  }

  function prefillBasketIntoQuote() {
    var list = SharedView.getBasket();
    if (!list.length) return;
    var summary = 'Multi-style RFQ (' + list.length + ' styles): ' + list.join(', ');
    var select = $('q-product');
    if (select) {
      var optVal = list.length === 1 ? list[0] : 'Multi-Style RFQ (' + list.length + ' items)';
      var exists = Array.prototype.some.call(select.options, function (opt) {
        return opt.value === optVal;
      });
      if (!exists) {
        var opt = global.document.createElement('option');
        opt.value = optVal;
        opt.textContent = optVal;
        select.insertBefore(opt, select.firstChild);
      }
      select.value = optVal;
    }
    var msgEl = $('q-msg');
    if (msgEl && msgEl.value.indexOf('Multi-style RFQ') === -1) {
      msgEl.value = summary + (msgEl.value ? '\n\n' + msgEl.value : '');
    }
    var quoteEl = $('quote');
    if (quoteEl) quoteEl.scrollIntoView({ behavior: 'smooth' });
  }

  function bindEvents() {
    var langSelect = $('langSelect');
    if (langSelect) {
      langSelect.addEventListener('change', function (e) {
        state.lang = e.target.value || 'en';
        try {
          global.localStorage.setItem(LANG_KEY, state.lang);
        } catch (err) {}
        applyTranslations();
        updateSeo();
        var viewSite = getLocalizedSite();
        HomeView.renderCoreSections(viewSite, tr);
        HomeView.renderFeaturedProducts(viewSite, state, tr, getLabels());
      });
    }

    var menuBtn = $('menuBtn');
    var mobileNav = $('mobileNav');
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        mobileNav.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    global.document.addEventListener('click', function (e) {
      var exploreBtn = e.target.closest('[data-explore-cat-id]');
      if (exploreBtn) {
        global.location.href = './category.html?id=' + encodeURIComponent(exploreBtn.getAttribute('data-explore-cat-id'));
        return;
      }
      var seoLink = e.target.closest('[data-seo-quote]');
      if (seoLink) {
        e.preventDefault();
        goToQuoteWithProduct(seoLink.getAttribute('data-seo-quote'));
      }
    });

    $('categoryFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-l1-id]');
      if (!btn) return;
      state.activeL1Id = btn.getAttribute('data-l1-id');
      state.activeL2Id = 'All';
      state.activeL3Id = 'All';
      HomeView.renderFeaturedProducts(getLocalizedSite(), state, tr, getLabels());
    });

    $('subcategoryFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-l2-id]');
      if (!btn) return;
      state.activeL2Id = btn.getAttribute('data-l2-id');
      state.activeL3Id = 'All';
      HomeView.renderFeaturedProducts(getLocalizedSite(), state, tr, getLabels());
    });

    $('subSubcategoryFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-l3-id]');
      if (!btn) return;
      state.activeL3Id = btn.getAttribute('data-l3-id');
      HomeView.renderFeaturedProducts(getLocalizedSite(), state, tr, getLabels());
    });

    $('productSearch').addEventListener('input', function (e) {
      state.searchQuery = e.target.value || '';
      HomeView.renderFeaturedProducts(getLocalizedSite(), state, tr, getLabels());
    });

    $('productGridWrap').addEventListener('click', function (e) {
      var thumbBtn = e.target.closest('[data-card-thumb]');
      if (thumbBtn) {
        e.stopPropagation();
        var cardEl = thumbBtn.closest('.card');
        var mainImg = cardEl && cardEl.querySelector('.card-main-img');
        if (mainImg) mainImg.src = thumbBtn.getAttribute('data-card-thumb');
        cardEl.querySelectorAll('.card-thumb-btn').forEach(function (b) {
          b.classList.toggle('active', b === thumbBtn);
        });
        return;
      }

      var basketBtn = e.target.closest('[data-basket-toggle]');
      if (basketBtn) {
        e.stopPropagation();
        SharedView.toggleBasketItem(basketBtn.getAttribute('data-basket-toggle'));
        HomeView.renderFeaturedProducts(getLocalizedSite(), state, tr, getLabels());
        SharedView.renderQuoteBasketBar('#quote', tr);
        return;
      }

      var quoteBtn = e.target.closest('[data-quick-quote]');
      if (quoteBtn) {
        e.stopPropagation();
        goToQuoteWithProduct(quoteBtn.getAttribute('data-quick-quote'));
        return;
      }

      var detailsBtn = e.target.closest('[data-product-details]');
      if (detailsBtn) {
        e.stopPropagation();
        openProductModal(Number(detailsBtn.getAttribute('data-product-details')));
        return;
      }

      if (e.target.closest('a') || e.target.tagName === 'BUTTON') return;
      var card = e.target.closest('[data-product-index]');
      if (card) {
        e.preventDefault();
        openProductModal(Number(card.getAttribute('data-product-index')));
      }
    });

    $('oemQuoteBtn').addEventListener('click', function () {
      goToQuoteWithProduct(tr('oemQuoteOption'));
    });

    $('modalContent').addEventListener('click', function (e) {
      var mThumb = e.target.closest('[data-modal-thumb]');
      if (!mThumb) return;
      var mainImg = $('modalMainImg');
      if (mainImg) mainImg.src = mThumb.getAttribute('data-modal-thumb');
      $('modalContent').querySelectorAll('.modal-thumb-btn').forEach(function (b) {
        b.classList.toggle('active', b === mThumb);
      });
    });

    $('modalCloseBtn').addEventListener('click', closeProductModal);
    $('modalDismissBtn').addEventListener('click', closeProductModal);
    $('modalQuoteBtn').addEventListener('click', function () {
      goToQuoteWithProduct(state.selectedProductName);
    });
    $('productModal').addEventListener('click', function (e) {
      if (e.target === $('productModal')) closeProductModal();
    });
    global.document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('productModal').hidden) closeProductModal();
    });

    global.document.addEventListener('click', function (e) {
      var rmBtn = e.target.closest('[data-basket-remove]');
      if (rmBtn) {
        SharedView.toggleBasketItem(rmBtn.getAttribute('data-basket-remove'));
        HomeView.renderFeaturedProducts(getLocalizedSite(), state, tr, getLabels());
        SharedView.renderQuoteBasketBar('#quote', tr);
        return;
      }
      var clrBtn = e.target.closest('[data-basket-clear]');
      if (clrBtn) {
        SharedView.clearBasket();
        HomeView.renderFeaturedProducts(getLocalizedSite(), state, tr, getLabels());
        SharedView.renderQuoteBasketBar('#quote', tr);
        return;
      }
      var procBtn = e.target.closest('[data-basket-proceed]');
      if (procBtn) {
        e.preventDefault();
        prefillBasketIntoQuote();
      }
    });

    $('quoteForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var formEl = e.target;
      var errEl = $('qerr');
      var name = $('q-name').value.trim();
      var email = $('q-email').value.trim();

      if (!name) {
        errEl.innerHTML = '<p class="error" role="alert">' + esc(tr('errName')) + '</p>';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errEl.innerHTML = '<p class="error" role="alert">' + esc(tr('errEmail')) + '</p>';
        return;
      }

      var submitBtn = $('quoteSubmitBtn');
      var fileInput = $('q-attachment');
      var file = fileInput && fileInput.files && fileInput.files[0];
      if (file && file.size > 5 * 1024 * 1024) {
        errEl.innerHTML = '<p class="error" role="alert">Attachment must be under 5 MB.</p>';
        return;
      }

      function sendPayload(attachmentObj) {
        if (submitBtn) submitBtn.disabled = true;
        var prodVal = $('q-product').value;
        InquiryModel.submit({
          name: name,
          company: $('q-company').value.trim(),
          email: email,
          phone: $('q-phone').value.trim(),
          country: $('q-country').value.trim(),
          product: prodVal,
          quantity: $('q-qty').value.trim(),
          message: $('q-msg').value.trim(),
          attachment: attachmentObj || null
        })
          .then(function () {
            if (prodVal && prodVal.indexOf('Multi-Style RFQ') === 0) {
              SharedView.clearBasket();
              HomeView.renderFeaturedProducts(getLocalizedSite(), state, tr, getLabels());
              SharedView.renderQuoteBasketBar('#quote', tr);
            }
            formEl.reset();
            errEl.innerHTML = '<p class="success" role="status">' + esc(tr('quoteSuccess')) + '</p>';
          })
          .catch(function (err) {
            errEl.innerHTML = '<p class="error" role="alert">' + esc((err && err.message) || 'Failed to submit inquiry.') + '</p>';
          })
          .finally(function () {
            if (submitBtn) submitBtn.disabled = false;
          });
      }

      if (file) {
        var reader = new FileReader();
        reader.onload = function () {
          sendPayload({
            name: file.name,
            mimeType: file.type || 'application/octet-stream',
            dataUrl: String(reader.result || '')
          });
        };
        reader.onerror = function () {
          errEl.innerHTML = '<p class="error" role="alert">Could not read attached file.</p>';
        };
        reader.readAsDataURL(file);
      } else {
        sendPayload(null);
      }
    });

    var ticking = false;
    function scheduleSpy() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(function () {
        ticking = false;
        HomeView.updateScrollSpy();
      });
    }
    global.addEventListener('scroll', scheduleSpy, { passive: true });
    global.addEventListener('resize', scheduleSpy, { passive: true });

    global.addEventListener('storage', function (e) {
      if (e.key === SiteModel.STORAGE_KEY) renderAll();
    });
  }

  renderAll();
  bindEvents();
  SharedView.enableHoverZoom();
  SiteModel.syncFromServer().then(function (res) {
    if (res && res.updated) renderAll();
  });

  var urlParams = new URLSearchParams(global.location.search);
  var prefillProd = urlParams.get('product');
  if (urlParams.get('basket') === '1') {
    prefillBasketIntoQuote();
  } else if (prefillProd) {
    var select = $('q-product');
    if (select) {
      var exists = Array.prototype.some.call(select.options, function (opt) {
        return opt.value === prefillProd;
      });
      if (!exists) {
        var opt = global.document.createElement('option');
        opt.value = prefillProd;
        opt.textContent = prefillProd;
        select.insertBefore(opt, select.firstChild);
      }
      select.value = prefillProd;
    }
  }
})(window);

