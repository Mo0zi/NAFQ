/**
 * CONTROLLER LAYER — ProductsController
 * Orchestrates the dedicated full Products Catalogue page (`customer/products.html`).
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
    activeL1Id: params.get('cat') || 'All',
    activeL2Id: params.get('sub') || 'All',
    activeL3Id: params.get('sub3') || 'All',
    searchQuery: params.get('q') || '',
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
    if ($('productSearch')) $('productSearch').value = state.searchQuery;
  }

  function renderChrome(site) {
    var seo = site.seo || {};
    var company = site.company || {};
    var companyName = company.name || 'NAFQ Industries';

    SharedView.renderHeaderBrand(site, { trFn: tr });
    SharedView.renderFooterAndWhatsapp(site, {
      quoteHref: './index.html#quote',
      footerCatAttr: 'data-nav-cat-id',
      trFn: tr
    });

    var pageTitle = (site.productsHeading || 'Wholesale Products & Styles') + ' | ' + companyName;
    var pageDesc = site.productsIntro || seo.description || '';
    var basePageUrl = global.location.href.split('#')[0];
    var allVisibleProducts = ProductModel.filterProducts(site.products, site.categories, {});

    var graph = [
      SiteModel.buildOrgSchema(site),
      { '@type': 'CollectionPage', name: pageTitle, description: pageDesc, url: basePageUrl },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: tr('homeLabel'), item: new URL('./index.html', global.location.href).href },
          { '@type': 'ListItem', position: 2, name: site.productsHeading || 'Products', item: basePageUrl }
        ]
      }
    ];
    if (allVisibleProducts.length) {
      graph.push({
        '@type': 'ItemList',
        name: site.productsHeading || 'Wholesale Leather Products',
        itemListElement: allVisibleProducts.map(function (p, idx) {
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
      title: pageTitle,
      description: pageDesc,
      keywords: seo.keywords || '',
      url: basePageUrl,
      graph: graph
    });

    $('productsPageTitle').textContent = site.productsHeading || 'Wholesale Products & Styles';
    $('productsPageIntro').textContent = site.productsIntro || '';
  }

  function openProductModal(index) {
    var viewSite = getLocalizedSite();
    var prod = (viewSite.products || [])[index];
    if (!prod) return;
    var treeInfo = ProductModel.resolveTree(prod, viewSite.categories);
    state.selectedProductName = prod.name;
    $('modalContent').innerHTML = SharedView.renderProductModalHtml(prod, treeInfo, getLabels());
    $('productModal').hidden = false;
    global.document.body.style.overflow = 'hidden';
  }

  function closeProductModal() {
    $('productModal').hidden = true;
    global.document.body.style.overflow = '';
  }

  function navigateToQuote(productName) {
    global.location.href = './index.html?product=' + encodeURIComponent(productName || '') + '#quote';
  }

  function renderAll() {
    state.site = SiteModel.get();
    applyTranslations();
    var viewSite = getLocalizedSite();
    renderChrome(viewSite);
    CatalogView.renderFullProductsGrid(viewSite, state, tr, getLabels());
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

    $('langSelect').addEventListener('change', function (e) {
      state.lang = e.target.value || 'en';
      try {
        global.localStorage.setItem(LANG_KEY, state.lang);
      } catch (err) {}
      applyTranslations();
      var viewSite = getLocalizedSite();
      renderChrome(viewSite);
      CatalogView.renderFullProductsGrid(viewSite, state, tr, getLabels());
    });

    $('categoryFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-l1-id]');
      if (!btn) return;
      state.activeL1Id = btn.getAttribute('data-l1-id');
      state.activeL2Id = 'All';
      state.activeL3Id = 'All';
      CatalogView.renderFullProductsGrid(getLocalizedSite(), state, tr, getLabels());
    });

    $('subcategoryFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-l2-id]');
      if (!btn) return;
      state.activeL2Id = btn.getAttribute('data-l2-id');
      state.activeL3Id = 'All';
      CatalogView.renderFullProductsGrid(getLocalizedSite(), state, tr, getLabels());
    });

    $('subSubcategoryFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-l3-id]');
      if (!btn) return;
      state.activeL3Id = btn.getAttribute('data-l3-id');
      CatalogView.renderFullProductsGrid(getLocalizedSite(), state, tr, getLabels());
    });

    $('productSearch').addEventListener('input', function (e) {
      state.searchQuery = e.target.value || '';
      CatalogView.renderFullProductsGrid(getLocalizedSite(), state, tr, getLabels());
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
        CatalogView.renderFullProductsGrid(getLocalizedSite(), state, tr, getLabels());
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
      if (card) openProductModal(Number(card.getAttribute('data-product-index')));
    });

    global.document.addEventListener('click', function (e) {
      var rmBtn = e.target.closest('[data-basket-remove]');
      if (rmBtn) {
        SharedView.toggleBasketItem(rmBtn.getAttribute('data-basket-remove'));
        CatalogView.renderFullProductsGrid(getLocalizedSite(), state, tr, getLabels());
        SharedView.renderQuoteBasketBar('./index.html?basket=1#quote', tr);
        return;
      }
      var clrBtn = e.target.closest('[data-basket-clear]');
      if (clrBtn) {
        SharedView.clearBasket();
        CatalogView.renderFullProductsGrid(getLocalizedSite(), state, tr, getLabels());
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

