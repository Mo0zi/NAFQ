/**
 * CONTROLLER LAYER — CategoryController
 * Orchestrates the dedicated Category & Subcategories page (`customer/category.html`).
 */
(function (global) {
  'use strict';

  var SiteModel = global.NafqModels.Site;
  var ProductModel = global.NafqModels.Product;
  var SharedView = global.NafqViews.CustomerShared;
  var CatalogView = global.NafqViews.Catalog;
  var i18n = global.NafqI18n;
  var $ = SharedView.$;
  var LANG_KEY = 'nafq_customer_lang_v1';

  var params = new URLSearchParams(global.location.search);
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
    categoryId: params.get('id') || global.__NAFQ_INITIAL_CATEGORY_ID || '',
    activeL2Id: params.get('sub') || 'All',
    activeL3Id: params.get('sub3') || 'All',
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

  function getSelectedCategory(site) {
    var activeCats = SiteModel.getActiveCategories(site);
    var match = activeCats.find(function (c) {
      return c.id === state.categoryId;
    });
    if (!match && activeCats.length) {
      match = activeCats[0];
      state.categoryId = match.id;
    }
    return match || null;
  }

  function renderHeaderFooterAndSeo(site, category) {
    var seo = site.seo || {};
    var company = site.company || {};
    var companyName = company.name || 'NAFQ Industries';
    var catName = category ? category.name : 'Collections';
    var basePageUrl = global.location.href.split('#')[0];
    var catImg = category ? SiteModel.sanitizeImageUrl(category.image) : '';
    var catProducts = ProductModel.filterProducts(site.products, site.categories, {
      l1Id: category ? category.id : 'All'
    });

    SharedView.renderHeaderBrand(site, { trFn: tr });
    SharedView.renderFooterAndWhatsapp(site, {
      quoteHref: './index.html#quote',
      footerCatAttr: 'data-nav-cat-id',
      whatsappText: 'Hello ' + companyName + ', I would like a bulk quote for ' + catName + '.',
      trFn: tr
    });

    var graph = [
      SiteModel.buildOrgSchema(site),
      {
        '@type': 'CollectionPage',
        name: catName + ' | ' + companyName,
        description: (category && category.desc) || seo.description || '',
        url: basePageUrl
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'All Collections',
            item: new URL('./index.html#collections', global.location.href).href
          },
          { '@type': 'ListItem', position: 2, name: catName, item: basePageUrl }
        ]
      }
    ];
    if (catProducts.length) {
      graph.push({
        '@type': 'ItemList',
        name: catName,
        itemListElement: catProducts.map(function (p, idx) {
          return {
            '@type': 'ListItem',
            position: idx + 1,
            item: { '@type': 'Product', name: p.name, description: p.desc }
          };
        })
      });
    }

    SharedView.applyPageSeo({
      site: site,
      title: catName + ' | ' + companyName,
      description: (category && category.desc) || seo.description || '',
      keywords: seo.keywords || '',
      url: basePageUrl,
      image: catImg,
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

  function navigateToQuote(productName) {
    global.location.href = './index.html?product=' + encodeURIComponent(productName || '') + '#quote';
  }

  function renderAll() {
    state.site = SiteModel.get();
    state.lang = SharedView.applyLanguageChrome(state.lang, i18n, tr);
    var viewSite = getLocalizedSite();
    var category = getSelectedCategory(viewSite);
    renderHeaderFooterAndSeo(viewSite, category);
    CatalogView.renderCategoryCatalog(viewSite, category, state, tr, getLabels());
    SharedView.renderQuoteBasketBar('./index.html?basket=1#quote', tr);
  }

  function bindEvents() {
    var menuBtn = $('menuBtn');
    var mobileNav = $('mobileNav');
    menuBtn.addEventListener('click', function () {
      var open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    var langSelect = $('langSelect');
    if (langSelect) {
      langSelect.addEventListener('change', function (e) {
        state.lang = e.target.value || 'en';
        try {
          global.localStorage.setItem(LANG_KEY, state.lang);
        } catch (err) {}
        renderAll();
      });
    }

    $('subcatCardsGrid').addEventListener('click', function (e) {
      var card = e.target.closest('[data-l2-id]');
      if (!card) return;
      var chosen = card.getAttribute('data-l2-id');
      state.activeL2Id = state.activeL2Id === chosen ? 'All' : chosen;
      state.activeL3Id = 'All';
      var viewSite = getLocalizedSite();
      CatalogView.renderCategoryCatalog(viewSite, getSelectedCategory(viewSite), state, tr, getLabels());
    });

    $('subcategoryFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-l2-id]');
      if (!btn) return;
      state.activeL2Id = btn.getAttribute('data-l2-id');
      state.activeL3Id = 'All';
      var viewSite = getLocalizedSite();
      CatalogView.renderCategoryCatalog(viewSite, getSelectedCategory(viewSite), state, tr, getLabels());
    });

    $('subSubcategoryFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-l3-id]');
      if (!btn) return;
      state.activeL3Id = btn.getAttribute('data-l3-id');
      var viewSite = getLocalizedSite();
      CatalogView.renderCategoryCatalog(viewSite, getSelectedCategory(viewSite), state, tr, getLabels());
    });

    $('productSearch').addEventListener('input', function (e) {
      state.searchQuery = e.target.value || '';
      var viewSite = getLocalizedSite();
      CatalogView.renderCategoryCatalog(viewSite, getSelectedCategory(viewSite), state, tr, getLabels());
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
        var viewSiteBasket = getLocalizedSite();
        CatalogView.renderCategoryCatalog(viewSiteBasket, getSelectedCategory(viewSiteBasket), state, tr, getLabels());
        SharedView.renderQuoteBasketBar('./index.html?basket=1#quote', tr);
        return;
      }

      var quoteBtn = e.target.closest('[data-quick-quote]');
      if (quoteBtn) {
        e.stopPropagation();
        navigateToQuote(quoteBtn.getAttribute('data-quick-quote'));
        return;
      }

      var detailsBtn = e.target.closest('[data-product-details]');
      if (detailsBtn) {
        e.stopPropagation();
        openProductModal(Number(detailsBtn.getAttribute('data-product-details')));
        return;
      }

      if (e.target.tagName === 'BUTTON') return;
      var card = e.target.closest('[data-product-index]');
      if (card) {
        e.preventDefault();
        openProductModal(Number(card.getAttribute('data-product-index')));
      }
    });

    global.document.addEventListener('click', function (e) {
      var rmBtn = e.target.closest('[data-basket-remove]');
      if (rmBtn) {
        SharedView.toggleBasketItem(rmBtn.getAttribute('data-basket-remove'));
        var viewSiteRm = getLocalizedSite();
        CatalogView.renderCategoryCatalog(viewSiteRm, getSelectedCategory(viewSiteRm), state, tr, getLabels());
        SharedView.renderQuoteBasketBar('./index.html?basket=1#quote', tr);
        return;
      }
      var clrBtn = e.target.closest('[data-basket-clear]');
      if (clrBtn) {
        SharedView.clearBasket();
        var viewSiteClr = getLocalizedSite();
        CatalogView.renderCategoryCatalog(viewSiteClr, getSelectedCategory(viewSiteClr), state, tr, getLabels());
        SharedView.renderQuoteBasketBar('./index.html?basket=1#quote', tr);
        return;
      }
      var btn = e.target.closest('[data-nav-cat-id]');
      if (btn) {
        global.location.href = './category.html?id=' + encodeURIComponent(btn.getAttribute('data-nav-cat-id'));
      }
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
      navigateToQuote(state.selectedProductName);
    });
    $('productModal').addEventListener('click', function (e) {
      if (e.target === $('productModal')) closeProductModal();
    });
    global.document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('productModal').hidden) closeProductModal();
    });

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
})(window);

