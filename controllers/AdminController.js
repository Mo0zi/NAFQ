/**
 * CONTROLLER LAYER — AdminController
 * Orchestrates Admin state, validation, Category & Product modal creation, image compression,
 * 3–5 photo rules, click-to-maximize/minimize rows, CSV export & Model <-> View syncing.
 */
(function (global) {
  'use strict';

  var SiteModel = global.NafqModels.Site;
  var ProductModel = global.NafqModels.Product;
  var InquiryModel = global.NafqModels.Inquiry;
  var View = global.NafqViews.Admin;
  var $ = View.$;
  var esc = SiteModel.escapeHtml;

  var TAB_TITLES = {
    general: 'General Settings',
    contact: 'Contact & Social Details',
    categories: 'Categories (3-Level Tree)',
    products: 'Products',
    seo: 'SEO & Metadata',
    inquiries: 'Customer Quote Inquiries'
  };

  var draft = SiteModel.get();
  var inquiries = InquiryModel.getAll();
  var ui = {
    activeTab: 'general',
    expandedCatId: null,
    expandedProdId: null,
    catSearch: '',
    prodSearch: '',
    prodCatFilter: 'All',
    photoTouchedProdIds: {},
    newProdImages: ['', '', '', '', '']
  };

  function getPointArrayRef(groupKey) {
    if (groupKey === 'heroBadges') return draft.hero.badges;
    if (groupKey === 'aboutPoints') return draft.about.points;
    if (groupKey === 'oemPoints') return draft.oem.points;
    if (groupKey === 'seoFooterItems') {
      draft.seo.footerItems = draft.seo.footerItems || [];
      return draft.seo.footerItems;
    }
    return null;
  }

  function renderPointGroup(gKey) {
    var list = getPointArrayRef(gKey);
    if (!list) return;
    if (gKey === 'heroBadges') View.renderPointList('heroBadgesContainer', list, gKey);
    if (gKey === 'aboutPoints') View.renderPointList('aboutPointsContainer', list, gKey);
    if (gKey === 'oemPoints') View.renderPointList('oemPointsContainer', list, gKey);
    if (gKey === 'seoFooterItems') View.renderPointList('seoFooterItemsContainer', list, gKey);
  }

  function switchTab(tabName) {
    ui.activeTab = tabName;
    global.document.querySelectorAll('.nav-tab').forEach(function (btn) {
      var isTarget = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });
    global.document.querySelectorAll('.tab-panel').forEach(function (panel) {
      var isTarget = panel.id === 'panel-' + tabName;
      panel.classList.toggle('active', isTarget);
      panel.hidden = !isTarget;
    });
    $('activeTabHeading').textContent = TAB_TITLES[tabName] || 'Admin Panel';
    if (tabName === 'inquiries') {
      InquiryModel.syncFromServer()
        .then(function (list) {
          inquiries = list;
          View.renderInquiries(draft, inquiries);
        })
        .catch(function () {
          inquiries = InquiryModel.getAll();
          View.renderInquiries(draft, inquiries);
        });
    }
    $('adminSidebar').classList.remove('is-open');
    $('mobileMenuBtn').setAttribute('aria-expanded', 'false');
  }

  function saveAllChanges(customMessage, options) {
    View.collectFormIntoDraft(draft);
    var opts = options || {};
    if (!opts.skipPhotoValidation) {
      var invalidProd = ProductModel.findInvalidActive(
        draft.products,
        ui.photoTouchedProdIds,
        ui.expandedProdId
      );
      if (invalidProd) {
        var count = ProductModel.countPhotos(invalidProd);
        ui.expandedProdId = invalidProd.id;
        switchTab('products');
        View.renderProducts(draft, inquiries, ui);
        View.showStatus(
          'Product "' +
            (invalidProd.name || 'Untitled') +
            '" requires at least ' +
            ProductModel.MIN_PHOTOS +
            ' photos (currently ' +
            count +
            '/' +
            ProductModel.MAX_PHOTOS +
            ', max ' +
            ProductModel.MAX_PHOTOS +
            ').',
          true
        );
        return false;
      }
    }

    try {
      draft = SiteModel.save(draft);
      View.syncSidebarBranding(draft);
      View.updateBadges(draft, inquiries);
      var msgText =
        typeof customMessage === 'string' && customMessage
          ? customMessage
          : 'Changes saved to server — live across all devices.';
      View.showStatus('Saving changes to server...', false);
      SiteModel.saveToServer(draft)
        .then(function (res) {
          if (res && res.localOnly) {
            updatePersistenceBanner({ persistent: false, localOnly: true });
            View.showStatus(
              'Saved in THIS browser only — MySQL is not connected yet. Configure api/db.config.php for cross-device sync.',
              true,
              true
            );
          } else {
            updatePersistenceBanner({ persistent: true, localOnly: false });
            View.showStatus(msgText, Boolean(opts.isWarning));
          }
        })
        .catch(function (err) {
          if (err && err.status === 401) {
            showAuthGate('Session expired. Please sign in again to save changes to the server.');
          } else {
            View.showStatus('Saved locally, but server sync failed: ' + (err && err.message ? err.message : 'Network error'), true);
          }
        });
      return true;
    } catch (err) {
      console.error(err);
      View.showStatus(
        'Could not save changes — browser storage limit reached. Try removing unused uploaded photos or using image paths.',
        true
      );
      return false;
    }
  }

  function exportInquiriesCsv() {
    if (!inquiries.length) {
      View.showStatus('No inquiries available to export.', true);
      return;
    }
    var csv = InquiryModel.toCsv(inquiries);
    var blob = new global.Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = global.URL.createObjectURL(blob);
    var link = global.document.createElement('a');
    link.href = url;
    link.download = 'nafq-inquiries.csv';
    global.document.body.appendChild(link);
    link.click();
    global.document.body.removeChild(link);
    global.URL.revokeObjectURL(url);
  }

  function persistUploadedImage(dataUrl, callback) {
    SiteModel.uploadMediaToServer(dataUrl)
      .then(function (url) {
        callback(url || dataUrl);
      })
      .catch(function () {
        callback(dataUrl);
      });
  }

  function bindSectionPhotoControls(inputId, previewId, pickerId, fileId, clearId, resetId, emptyMsg, savedMsg, getter, setter, defaultFn) {
    $(inputId).addEventListener('input', function (e) {
      View.renderThumbBox($(previewId), e.target.value, emptyMsg);
    });
    $(pickerId).addEventListener('change', function (e) {
      if (!e.target.value) return;
      $(inputId).value = e.target.value;
      setter(e.target.value);
      View.renderThumbBox($(previewId), e.target.value, emptyMsg);
    });
    $(fileId).addEventListener('change', function (e) {
      var inputEl = e.target;
      View.readAndCompressImage(inputEl.files[0], 680, function (dataUrl) {
        persistUploadedImage(dataUrl, function (finalUrl) {
          $(inputId).value = finalUrl;
          setter(finalUrl);
          View.renderThumbBox($(previewId), finalUrl, emptyMsg);
          inputEl.value = '';
          saveAllChanges(savedMsg);
        });
      });
    });
    $(clearId).addEventListener('click', function () {
      $(inputId).value = '';
      setter('');
      $(pickerId).value = '';
      View.renderThumbBox($(previewId), '', emptyMsg);
    });
    $(resetId).addEventListener('click', function () {
      var def = defaultFn();
      $(inputId).value = def;
      setter(def);
      $(pickerId).value = def;
      View.renderThumbBox($(previewId), def, emptyMsg);
    });
  }

  function bindEvents() {
    global.document.querySelector('.sidebar-nav').addEventListener('click', function (e) {
      var tabBtn = e.target.closest('.nav-tab');
      if (tabBtn) switchTab(tabBtn.getAttribute('data-tab'));
    });

    $('mobileMenuBtn').addEventListener('click', function () {
      var open = $('adminSidebar').classList.toggle('is-open');
      $('mobileMenuBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    global.document.querySelectorAll('.save-changes-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        saveAllChanges();
      });
    });

    $('resetDefaultsBtn').addEventListener('click', function () {
      if (
        !global.confirm(
          'Reset all website settings, categories, products, process steps, FAQs, theme colours, and contact details to default?'
        )
      ) {
        return;
      }
      ui.expandedCatId = null;
      ui.expandedProdId = null;
      ui.photoTouchedProdIds = {};
      SiteModel.resetOnServer()
        .then(function (res) {
          draft = res.data;
          View.populateAllForms(draft, inquiries, ui);
          View.showStatus('Website settings have been reset to default.', false);
        })
        .catch(function () {
          draft = SiteModel.reset();
          View.populateAllForms(draft, inquiries, ui);
          View.showStatus('Website settings reset locally.', true);
        });
    });

    $('catAdminSearch').addEventListener('input', function (e) {
      ui.catSearch = e.target.value || '';
      View.renderCategoryTree(draft, inquiries, ui);
    });
    $('prodAdminSearch').addEventListener('input', function (e) {
      ui.prodSearch = e.target.value || '';
      View.renderProducts(draft, inquiries, ui);
    });
    $('prodAdminCatFilter').addEventListener('change', function (e) {
      ui.prodCatFilter = e.target.value || 'All';
      View.renderProducts(draft, inquiries, ui);
    });

    // Brand Logo & Section Photos
    $('gLogoUrl').addEventListener('input', function (e) {
      $('gLogoPreview').src = SiteModel.sanitizeImageUrl(e.target.value) || SiteModel.DEFAULT_LOGO_PATH;
    });
    $('gLogoAssetPicker').addEventListener('change', function (e) {
      if (!e.target.value) return;
      $('gLogoUrl').value = e.target.value;
      $('gLogoPreview').src = e.target.value;
      draft.company.logo = e.target.value;
    });
    $('gLogoFile').addEventListener('change', function (e) {
      var inputEl = e.target;
      View.readAndCompressImage(inputEl.files[0], 480, function (dataUrl) {
        persistUploadedImage(dataUrl, function (finalUrl) {
          $('gLogoUrl').value = finalUrl;
          $('gLogoPreview').src = finalUrl;
          draft.company.logo = finalUrl;
          inputEl.value = '';
          saveAllChanges('Logo uploaded and saved to website.');
        });
      });
    });
    $('resetLogoBtn').addEventListener('click', function () {
      $('gLogoUrl').value = SiteModel.DEFAULT_LOGO_PATH;
      $('gLogoPreview').src = SiteModel.DEFAULT_LOGO_PATH;
      draft.company.logo = SiteModel.DEFAULT_LOGO_PATH;
      $('gLogoAssetPicker').value = SiteModel.DEFAULT_LOGO_PATH;
    });

    bindSectionPhotoControls(
      'gHeroImage', 'gHeroPreviewBox', 'gHeroAssetPicker', 'gHeroPhotoFile', 'clearHeroPhotoBtn', 'resetHeroPhotoBtn',
      'No hero photo', 'Hero photo uploaded and saved to website.',
      function () { return draft.hero.image; },
      function (v) { draft.hero.image = v; },
      function () { return SiteModel.getDefaults().hero.image; }
    );
    bindSectionPhotoControls(
      'gAboutImage', 'gAboutPreviewBox', 'gAboutAssetPicker', 'gAboutPhotoFile', 'clearAboutPhotoBtn', 'resetAboutPhotoBtn',
      'No about photo', 'About photo uploaded and saved to website.',
      function () { return draft.about.image; },
      function (v) { draft.about.image = v; },
      function () { return SiteModel.getDefaults().about.image; }
    );
    bindSectionPhotoControls(
      'gOemImage', 'gOemPreviewBox', 'gOemAssetPicker', 'gOemPhotoFile', 'clearOemPhotoBtn', 'resetOemPhotoBtn',
      'No OEM photo', 'OEM photo uploaded and saved to website.',
      function () { return draft.oem.image; },
      function (v) { draft.oem.image = v; },
      function () { return SiteModel.getDefaults().oem.image; }
    );

    // Delegated input listeners
    global.document.addEventListener('input', function (e) {
      var target = e.target;

      if (target.hasAttribute('data-arr')) {
        var arrKey = target.getAttribute('data-arr');
        var idx = Number(target.getAttribute('data-idx'));
        var field = target.getAttribute('data-field');
        if (draft[arrKey] && draft[arrKey][idx]) {
          draft[arrKey][idx][field] = target.value;
          if (arrKey === 'products' && field === 'name') {
            var card = target.closest('.compact-item');
            var titleEl = card && card.querySelector('.compact-title');
            if (titleEl) titleEl.textContent = target.value || 'Untitled Product';
          }
        }
        return;
      }

      if (target.hasAttribute('data-point-group')) {
        var list = getPointArrayRef(target.getAttribute('data-point-group'));
        var pIdx = Number(target.getAttribute('data-point-idx'));
        if (list && list[pIdx]) list[pIdx].text = target.value;
        return;
      }

      if (target.hasAttribute('data-cap-field')) {
        var cField = target.getAttribute('data-cap-field');
        var cIdx = Number(target.getAttribute('data-cap-idx'));
        if (draft.oem && Array.isArray(draft.oem.capabilities) && draft.oem.capabilities[cIdx]) {
          draft.oem.capabilities[cIdx][cField] = target.value;
        }
        return;
      }

      if (target.hasAttribute('data-social-url')) {
        var sKey = target.getAttribute('data-social-url');
        if (draft.social[sKey]) draft.social[sKey].url = target.value;
        return;
      }

      if (target.hasAttribute('data-prod-img-slot')) {
        var sIdx = Number(target.getAttribute('data-prod-img-slot'));
        if (target.hasAttribute('data-modal-prod')) {
          ui.newProdImages[sIdx] = target.value;
          var mCard = target.closest('.photo-slot-card');
          View.renderThumbBox(mCard && mCard.querySelector('.photo-slot-preview'), target.value, 'No photo');
          return;
        }
        var pIdx2 = Number(target.getAttribute('data-idx'));
        var prodObj = draft.products[pIdx2];
        if (prodObj) {
          prodObj.images = ProductModel.normalizeImages(prodObj);
          prodObj.images[sIdx] = target.value;
          prodObj.image = prodObj.images.find(Boolean) || '';
          ui.photoTouchedProdIds[prodObj.id] = true;
          var slotCard = target.closest('.photo-slot-card');
          View.renderThumbBox(slotCard && slotCard.querySelector('.photo-slot-preview'), target.value, 'No photo');
        }
        return;
      }

      if (target.hasAttribute('data-tree-field')) {
        var lvl = target.getAttribute('data-level');
        var fld = target.getAttribute('data-tree-field');
        var i = Number(target.getAttribute('data-i'));
        var j = Number(target.getAttribute('data-j'));
        var k = Number(target.getAttribute('data-k'));
        if (lvl === '1' && draft.categories[i]) {
          draft.categories[i][fld] = target.value;
          if (fld === 'name') {
            var cItem = target.closest('.compact-item');
            var cTitle = cItem && cItem.querySelector('.compact-title');
            if (cTitle) cTitle.textContent = target.value || 'Untitled Category';
          }
        } else if (lvl === '2' && draft.categories[i] && draft.categories[i].children[j]) {
          draft.categories[i].children[j][fld] = target.value;
        } else if (lvl === '3' && draft.categories[i] && draft.categories[i].children[j] && draft.categories[i].children[j].children[k]) {
          draft.categories[i].children[j].children[k][fld] = target.value;
        }
      }
    });

    // Delegated change listeners
    global.document.addEventListener('change', function (e) {
      var target = e.target;

      if (target.hasAttribute('data-section-toggle')) {
        draft.sections[target.getAttribute('data-section-toggle')] = target.checked;
        View.renderSectionToggles(draft);
        return;
      }

      if (target.hasAttribute('data-point-toggle')) {
        var gKey = target.getAttribute('data-point-toggle');
        var list = getPointArrayRef(gKey);
        var pIdx = Number(target.getAttribute('data-point-idx'));
        if (list && list[pIdx]) {
          list[pIdx].active = target.checked;
          renderPointGroup(gKey);
        }
        return;
      }

      if (target.hasAttribute('data-social-toggle')) {
        var sKey = target.getAttribute('data-social-toggle');
        if (draft.social[sKey]) {
          draft.social[sKey].active = target.checked;
          View.renderSocialControls(draft);
        }
        return;
      }

      if (target.hasAttribute('data-arr-toggle')) {
        var aKey = target.getAttribute('data-arr-toggle');
        var idx = Number(target.getAttribute('data-idx'));
        if (draft[aKey] && draft[aKey][idx]) {
          if (aKey === 'products' && target.checked) {
            var toggleProd = draft.products[idx];
            var pCount = ProductModel.countPhotos(toggleProd);
            if (pCount < ProductModel.MIN_PHOTOS) {
              target.checked = false;
              toggleProd.active = false;
              ui.expandedProdId = toggleProd.id;
              ui.photoTouchedProdIds[toggleProd.id] = true;
              View.renderProducts(draft, inquiries, ui);
              View.showStatus(
                'Cannot activate "' +
                  (toggleProd.name || 'this product') +
                  '": upload at least ' +
                  ProductModel.MIN_PHOTOS +
                  ' photos (currently ' +
                  pCount +
                  '/' +
                  ProductModel.MAX_PHOTOS +
                  ', max ' +
                  ProductModel.MAX_PHOTOS +
                  ').',
                true
              );
              return;
            }
          }
          draft[aKey][idx].active = target.checked;
          if (aKey === 'processSteps') View.renderProcessSteps(draft);
          if (aKey === 'why') View.renderWhyItems(draft);
          if (aKey === 'faqs') View.renderFaqs(draft);
          if (aKey === 'products') View.renderProducts(draft, inquiries, ui);
        }
        return;
      }

      if (target.hasAttribute('data-tree-toggle')) {
        var lvl = target.getAttribute('data-tree-toggle');
        var i = Number(target.getAttribute('data-i'));
        var j = Number(target.getAttribute('data-j'));
        var k = Number(target.getAttribute('data-k'));
        if (lvl === '1' && draft.categories[i]) draft.categories[i].active = target.checked;
        else if (lvl === '2' && draft.categories[i] && draft.categories[i].children[j]) {
          draft.categories[i].children[j].active = target.checked;
        } else if (lvl === '3' && draft.categories[i] && draft.categories[i].children[j] && draft.categories[i].children[j].children[k]) {
          draft.categories[i].children[j].children[k].active = target.checked;
        }
        View.renderCategoryTree(draft, inquiries, ui);
        View.renderProducts(draft, inquiries, ui);
        return;
      }

      if (target.hasAttribute('data-prod-cat')) {
        var level = target.getAttribute('data-prod-cat');
        var prod = draft.products[Number(target.getAttribute('data-idx'))];
        if (!prod) return;
        if (level === '1') {
          prod.categoryId = target.value;
          prod.subcategoryId = '';
          prod.subSubcategoryId = '';
        } else if (level === '2') {
          prod.subcategoryId = target.value;
          prod.subSubcategoryId = '';
        } else if (level === '3') {
          prod.subSubcategoryId = target.value;
        }
        View.renderProducts(draft, inquiries, ui);
        return;
      }

      if (target.hasAttribute('data-cat-upload') && target.files[0]) {
        var cIdx = Number(target.getAttribute('data-cat-upload'));
        var catFileInput = target;
        View.readAndCompressImage(catFileInput.files[0], 680, function (dataUrl) {
          persistUploadedImage(dataUrl, function (finalUrl) {
            if (draft.categories[cIdx]) {
              draft.categories[cIdx].image = finalUrl;
              catFileInput.value = '';
              View.renderCategoryTree(draft, inquiries, ui);
              saveAllChanges('Category photo uploaded and saved to website.', { skipPhotoValidation: true });
            }
          });
        });
        return;
      }

      if (target.hasAttribute('data-cat-asset')) {
        var caIdx = Number(target.getAttribute('data-cat-asset'));
        if (draft.categories[caIdx] && target.value) {
          draft.categories[caIdx].image = target.value;
          View.renderCategoryTree(draft, inquiries, ui);
        }
        return;
      }

      if (target.getAttribute('data-tree-field') === 'name') {
        var subCard = target.closest('.sub-l3-card, .sub-l2-card');
        if (subCard) {
          var subTitle = subCard.querySelector('.repeater-item-title');
          var pill = subTitle && subTitle.querySelector('.level-pill');
          if (subTitle) subTitle.innerHTML = (pill ? pill.outerHTML : '') + esc(target.value || 'Untitled');
        }
        View.renderProducts(draft, inquiries, ui);
        return;
      }

      if (target.getAttribute('data-tree-field') === 'image') {
        var editorBox = target.closest('.compact-editor');
        View.renderThumbBox(editorBox && editorBox.querySelector('.photo-thumb-preview'), target.value, 'No photo');
        return;
      }

      if (target.hasAttribute('data-prod-upload-slot') && target.files[0]) {
        var usIdx = Number(target.getAttribute('data-prod-upload-slot'));
        var isModalUpload = target.hasAttribute('data-modal-prod');
        var uIdx = Number(target.getAttribute('data-idx'));
        var prodFileInput = target;
        View.readAndCompressImage(prodFileInput.files[0], 680, function (dataUrl) {
          prodFileInput.value = '';
          if (isModalUpload) {
            ui.newProdImages[usIdx] = dataUrl;
            View.refreshModalPhotoSlots(ui.newProdImages);
            View.showModalError('newProdModalError', '');
            return;
          }
          var prodObj = draft.products[uIdx];
          if (prodObj) {
            persistUploadedImage(dataUrl, function (finalUrl) {
              prodObj.images = ProductModel.normalizeImages(prodObj);
              prodObj.images[usIdx] = finalUrl;
              prodObj.image = prodObj.images.find(Boolean) || '';
              ui.photoTouchedProdIds[prodObj.id] = true;
              var cnt = ProductModel.countPhotos(prodObj);
              View.renderProducts(draft, inquiries, ui);
              var msg =
                cnt < ProductModel.MIN_PHOTOS
                  ? 'Photo saved (' + cnt + '/' + ProductModel.MAX_PHOTOS + '). Upload at least ' + (ProductModel.MIN_PHOTOS - cnt) + ' more photo(s) to meet the 3-photo minimum.'
                  : 'Photo saved (' + cnt + '/' + ProductModel.MAX_PHOTOS + ' photos).';
              saveAllChanges(msg, { skipPhotoValidation: true });
            });
          }
        });
        return;
      }

      if (target.hasAttribute('data-prod-multi-upload') && target.files && target.files.length) {
        var isModalMulti = target.hasAttribute('data-modal-prod');
        var mIdx = Number(target.getAttribute('data-idx'));
        var multiInput = target;
        var selectedFiles = Array.prototype.slice.call(multiInput.files);
        var overMax = selectedFiles.length > ProductModel.MAX_PHOTOS;
        var batch = selectedFiles.slice(0, ProductModel.MAX_PHOTOS);
        var prodMulti = isModalMulti ? null : draft.products[mIdx];
        if (!isModalMulti && !prodMulti) return;

        var currentImgs = isModalMulti
          ? ProductModel.normalizeImages({ images: ui.newProdImages })
          : ProductModel.normalizeImages(prodMulti);
        var emptyIndices = [];
        for (var ei = 0; ei < ProductModel.MAX_PHOTOS; ei++) {
          if (!SiteModel.sanitizeImageUrl(currentImgs[ei])) emptyIndices.push(ei);
        }
        var targetIndices =
          batch.length <= emptyIndices.length
            ? emptyIndices.slice(0, batch.length)
            : batch.map(function (_, bi) { return bi; });

        var doneCount = 0;
        batch.forEach(function (file, bi) {
          View.readAndCompressImage(file, 680, function (dataUrl) {
            persistUploadedImage(dataUrl, function (finalUrl) {
              currentImgs[targetIndices[bi]] = finalUrl;
              doneCount += 1;
              if (doneCount !== batch.length) return;
              multiInput.value = '';

              if (isModalMulti) {
              ui.newProdImages = currentImgs;
              View.refreshModalPhotoSlots(ui.newProdImages);
              var mTotal = ProductModel.countValidSlots(ui.newProdImages);
              if (overMax) {
                View.showModalError(
                  'newProdModalError',
                  'Maximum ' + ProductModel.MAX_PHOTOS + ' photos allowed per product — uploaded the first ' + ProductModel.MAX_PHOTOS + ' photos (' + mTotal + '/' + ProductModel.MAX_PHOTOS + ').'
                );
              } else if (mTotal < ProductModel.MIN_PHOTOS) {
                View.showModalError(
                  'newProdModalError',
                  'Uploaded ' + mTotal + '/' + ProductModel.MAX_PHOTOS + ' photos. At least ' + ProductModel.MIN_PHOTOS + ' photos required (upload ' + (ProductModel.MIN_PHOTOS - mTotal) + ' more).'
                );
              } else {
                View.showModalError('newProdModalError', '');
              }
              return;
            }

            prodMulti.images = currentImgs;
            prodMulti.image = currentImgs.find(Boolean) || '';
            ui.photoTouchedProdIds[prodMulti.id] = true;
            var totalNow = ProductModel.countPhotos(prodMulti);
            View.renderProducts(draft, inquiries, ui);
            if (overMax) {
              saveAllChanges(
                'Maximum ' + ProductModel.MAX_PHOTOS + ' photos allowed per product — uploaded the first ' + ProductModel.MAX_PHOTOS + ' photos (' + totalNow + '/' + ProductModel.MAX_PHOTOS + ').',
                { skipPhotoValidation: true, isWarning: true }
              );
            } else if (totalNow < ProductModel.MIN_PHOTOS) {
              saveAllChanges(
                'Uploaded ' + totalNow + '/' + ProductModel.MAX_PHOTOS + ' photos. At least ' + ProductModel.MIN_PHOTOS + ' photos required (upload ' + (ProductModel.MIN_PHOTOS - totalNow) + ' more).',
                { skipPhotoValidation: true, isWarning: true }
              );
            } else {
              saveAllChanges('Uploaded ' + totalNow + '/' + ProductModel.MAX_PHOTOS + ' photos and saved to website.', { skipPhotoValidation: true });
            }
            });
          });
        });
        return;
      }

      if (target.hasAttribute('data-prod-asset-slot')) {
        var asIdx = Number(target.getAttribute('data-prod-asset-slot'));
        if (target.hasAttribute('data-modal-prod')) {
          if (target.value) {
            ui.newProdImages[asIdx] = target.value;
            View.refreshModalPhotoSlots(ui.newProdImages);
          }
          return;
        }
        var prodObj2 = draft.products[Number(target.getAttribute('data-idx'))];
        if (prodObj2 && target.value) {
          prodObj2.images = ProductModel.normalizeImages(prodObj2);
          prodObj2.images[asIdx] = target.value;
          prodObj2.image = prodObj2.images.find(Boolean) || '';
          ui.photoTouchedProdIds[prodObj2.id] = true;
          View.renderProducts(draft, inquiries, ui);
        }
      }
    });

    // Category Tree click actions (Maximize / Minimize, photo clear, L2/L3 add/delete)
    $('categoriesContainer').addEventListener('click', function (e) {
      var toggleEdit = e.target.closest('[data-toggle-cat-edit]');
      if (toggleEdit) {
        var id = toggleEdit.getAttribute('data-toggle-cat-edit');
        ui.expandedCatId = ui.expandedCatId === id ? null : id;
        View.renderCategoryTree(draft, inquiries, ui);
        return;
      }

      var rowBar = e.target.closest('[data-cat-row-toggle]');
      if (rowBar && !e.target.closest('.compact-actions, button, input, label, select, a')) {
        var rowId = rowBar.getAttribute('data-cat-row-toggle');
        ui.expandedCatId = ui.expandedCatId === rowId ? null : rowId;
        View.renderCategoryTree(draft, inquiries, ui);
        return;
      }

      var clearCatImg = e.target.closest('[data-cat-clear-img]');
      if (clearCatImg) {
        var ci = Number(clearCatImg.getAttribute('data-cat-clear-img'));
        if (draft.categories[ci]) {
          draft.categories[ci].image = '';
          View.renderCategoryTree(draft, inquiries, ui);
        }
        return;
      }

      var addL2 = e.target.closest('[data-add-l2]');
      if (addL2) {
        var i = Number(addL2.getAttribute('data-i'));
        if (draft.categories[i]) {
          draft.categories[i].children = draft.categories[i].children || [];
          draft.categories[i].children.push({
            id: 'sub-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
            name: 'New Subcategory',
            desc: 'SEO description for this subcategory.',
            active: true,
            children: []
          });
          View.renderCategoryTree(draft, inquiries, ui);
          View.renderProducts(draft, inquiries, ui);
        }
        return;
      }

      var addL3 = e.target.closest('[data-add-l3]');
      if (addL3) {
        var i3 = Number(addL3.getAttribute('data-i'));
        var j3 = Number(addL3.getAttribute('data-j'));
        if (draft.categories[i3] && draft.categories[i3].children[j3]) {
          draft.categories[i3].children[j3].children = draft.categories[i3].children[j3].children || [];
          draft.categories[i3].children[j3].children.push({
            id: 'sub3-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
            name: 'New Level-3 Subcategory',
            desc: 'SEO description for this level-3 item.',
            active: true
          });
          View.renderCategoryTree(draft, inquiries, ui);
          View.renderProducts(draft, inquiries, ui);
        }
        return;
      }

      var delTree = e.target.closest('[data-tree-delete]');
      if (delTree) {
        var lvl = delTree.getAttribute('data-tree-delete');
        var di = Number(delTree.getAttribute('data-i'));
        var dj = Number(delTree.getAttribute('data-j'));
        var dk = Number(delTree.getAttribute('data-k'));
        if (lvl === '1') {
          if (draft.categories[di] && ui.expandedCatId === draft.categories[di].id) ui.expandedCatId = null;
          draft.categories.splice(di, 1);
        } else if (lvl === '2' && draft.categories[di]) {
          draft.categories[di].children.splice(dj, 1);
        } else if (lvl === '3' && draft.categories[di] && draft.categories[di].children[dj]) {
          draft.categories[di].children[dj].children.splice(dk, 1);
        }
        View.renderCategoryTree(draft, inquiries, ui);
        View.renderProducts(draft, inquiries, ui);
      }
    });

    // Add Category Popup Modal
    $('addCategoryBtn').addEventListener('click', function () {
      $('newCatName').value = '';
      $('newCatSubName').value = '';
      $('newCatDesc').value = 'Wholesale & OEM leather goods manufactured in Sialkot, Pakistan.';
      $('newCatImage').value = '';
      $('newCatImageAlt').value = '';
      $('newCatAssetPicker').innerHTML = View.buildAssetPickerOptions('');
      $('newCatPhotoFile').value = '';
      View.renderThumbBox($('newCatPreviewBox'), '', 'No photo');
      $('newCatActive').checked = true;
      $('newCatActiveLabel').textContent = 'Active';
      View.showModalError('newCatModalError', '');
      View.openModal('addCategoryModal');
      $('newCatName').focus();
    });

    $('newCatImage').addEventListener('input', function (e) {
      View.renderThumbBox($('newCatPreviewBox'), e.target.value, 'No photo');
    });
    $('newCatAssetPicker').addEventListener('change', function (e) {
      if (!e.target.value) return;
      $('newCatImage').value = e.target.value;
      View.renderThumbBox($('newCatPreviewBox'), e.target.value, 'No photo');
    });
    $('newCatPhotoFile').addEventListener('change', function (e) {
      var fileInput = e.target;
      View.readAndCompressImage(fileInput.files[0], 680, function (dataUrl) {
        $('newCatImage').value = dataUrl;
        View.renderThumbBox($('newCatPreviewBox'), dataUrl, 'No photo');
        fileInput.value = '';
      });
    });
    $('clearNewCatPhotoBtn').addEventListener('click', function () {
      $('newCatImage').value = '';
      $('newCatAssetPicker').value = '';
      View.renderThumbBox($('newCatPreviewBox'), '', 'No photo');
    });
    $('newCatActive').addEventListener('change', function (e) {
      $('newCatActiveLabel').textContent = e.target.checked ? 'Active' : 'Inactive';
    });

    $('confirmAddCatBtn').addEventListener('click', function () {
      var catName = $('newCatName').value.trim();
      if (!catName) {
        View.showModalError('newCatModalError', 'Please enter a category name.');
        $('newCatName').focus();
        return;
      }
      var subName = $('newCatSubName').value.trim();
      var newId = 'cat-' + Date.now();
      var children = [];
      if (subName) {
        children.push({
          id: 'sub-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          name: subName,
          desc: 'Wholesale ' + subName.toLowerCase() + ' manufactured in Sialkot, Pakistan.',
          active: true,
          children: []
        });
      }
      draft.categories.push({
        id: newId,
        name: catName,
        desc: $('newCatDesc').value.trim() || 'Wholesale & OEM leather goods manufactured in Sialkot, Pakistan.',
        image: $('newCatImage').value.trim(),
        imageAlt: $('newCatImageAlt').value.trim() || catName + ' manufactured by NAFQ Industries',
        active: $('newCatActive').checked,
        children: children
      });
      ui.catSearch = '';
      if ($('catAdminSearch')) $('catAdminSearch').value = '';
      ui.expandedCatId = newId;
      View.closeModal('addCategoryModal');
      View.renderCategoryTree(draft, inquiries, ui);
      View.renderProducts(draft, inquiries, ui);
      saveAllChanges('Category "' + catName + '" created and saved to website.', { skipPhotoValidation: true });
    });

    // Add Product Popup Modal
    $('addProductBtn').addEventListener('click', function () {
      var selectedCatId =
        ui.prodCatFilter !== 'All'
          ? ui.prodCatFilter
          : draft.categories[0]
          ? draft.categories[0].id
          : '';
      var matchedCat = draft.categories.find(function (c) { return c.id === selectedCatId; });
      var firstSub = matchedCat && matchedCat.children ? matchedCat.children[0] : null;
      View.populateNewProdCatSelects(
        draft.categories || [],
        matchedCat ? matchedCat.id : '',
        firstSub ? firstSub.id : '',
        ''
      );
      $('newProdName').value = '';
      $('newProdMoq').value = 'MOQ on request';
      $('newProdDesc').value = 'Wholesale B2B manufacturing with custom designs and private label branding.';
      $('newProdMaterial').value = 'Genuine leather options';
      $('newProdSizes').value = 'Custom sizing available';
      $('newProdColors').value = 'Custom shades on request';
      $('newProdBranding').value = 'Embossed logo, woven labels & packaging';
      $('newProdLeadTime').value = 'Confirmed upon brief & quantity';
      $('newProdImageAlt').value = '';
      $('newProdActive').checked = true;
      $('newProdActiveLabel').textContent = 'Active';
      ui.newProdImages = ['', '', '', '', ''];
      View.showModalError('newProdModalError', '');
      View.refreshModalPhotoSlots(ui.newProdImages);
      View.openModal('addProductModal');
      $('newProdName').focus();
    });

    $('newProdCat1').addEventListener('change', function (e) {
      View.populateNewProdCatSelects(draft.categories || [], e.target.value, '', '');
    });
    $('newProdCat2').addEventListener('change', function (e) {
      View.populateNewProdCatSelects(draft.categories || [], $('newProdCat1').value, e.target.value, '');
    });
    $('newProdActive').addEventListener('change', function (e) {
      $('newProdActiveLabel').textContent = e.target.checked ? 'Active' : 'Inactive';
    });

    $('addProductModal').addEventListener('click', function (e) {
      var clearModalBtn = e.target.closest('[data-prod-clear-slot][data-modal-prod]');
      if (!clearModalBtn) return;
      ui.newProdImages[Number(clearModalBtn.getAttribute('data-prod-clear-slot'))] = '';
      View.refreshModalPhotoSlots(ui.newProdImages);
    });

    $('confirmAddProdBtn').addEventListener('click', function () {
      var prodName = $('newProdName').value.trim();
      if (!prodName) {
        View.showModalError('newProdModalError', 'Please enter a product name.');
        $('newProdName').focus();
        return;
      }
      var imgs = ProductModel.normalizeImages({ images: ui.newProdImages });
      var validCount = ProductModel.countValidSlots(imgs);
      if (validCount < ProductModel.MIN_PHOTOS) {
        View.showModalError(
          'newProdModalError',
          'Please upload at least ' +
            ProductModel.MIN_PHOTOS +
            ' photos before creating this product (currently ' +
            validCount +
            '/' +
            ProductModel.MAX_PHOTOS +
            ', maximum ' +
            ProductModel.MAX_PHOTOS +
            ').'
        );
        return;
      }
      var newId = 'prod-' + Date.now();
      draft.products.push({
        id: newId,
        name: prodName,
        categoryId: $('newProdCat1').value,
        subcategoryId: $('newProdCat2').value,
        subSubcategoryId: $('newProdCat3').value,
        desc: $('newProdDesc').value.trim() || 'Wholesale B2B manufacturing with custom designs and private label branding.',
        moq: $('newProdMoq').value.trim() || 'MOQ on request',
        material: $('newProdMaterial').value.trim() || 'Genuine leather options',
        sizes: $('newProdSizes').value.trim() || 'Custom sizing available',
        colors: $('newProdColors').value.trim() || 'Custom shades on request',
        branding: $('newProdBranding').value.trim() || 'Embossed logo, woven labels & packaging',
        leadTime: $('newProdLeadTime').value.trim() || 'Confirmed upon brief & quantity',
        image: imgs.find(Boolean) || '',
        images: imgs,
        imageAlt: $('newProdImageAlt').value.trim() || prodName + ' manufactured by NAFQ Industries',
        active: $('newProdActive').checked
      });
      ui.prodSearch = '';
      if ($('prodAdminSearch')) $('prodAdminSearch').value = '';
      ui.expandedProdId = newId;
      ui.photoTouchedProdIds[newId] = true;
      View.closeModal('addProductModal');
      View.renderProducts(draft, inquiries, ui);
      saveAllChanges('Product "' + prodName + '" created and saved to website.');
    });

    // Shared modal close controls
    global.document.addEventListener('click', function (e) {
      var closeTrigger = e.target.closest('[data-close-modal]');
      if (closeTrigger) View.closeModal(closeTrigger.getAttribute('data-close-modal'));
    });
    global.document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        View.closeModal('addCategoryModal');
        View.closeModal('addProductModal');
      }
    });

    // Products list click actions (Maximize / Minimize, Delete, Clear photo)
    $('productsContainer').addEventListener('click', function (e) {
      var toggleEdit = e.target.closest('[data-toggle-prod-edit]');
      var rowBar = e.target.closest('[data-prod-row-toggle]');
      if (
        toggleEdit ||
        (rowBar && !e.target.closest('.compact-actions, button, input, label, select, a'))
      ) {
        var pid = toggleEdit ? toggleEdit.getAttribute('data-toggle-prod-edit') : rowBar.getAttribute('data-prod-row-toggle');
        ui.expandedProdId = ui.expandedProdId === pid ? null : pid;
        View.renderProducts(draft, inquiries, ui);
        return;
      }

      var delBtn = e.target.closest('[data-product-delete]');
      if (delBtn) {
        var dIdx = Number(delBtn.getAttribute('data-product-delete'));
        if (draft.products[dIdx] && ui.expandedProdId === draft.products[dIdx].id) ui.expandedProdId = null;
        draft.products.splice(dIdx, 1);
        View.renderProducts(draft, inquiries, ui);
        return;
      }

      var clearSlotBtn = e.target.closest('[data-prod-clear-slot]');
      if (clearSlotBtn) {
        var csIdx = Number(clearSlotBtn.getAttribute('data-prod-clear-slot'));
        var prodObj = draft.products[Number(clearSlotBtn.getAttribute('data-idx'))];
        if (prodObj) {
          prodObj.images = ProductModel.normalizeImages(prodObj);
          prodObj.images[csIdx] = '';
          prodObj.image = prodObj.images.find(Boolean) || '';
          ui.photoTouchedProdIds[prodObj.id] = true;
          var remCount = ProductModel.countPhotos(prodObj);
          View.renderProducts(draft, inquiries, ui);
          if (prodObj.active !== false && remCount < ProductModel.MIN_PHOTOS) {
            View.showStatus(
              'Photo removed (' + remCount + '/' + ProductModel.MAX_PHOTOS + '). Active products require at least ' + ProductModel.MIN_PHOTOS + ' photos.',
              true
            );
          }
        }
      }
    });

    // Point lists & Repeater actions
    $('addHeroBadgeBtn').addEventListener('click', function () {
      draft.hero.badges.push({ id: 'hb-' + Date.now(), text: 'New Badge', active: true });
      renderPointGroup('heroBadges');
    });
    $('addAboutPointBtn').addEventListener('click', function () {
      draft.about.points.push({ id: 'ap-' + Date.now(), text: 'New capability point', active: true });
      renderPointGroup('aboutPoints');
    });
    $('addOemPointBtn').addEventListener('click', function () {
      draft.oem.points.push({ id: 'op-' + Date.now(), text: 'New OEM feature', active: true });
      renderPointGroup('oemPoints');
    });
    if ($('addOemCapBtn')) {
      $('addOemCapBtn').addEventListener('click', function () {
        draft.oem.capabilities = draft.oem.capabilities || [];
        draft.oem.capabilities.push({ id: 'cap-' + Date.now(), label: 'New Spec', value: 'Specify details', active: true });
        View.renderOemCapabilities(draft);
      });
    }
    if ($('oemCapabilitiesContainer')) {
      $('oemCapabilitiesContainer').addEventListener('click', function (e) {
        var delCap = e.target.closest('[data-cap-delete]');
        if (!delCap) return;
        draft.oem.capabilities.splice(Number(delCap.getAttribute('data-cap-delete')), 1);
        View.renderOemCapabilities(draft);
      });
      $('oemCapabilitiesContainer').addEventListener('change', function (e) {
        var togCap = e.target.closest('[data-cap-toggle]');
        if (!togCap) return;
        var capIdx = Number(togCap.getAttribute('data-cap-toggle'));
        if (draft.oem.capabilities[capIdx]) {
          draft.oem.capabilities[capIdx].active = togCap.checked;
          View.renderOemCapabilities(draft);
        }
      });
    }
    $('addSeoFooterItemBtn').addEventListener('click', function () {
      draft.seo.footerItems = draft.seo.footerItems || [];
      draft.seo.footerItems.push({
        id: 'fseo-' + Date.now(),
        text: 'Wholesale Leather Manufacturing Keyword',
        active: true
      });
      renderPointGroup('seoFooterItems');
    });
    global.document.addEventListener('click', function (e) {
      var delPt = e.target.closest('[data-point-delete]');
      if (delPt) {
        var gKey = delPt.getAttribute('data-point-delete');
        var list = getPointArrayRef(gKey);
        if (list) {
          list.splice(Number(delPt.getAttribute('data-point-idx')), 1);
          renderPointGroup(gKey);
        }
      }
    });

    $('addProcessBtn').addEventListener('click', function () {
      draft.processSteps.push({
        id: 'step-' + Date.now(),
        title: 'New Manufacturing Step',
        desc: 'Describe this production stage.',
        active: true
      });
      View.renderProcessSteps(draft);
    });
    $('processContainer').addEventListener('click', function (e) {
      var delBtn = e.target.closest('[data-process-delete]');
      if (delBtn) {
        draft.processSteps.splice(Number(delBtn.getAttribute('data-process-delete')), 1);
        View.renderProcessSteps(draft);
        return;
      }
      var moveBtn = e.target.closest('[data-process-move]');
      if (moveBtn) {
        var idx = Number(moveBtn.getAttribute('data-index'));
        var next = idx + Number(moveBtn.getAttribute('data-process-move'));
        if (next >= 0 && next < draft.processSteps.length) {
          var tmp = draft.processSteps[idx];
          draft.processSteps[idx] = draft.processSteps[next];
          draft.processSteps[next] = tmp;
          View.renderProcessSteps(draft);
        }
      }
    });

    $('addWhyBtn').addEventListener('click', function () {
      draft.why.push({
        id: 'why-' + Date.now(),
        title: 'New Advantage',
        desc: 'Describe this B2B advantage.',
        active: true
      });
      View.renderWhyItems(draft);
    });
    $('whyContainer').addEventListener('click', function (e) {
      var delBtn = e.target.closest('[data-why-delete]');
      if (!delBtn) return;
      draft.why.splice(Number(delBtn.getAttribute('data-why-delete')), 1);
      View.renderWhyItems(draft);
    });

    $('addFaqBtn').addEventListener('click', function () {
      draft.faqs.push({
        id: 'faq-' + Date.now(),
        q: 'New Question?',
        a: 'Answer for wholesale buyers.',
        active: true
      });
      View.renderFaqs(draft);
    });
    $('faqContainer').addEventListener('click', function (e) {
      var delBtn = e.target.closest('[data-faq-delete]');
      if (!delBtn) return;
      draft.faqs.splice(Number(delBtn.getAttribute('data-faq-delete')), 1);
      View.renderFaqs(draft);
    });

    $('themeColorGrid').addEventListener('input', function (e) {
      var pickerKey = e.target.getAttribute('data-theme-picker');
      var textKey = e.target.getAttribute('data-theme-text');
      if (pickerKey) {
        draft.theme[pickerKey] = e.target.value;
        var tInput = global.document.querySelector('[data-theme-text="' + pickerKey + '"]');
        if (tInput) tInput.value = e.target.value;
      } else if (textKey) {
        var val = e.target.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(val)) {
          draft.theme[textKey] = val;
          var cInput = global.document.querySelector('[data-theme-picker="' + textKey + '"]');
          if (cInput) cInput.value = val;
        }
      }
    });
    $('resetThemeBtn').addEventListener('click', function () {
      draft.theme = SiteModel.getDefaults().theme;
      View.renderThemeControls(draft);
    });

    $('sTitle').addEventListener('input', View.updateSeoCounters);
    $('sDescription').addEventListener('input', View.updateSeoCounters);

    $('inquiriesContainer').addEventListener('click', function (e) {
      var delBtn = e.target.closest('[data-inquiry-delete]');
      if (!delBtn) return;
      InquiryModel.removeFromServer(delBtn.getAttribute('data-inquiry-delete'))
        .then(function (list) {
          inquiries = list;
          View.renderInquiries(draft, inquiries);
          View.showStatus('Inquiry deleted.', false);
        })
        .catch(function (err) {
          if (err && err.status === 401) {
            showAuthGate('Session expired. Please sign in again.');
          } else {
            View.showStatus((err && err.message) || 'Failed to delete inquiry.', true);
          }
        });
    });
    $('exportInquiriesBtn').addEventListener('click', exportInquiriesCsv);
    $('clearInquiriesBtn').addEventListener('click', function () {
      if (!inquiries.length) return;
      if (!global.confirm('Delete all recorded quote inquiries? This cannot be undone.')) return;
      InquiryModel.clearAllOnServer()
        .then(function (list) {
          inquiries = list;
          View.renderInquiries(draft, inquiries);
          View.showStatus('All inquiries cleared.', false);
        })
        .catch(function (err) {
          if (err && err.status === 401) {
            showAuthGate('Session expired. Please sign in again.');
          } else {
            View.showStatus((err && err.message) || 'Failed to clear inquiries.', true);
          }
        });
    });

    global.addEventListener('storage', function (e) {
      if (e.key === InquiryModel.STORAGE_KEY) {
        inquiries = InquiryModel.getAll();
        View.renderInquiries(draft, inquiries);
      }
    });
  }

  function isServerNonPersistent(meta) {
    if (!meta) return false;
    return meta.localOnly === true || meta.persistent === false;
  }

  function updatePersistenceBanner(meta) {
    var isLocalOnly = isServerNonPersistent(meta);
    var wsBanner = $('localOnlyBanner');
    var authNotice = $('authEnvNotice');
    if (wsBanner) wsBanner.hidden = !isLocalOnly;
    if (authNotice) {
      if (isLocalOnly) {
        authNotice.innerHTML =
          '<strong>MySQL Not Connected:</strong> Changes made right now will only save in this browser and will <strong>not</strong> sync across devices. Copy <code>api/db.config.example.php</code> to <code>api/db.config.php</code> with your MySQL credentials.';
        authNotice.hidden = false;
      } else {
        authNotice.hidden = true;
      }
    }
  }

  function showAuthGate(errText, meta) {
    var shell = $('adminShell');
    var overlay = $('adminAuthOverlay');
    var errEl = $('authErrorMsg');
    if (shell) shell.hidden = true;
    if (overlay) overlay.hidden = false;
    updatePersistenceBanner(meta);
    if (errEl) {
      errEl.textContent = errText || '';
      errEl.hidden = !errText;
    }
    if ($('authPassword')) $('authPassword').focus();
  }

  function enterAuthenticatedWorkspace(authInfo) {
    var shell = $('adminShell');
    var overlay = $('adminAuthOverlay');
    if (overlay) overlay.hidden = true;
    if (shell) shell.hidden = false;
    if ($('defaultPassBanner')) {
      $('defaultPassBanner').hidden = !(authInfo && authInfo.mustChangePassword);
    }
    updatePersistenceBanner(authInfo);
    if ($('secNewUsername') && authInfo && authInfo.username) {
      $('secNewUsername').value = authInfo.username;
    }

    Promise.all([
      SiteModel.syncFromServer(),
      InquiryModel.syncFromServer().catch(function () {
        return InquiryModel.getAll();
      })
    ]).then(function (results) {
      var siteRes = results[0];
      inquiries = results[1] || InquiryModel.getAll();
      if (siteRes && siteRes.data) {
        draft = siteRes.data;
      } else {
        draft = SiteModel.get();
      }
      if (siteRes && siteRes.localOnly) {
        updatePersistenceBanner({ persistent: false, localOnly: true });
      }
      if (siteRes && siteRes.ok && !siteRes.updated && !siteRes.localOnly) {
        SiteModel.saveToServer(draft).catch(function () {});
      }
      View.populateAllForms(draft, inquiries, ui);
    });
  }

  function bindAuthEvents() {
    var loginForm = $('adminLoginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var errEl = $('authErrorMsg');
        var username = ($('authUsername').value || '').trim();
        var password = $('authPassword').value || '';
        errEl.hidden = true;
        global
          .fetch('/api/auth/login', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: username, password: password })
          })
          .then(function (res) {
            return res.json().then(function (json) {
              if (!res.ok) throw new Error((json && json.error) || 'Invalid credentials');
              $('authPassword').value = '';
              enterAuthenticatedWorkspace(json);
            });
          })
          .catch(function (err) {
            errEl.textContent = err.message || 'Sign in failed';
            errEl.hidden = false;
          });
      });
    }

    function doLogout() {
      global
        .fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
        .finally(function () {
          showAuthGate('');
        });
    }
    if ($('sidebarLogoutBtn')) $('sidebarLogoutBtn').addEventListener('click', doLogout);
    if ($('topbarLogoutBtn')) $('topbarLogoutBtn').addEventListener('click', doLogout);

    if ($('updatePasswordBtn')) {
      $('updatePasswordBtn').addEventListener('click', function () {
        var msgEl = $('secPasswordMsg');
        var newUsername = ($('secNewUsername').value || '').trim();
        var currentPassword = $('secCurrentPass').value || '';
        var newPassword = $('secNewPass').value || '';
        msgEl.textContent = '';
        global
          .fetch('/api/auth/password', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              newUsername: newUsername,
              currentPassword: currentPassword,
              newPassword: newPassword
            })
          })
          .then(function (res) {
            return res.json().then(function (json) {
              if (!res.ok) throw new Error((json && json.error) || 'Could not update credentials');
              $('secCurrentPass').value = '';
              $('secNewPass').value = '';
              if ($('defaultPassBanner')) $('defaultPassBanner').hidden = true;
              msgEl.textContent = 'Credentials updated cleanly.';
              View.showStatus('Admin login credentials updated.', false);
            });
          })
          .catch(function (err) {
            msgEl.textContent = err.message;
            View.showStatus(err.message, true);
          });
      });
    }
  }

  function bootAdmin() {
    bindEvents();
    bindAuthEvents();
    if (!global.fetch || (global.location && global.location.protocol === 'file:')) {
      enterAuthenticatedWorkspace({ username: 'admin', mustChangePassword: false });
      return;
    }
    global
      .fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (res) {
        return res.json().catch(function () {
          return {};
        }).then(function (json) {
          if (!res.ok) {
            var err = new Error((json && json.error) || 'HTTP ' + res.status);
            err.meta = json;
            throw err;
          }
          return json;
        });
      })
      .then(function (authInfo) {
        if (authInfo && authInfo.authenticated) {
          enterAuthenticatedWorkspace(authInfo);
        } else {
          showAuthGate('', authInfo);
        }
      })
      .catch(function (err) {
        showAuthGate(
          (err && err.message) || 'PHP backend is unreachable. Check your hosting server or run "php -S 127.0.0.1:8000 router.php".',
          (err && err.meta) || { persistent: false }
        );
      });
  }

  bootAdmin();
})(window);

