/**
 * MODEL LAYER — ProductModel
 * Product normalization, 3-level tree resolution, 3–5 photo validation, and filtering.
 * Zero DOM dependencies.
 */
(function (global) {
  'use strict';

  var MIN_PRODUCT_PHOTOS = 3;
  var MAX_PRODUCT_PHOTOS = 5;

  function sanitizeUrl(url) {
    var site = global.NafqModels && global.NafqModels.Site;
    return site ? site.sanitizeImageUrl(url) : String(url || '').trim();
  }

  function normalizeImages(prod) {
    var src = Array.isArray(prod && prod.images) ? prod.images : [prod && prod.image ? prod.image : ''];
    var slots = [];
    for (var i = 0; i < MAX_PRODUCT_PHOTOS; i++) {
      slots.push(src[i] || '');
    }
    return slots;
  }

  function normalizeList(products) {
    if (!Array.isArray(products)) return [];
    return products.map(function (p, i) {
      var imgs = normalizeImages(p);
      var primary = imgs.find(Boolean) || '';
      return {
        id: p.id || 'prod-' + i,
        name: p.name || '',
        categoryId: p.categoryId || '',
        subcategoryId: p.subcategoryId || '',
        subSubcategoryId: p.subSubcategoryId || '',
        desc: p.desc || '',
        moq: p.moq || 'MOQ on request',
        material: p.material || '',
        sizes: p.sizes || '',
        colors: p.colors || '',
        branding: p.branding || '',
        leadTime: p.leadTime || '',
        image: primary,
        images: imgs,
        imageAlt: p.imageAlt || '',
        active: p.active !== false
      };
    });
  }

  function getImages(prod) {
    if (!prod) return [];
    return normalizeImages(prod)
      .map(sanitizeUrl)
      .filter(Boolean)
      .slice(0, MAX_PRODUCT_PHOTOS);
  }

  function countValidSlots(slots) {
    return (slots || []).filter(function (u) {
      return Boolean(sanitizeUrl(u));
    }).length;
  }

  function countPhotos(prod) {
    return countValidSlots(normalizeImages(prod));
  }

  function resolveTree(product, categories) {
    var l1 = null;
    var l2 = null;
    var l3 = null;
    var treeActive = true;

    if (product && product.categoryId) {
      l1 =
        (categories || []).find(function (c) {
          return c.id === product.categoryId;
        }) || null;
      if (l1) {
        if (l1.active === false) treeActive = false;
        if (product.subcategoryId) {
          l2 =
            (l1.children || []).find(function (c2) {
              return c2.id === product.subcategoryId;
            }) || null;
          if (l2) {
            if (l2.active === false) treeActive = false;
            if (product.subSubcategoryId) {
              l3 =
                (l2.children || []).find(function (c3) {
                  return c3.id === product.subSubcategoryId;
                }) || null;
              if (l3 && l3.active === false) {
                treeActive = false;
              }
            }
          }
        }
      }
    }

    var pathParts = [];
    if (l1 && l1.name) pathParts.push(l1.name);
    if (l2 && l2.name) pathParts.push(l2.name);
    if (l3 && l3.name) pathParts.push(l3.name);

    return {
      l1: l1,
      l2: l2,
      l3: l3,
      pathLabel: pathParts.length ? pathParts.join(' › ') : 'Uncategorized',
      isVisible: Boolean(product) && product.active !== false && treeActive
    };
  }

  function filterProducts(products, categories, criteria) {
    var opts = criteria || {};
    var l1 = opts.l1Id || 'All';
    var l2 = opts.l2Id || 'All';
    var l3 = opts.l3Id || 'All';
    var q = String(opts.query || '').trim().toLowerCase();

    return (products || []).filter(function (prod) {
      var treeInfo = resolveTree(prod, categories);
      if (!treeInfo.isVisible) return false;
      if (l1 !== 'All' && prod.categoryId !== l1) return false;
      if (l2 !== 'All' && prod.subcategoryId !== l2) return false;
      if (l3 !== 'All' && prod.subSubcategoryId !== l3) return false;
      if (!q) return true;
      var haystack = [
        prod.name,
        prod.desc,
        prod.material,
        prod.sizes,
        prod.colors,
        prod.branding,
        treeInfo.pathLabel
      ]
        .join(' ')
        .toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function findInvalidActive(products, touchedMap, expandedId) {
    var list = products || [];
    for (var i = 0; i < list.length; i++) {
      var prod = list[i];
      if (!prod || prod.active === false) continue;
      var isWatched = Boolean(touchedMap && touchedMap[prod.id]) || expandedId === prod.id;
      if (isWatched && countPhotos(prod) < MIN_PRODUCT_PHOTOS) {
        return prod;
      }
    }
    return null;
  }

  global.NafqModels = global.NafqModels || {};
  global.NafqModels.Product = {
    MIN_PHOTOS: MIN_PRODUCT_PHOTOS,
    MAX_PHOTOS: MAX_PRODUCT_PHOTOS,
    normalizeImages: normalizeImages,
    normalizeList: normalizeList,
    getImages: getImages,
    countValidSlots: countValidSlots,
    countPhotos: countPhotos,
    resolveTree: resolveTree,
    filterProducts: filterProducts,
    findInvalidActive: findInvalidActive
  };
})(window);

