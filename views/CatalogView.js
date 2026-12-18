/**
 * VIEW LAYER — CatalogView
 * Renders shared 3-level Category/Subcategory/Level-3 tree filters,
 * the dedicated Products page, and the dedicated Category page.
 */
(function (global) {
  'use strict';

  var SiteModel = global.NafqModels.Site;
  var ProductModel = global.NafqModels.Product;
  var SharedView = global.NafqViews.CustomerShared;
  var $ = SharedView.$;
  var isActive = SharedView.isActive;
  var esc = SiteModel.escapeHtml;

  /**
   * Shared 3-level filter bar renderer used across Home, Products, and Category pages.
   */
  function renderTreeFilters(site, state, trFn, opts) {
    var cfg = opts || {};
    var activeCats = SiteModel.getActiveCategories(site);
    var selectedL1 = null;

    if (!cfg.fixedCategory) {
      selectedL1 = activeCats.find(function (c) {
        return c.id === state.activeL1Id;
      }) || null;
      if (!selectedL1) {
        state.activeL1Id = 'All';
        state.activeL2Id = 'All';
        state.activeL3Id = 'All';
      }

      var l1Html =
        '<button type="button" data-l1-id="All" aria-pressed="' +
        (state.activeL1Id === 'All' ? 'true' : 'false') +
        '">' +
        esc(trFn('allPrefix')) +
        '</button>';
      l1Html += activeCats
        .map(function (cat) {
          var pressed = state.activeL1Id === cat.id ? 'true' : 'false';
          return (
            '<button type="button" data-l1-id="' +
            esc(cat.id) +
            '" aria-pressed="' +
            pressed +
            '">' +
            esc(cat.name) +
            '</button>'
          );
        })
        .join('');
      if ($('categoryFilters')) $('categoryFilters').innerHTML = l1Html;
    } else {
      selectedL1 = cfg.fixedCategory;
    }

    var subContainer = $('subcategoryFilters');
    var activeL2List = selectedL1 ? (selectedL1.children || []).filter(isActive) : [];
    var selectedL2 = activeL2List.find(function (c2) {
      return c2.id === state.activeL2Id;
    });
    if (!selectedL2) {
      state.activeL2Id = 'All';
      state.activeL3Id = 'All';
    }

    if (selectedL1 && activeL2List.length && subContainer) {
      var l2Html =
        '<button type="button" data-l2-id="All" aria-pressed="' +
        (state.activeL2Id === 'All' ? 'true' : 'false') +
        '">' +
        esc(trFn('allPrefix')) +
        ' ' +
        esc(selectedL1.name.replace(/^Wholesale\s+/i, '')) +
        '</button>';
      l2Html += activeL2List
        .map(function (sub) {
          var pressed = state.activeL2Id === sub.id ? 'true' : 'false';
          return (
            '<button type="button" data-l2-id="' +
            esc(sub.id) +
            '" aria-pressed="' +
            pressed +
            '">' +
            esc(sub.name) +
            '</button>'
          );
        })
        .join('');
      subContainer.innerHTML = l2Html;
      subContainer.hidden = false;
    } else if (subContainer) {
      subContainer.innerHTML = '';
      subContainer.hidden = true;
    }

    var sub3Container = $('subSubcategoryFilters');
    var activeL3List = selectedL2 ? (selectedL2.children || []).filter(isActive) : [];
    var selectedL3 = activeL3List.find(function (c3) {
      return c3.id === state.activeL3Id;
    });
    if (!selectedL3) {
      state.activeL3Id = 'All';
    }

    if (selectedL2 && activeL3List.length && sub3Container) {
      var l3Html =
        '<button type="button" data-l3-id="All" aria-pressed="' +
        (state.activeL3Id === 'All' ? 'true' : 'false') +
        '">' +
        esc(trFn('allPrefix')) +
        ' ' +
        esc(selectedL2.name) +
        '</button>';
      l3Html += activeL3List
        .map(function (sub3) {
          var pressed = state.activeL3Id === sub3.id ? 'true' : 'false';
          return (
            '<button type="button" data-l3-id="' +
            esc(sub3.id) +
            '" aria-pressed="' +
            pressed +
            '">' +
            esc(sub3.name) +
            '</button>'
          );
        })
        .join('');
      sub3Container.innerHTML = l3Html;
      sub3Container.hidden = false;
    } else if (sub3Container) {
      sub3Container.innerHTML = '';
      sub3Container.hidden = true;
    }

    var seoNoteEl = $('categorySeoNote');
    if (seoNoteEl) {
      var noteText =
        (selectedL3 && selectedL3.desc) ||
        (selectedL2 && selectedL2.desc) ||
        (selectedL1 && selectedL1.desc) ||
        '';
      if (noteText) {
        seoNoteEl.textContent = noteText;
        seoNoteEl.hidden = false;
      } else {
        seoNoteEl.textContent = '';
        seoNoteEl.hidden = true;
      }
    }

    return { selectedL1: selectedL1, selectedL2: selectedL2, selectedL3: selectedL3 };
  }

  function renderFullProductsGrid(site, state, trFn, labels) {
    renderTreeFilters(site, state, trFn);
    var products = site.products || [];
    var filtered = ProductModel.filterProducts(products, site.categories, {
      l1Id: state.activeL1Id,
      l2Id: state.activeL2Id,
      l3Id: state.activeL3Id,
      query: state.searchQuery
    });

    if ($('catalogCountLine')) {
      $('catalogCountLine').textContent =
        global.NafqI18n && global.NafqI18n.tf
          ? global.NafqI18n.tf(state.lang, 'showingAllProductsTpl', { total: filtered.length })
          : 'Showing all ' + filtered.length + (filtered.length === 1 ? ' product' : ' products');
    }

    var wrap = $('productGridWrap');
    if (!filtered.length) {
      wrap.innerHTML = '<p class="panel" style="margin-top: 24px;">' + esc(trFn('noProductsMsg')) + '</p>';
      return;
    }

    wrap.innerHTML =
      '<div class="grid3">' +
      filtered
        .map(function (prod) {
          var originalIdx = products.indexOf(prod);
          var treeInfo = ProductModel.resolveTree(prod, site.categories);
          return SharedView.renderProductCardHtml(prod, originalIdx, treeInfo, labels);
        })
        .join('') +
      '</div>';
  }

  function renderCategoryCatalog(site, category, state, trFn, labels) {
    if (!category) {
      $('catHeroTitle').textContent = 'Category Not Found';
      $('catHeroDesc').textContent = 'No active categories are available right now.';
      $('subcatCardsGrid').innerHTML = '';
      $('productGridWrap').innerHTML = '';
      return;
    }

    $('catBreadcrumbName').textContent = category.name;
    $('catHeroTitle').textContent = category.name;
    $('catHeroDesc').textContent = category.desc || '';
    $('catQuoteCta').href = './index.html?product=' + encodeURIComponent(category.name) + '#quote';

    var catImgUrl = SiteModel.sanitizeImageUrl(category.image);
    var heroMediaBox = $('catHeroMediaBox');
    if (catImgUrl) {
      SharedView.setImgState($('catHeroImg'), catImgUrl, category.imageAlt || category.name);
      heroMediaBox.hidden = false;
    } else {
      SharedView.setImgState($('catHeroImg'), '', '');
      heroMediaBox.hidden = true;
    }

    var activeL2List = (category.children || []).filter(isActive);
    var products = site.products || [];
    var treeState = renderTreeFilters(site, state, trFn, { fixedCategory: category });

    $('subcatCardsGrid').innerHTML = activeL2List
      .map(function (sub, idx) {
        var count = products.filter(function (p) {
          var info = ProductModel.resolveTree(p, site.categories);
          return info.isVisible && p.categoryId === category.id && p.subcategoryId === sub.id;
        }).length;
        var pressed = state.activeL2Id === sub.id ? 'true' : 'false';
        return (
          '<button type="button" class="subcat-pill-card" data-l2-id="' +
          esc(sub.id) +
          '" aria-pressed="' +
          pressed +
          '">' +
          '<div class="num">' +
          String(idx + 1).padStart(2, '0') +
          ' · ' +
          count +
          ' ' +
          esc(count === 1 ? trFn('productSingular') : trFn('productPlural')) +
          '</div>' +
          '<h3 class="display">' +
          esc(sub.name) +
          '</h3>' +
          '<p>' +
          esc(sub.desc || '') +
          '</p>' +
          '</button>'
        );
      })
      .join('');

    var filtered = ProductModel.filterProducts(products, site.categories, {
      l1Id: category.id,
      l2Id: state.activeL2Id,
      l3Id: state.activeL3Id,
      query: state.searchQuery
    });

    var wrap = $('productGridWrap');
    if (!filtered.length) {
      wrap.innerHTML =
        '<div class="panel" style="margin-top: 28px;">' +
        '<p>' +
        esc(trFn('noCatProductsMsg')) +
        '</p>' +
        '<div class="row" style="margin-top: 16px;">' +
        '<a class="btn" href="./index.html?product=' +
        encodeURIComponent((treeState.selectedL2 && treeState.selectedL2.name) || category.name) +
        '#quote">' +
        esc(trFn('requestQuote')) +
        ' &rarr;</a>' +
        '</div>' +
        '</div>';
      return;
    }

    wrap.innerHTML =
      '<div class="grid3">' +
      filtered
        .map(function (prod) {
          var originalIdx = products.indexOf(prod);
          var treeInfo = ProductModel.resolveTree(prod, site.categories);
          return SharedView.renderProductCardHtml(prod, originalIdx, treeInfo, labels);
        })
        .join('') +
      '</div>';
  }

  global.NafqViews = global.NafqViews || {};
  global.NafqViews.Catalog = {
    renderTreeFilters: renderTreeFilters,
    renderFullProductsGrid: renderFullProductsGrid,
    renderCategoryCatalog: renderCategoryCatalog
  };
})(window);

