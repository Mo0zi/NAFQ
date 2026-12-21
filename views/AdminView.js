/**
 * VIEW LAYER — AdminView
 * All Admin Panel DOM rendering, form hydration, modal chrome, status toasts, and image compression.
 * Zero localStorage access; pure UI layer called by AdminController.
 */
(function (global) {
  'use strict';

  var SiteModel = global.NafqModels.Site;
  var ProductModel = global.NafqModels.Product;
  var esc = SiteModel.escapeHtml;
  var statusTimer = null;

  var SECTION_LABELS = [
    { key: 'topBar', label: 'Top Announcement Bar' },
    { key: 'languageSwitcher', label: 'Top Language Switcher' },
    { key: 'hero', label: 'Hero Section' },
    { key: 'marquee', label: 'Scrolling Category Strip' },
    { key: 'collections', label: 'Product Collections Grid' },
    { key: 'about', label: 'About Section' },
    { key: 'products', label: 'Wholesale Products Catalogue' },
    { key: 'process', label: 'Manufacturing Process' },
    { key: 'oem', label: 'OEM & Private Label' },
    { key: 'why', label: 'Why Work With Us' },
    { key: 'faq', label: 'FAQ Accordion' },
    { key: 'quote', label: 'Contact & Bulk Quote Form' },
    { key: 'whatsapp', label: 'Floating WhatsApp Button' }
  ];

  var SOCIAL_LABELS = [
    { key: 'facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/...' },
    { key: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/...' },
    { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/company/...' },
    { key: 'x', label: 'X (Twitter) URL', placeholder: 'https://x.com/...' },
    { key: 'pinterest', label: 'Pinterest URL', placeholder: 'https://pin.it/...' },
    { key: 'threads', label: 'Threads URL', placeholder: 'https://www.threads.com/@...' }
  ];

  var THEME_FIELDS = [
    { key: 'dark', label: 'Deep Leather (Background)' },
    { key: 'brown', label: 'Primary Brown (Cards)' },
    { key: 'tan', label: 'Tan / Caramel (Buttons / Accents)' },
    { key: 'gold', label: 'Gold Accent' },
    { key: 'cream', label: 'Cream (About & FAQ Band)' }
  ];

  function $(id) {
    return global.document.getElementById(id);
  }

  function showStatus(message, isError, persist) {
    var banner = $('statusBanner');
    if (!banner) return;
    banner.textContent = message;
    banner.className = 'toast-banner ' + (isError ? 'is-error' : 'is-success');
    banner.hidden = false;
    if (statusTimer) clearTimeout(statusTimer);
    if (!persist) {
      statusTimer = setTimeout(function () {
        banner.hidden = true;
      }, 5000);
    }
  }

  function showModalError(elId, msg) {
    var box = $(elId);
    if (!box) return;
    if (msg) {
      box.textContent = msg;
      box.hidden = false;
    } else {
      box.textContent = '';
      box.hidden = true;
    }
  }

  function openModal(modalId) {
    var modal = $(modalId);
    if (modal) modal.hidden = false;
  }

  function closeModal(modalId) {
    var modal = $(modalId);
    if (modal) modal.hidden = true;
  }

  function renderToggleSwitch(isChecked, attrsHtml) {
    return (
      '<label class="toggle-switch">' +
      '<input type="checkbox" ' +
      attrsHtml +
      (isChecked ? ' checked' : '') +
      '>' +
      '<span class="toggle-track" aria-hidden="true"></span>' +
      '<span class="' +
      (isChecked ? 'toggle-label-active' : 'toggle-label-inactive') +
      '">' +
      (isChecked ? 'Active' : 'Inactive') +
      '</span>' +
      '</label>'
    );
  }

  function renderThumbBox(boxEl, url, emptyText) {
    if (!boxEl) return;
    var safe = SiteModel.sanitizeImageUrl(url);
    boxEl.innerHTML = safe
      ? '<img src="' + esc(safe) + '" alt="Photo preview">'
      : '<span>' + esc(emptyText || 'No photo') + '</span>';
  }

  function buildAssetPickerOptions(currentValue) {
    var html = '<option value="">Choose Saved Photo...</option>';
    (SiteModel.ASSET_LIBRARY || []).forEach(function (asset) {
      html +=
        '<option value="' +
        esc(asset.path) +
        '"' +
        (currentValue === asset.path ? ' selected' : '') +
        '>' +
        esc(asset.label) +
        '</option>';
    });
    return html;
  }

  function readAndCompressImage(file, maxWidth, callback) {
    if (!file) return;
    var reader = new global.FileReader();
    reader.onerror = function () {
      showStatus('Could not read the selected image file. Please try a JPG, PNG, or WebP file.', true);
    };
    reader.onload = function (ev) {
      var dataUrl = ev.target.result;
      if (file.type === 'image/svg+xml') {
        callback(dataUrl);
        return;
      }
      var img = new global.Image();
      img.onload = function () {
        var targetW = Math.min(maxWidth || 680, 680);
        var encodeAt = function (wLimit, quality) {
          var scale = img.width > wLimit ? wLimit / img.width : 1;
          var w = Math.max(1, Math.round(img.width * scale));
          var h = Math.max(1, Math.round(img.height * scale));
          var canvas = global.document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          return canvas.toDataURL('image/jpeg', quality);
        };
        var out = encodeAt(targetW, 0.72);
        if (out.length > 110000) out = encodeAt(520, 0.6);
        callback(out);
      };
      img.onerror = function () {
        if (file.size < 250 * 1024) {
          callback(dataUrl);
        } else {
          showStatus('Unsupported image format. Please convert the image to JPG, PNG, or WebP.', true);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function syncSidebarBranding(draft) {
    var company = draft.company || {};
    var logoUrl = SiteModel.sanitizeImageUrl(company.logo) || SiteModel.DEFAULT_LOGO_PATH;
    var companyName = company.name || 'NAFQ Industries';

    $('sidebarLogo').src = logoUrl;
    $('sidebarLogo').alt = companyName + ' logo';
    $('adminFavicon').href = logoUrl;
    $('sidebarCompanyName').textContent = companyName;
    $('gLogoPreview').src = logoUrl;
  }

  function updateBadges(draft, inquiries) {
    var cats = draft.categories || [];
    var activeCats = cats.filter(function (c) {
      return c.active !== false;
    }).length;
    $('categoryCountBadge').textContent = activeCats + '/' + cats.length;

    var prods = draft.products || [];
    var activeProducts = prods.filter(function (p) {
      return p.active !== false;
    }).length;
    $('productCountBadge').textContent = activeProducts + '/' + prods.length;
    $('inquiryCountBadge').textContent = String((inquiries || []).length);
  }

  function updateSeoCounters() {
    var titleLen = ($('sTitle').value || '').length;
    var descLen = ($('sDescription').value || '').length;
    $('seoTitleCount').textContent = titleLen + ' characters (recommended: 50–65)';
    $('seoDescCount').textContent = descLen + ' characters (recommended: 120–160)';
  }

  function renderSectionToggles(draft) {
    var sec = draft.sections || {};
    $('sectionTogglesGrid').innerHTML = SECTION_LABELS.map(function (item) {
      var checked = sec[item.key] !== false;
      return (
        '<div class="section-toggle-row">' +
        '<span class="section-toggle-name">' +
        esc(item.label) +
        '</span>' +
        renderToggleSwitch(checked, 'data-section-toggle="' + esc(item.key) + '"') +
        '</div>'
      );
    }).join('');
  }

  function renderPointList(containerId, list, groupKey) {
    var container = $(containerId);
    if (!container) return;
    if (!list || !list.length) {
      container.innerHTML = '<div class="empty-box">No items yet.</div>';
      return;
    }
    container.innerHTML = list
      .map(function (item, idx) {
        var isActive = item.active !== false;
        return (
          '<div class="point-row">' +
          '<input type="text" data-point-group="' +
          groupKey +
          '" data-point-idx="' +
          idx +
          '" value="' +
          esc(item.text) +
          '">' +
          renderToggleSwitch(
            isActive,
            'data-point-toggle="' + groupKey + '" data-point-idx="' + idx + '"'
          ) +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-point-delete="' +
          groupKey +
          '" data-point-idx="' +
          idx +
          '">Delete</button>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderSocialControls(draft) {
    var social = draft.social || {};
    $('socialLinksContainer').innerHTML = SOCIAL_LABELS.map(function (item) {
      var entry = social[item.key] || { url: '', active: true };
      var isActive = entry.active !== false;
      return (
        '<div class="point-row">' +
        '<div class="field" style="margin-bottom:0">' +
        '<label>' +
        esc(item.label) +
        '</label>' +
        '<input type="url" data-social-url="' +
        item.key +
        '" placeholder="' +
        esc(item.placeholder) +
        '" value="' +
        esc(entry.url) +
        '">' +
        '</div>' +
        renderToggleSwitch(isActive, 'data-social-toggle="' + item.key + '"') +
        '<span></span>' +
        '</div>'
      );
    }).join('');
  }

  function renderOemCapabilities(draft) {
    var container = $('oemCapabilitiesContainer');
    if (!container) return;
    var list = (draft.oem && draft.oem.capabilities) || [];
    if (!list.length) {
      container.innerHTML = '<div class="empty-box">No capability specification rows yet.</div>';
      return;
    }
    container.innerHTML = list
      .map(function (cap, idx) {
        var isActive = cap.active !== false;
        return (
          '<div class="repeater-item' +
          (isActive ? '' : ' is-inactive') +
          '">' +
          '<div class="repeater-item-head">' +
          '<span class="repeater-item-title">' +
          esc(cap.label || 'Spec Row ' + (idx + 1)) +
          '</span>' +
          '<div class="compact-actions">' +
          renderToggleSwitch(isActive, 'data-cap-toggle="' + idx + '"') +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-cap-delete="' +
          idx +
          '">Delete</button>' +
          '</div>' +
          '</div>' +
          '<div class="form-grid-2">' +
          '<div class="field" style="margin-bottom:0"><label>Label</label><input type="text" data-cap-field="label" data-cap-idx="' +
          idx +
          '" value="' +
          esc(cap.label) +
          '"></div>' +
          '<div class="field" style="margin-bottom:0"><label>Specification Detail</label><input type="text" data-cap-field="value" data-cap-idx="' +
          idx +
          '" value="' +
          esc(cap.value) +
          '"></div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderProcessSteps(draft) {
    var container = $('processContainer');
    var steps = draft.processSteps || [];
    if (!steps.length) {
      container.innerHTML = '<div class="empty-box">No process steps yet.</div>';
      return;
    }
    container.innerHTML = steps
      .map(function (step, idx) {
        var isActive = step.active !== false;
        return (
          '<div class="repeater-item' +
          (isActive ? '' : ' is-inactive') +
          '">' +
          '<div class="repeater-item-head">' +
          '<span class="repeater-item-title">Step ' +
          (idx + 1) +
          ': ' +
          esc(step.title) +
          '</span>' +
          '<div class="compact-actions">' +
          renderToggleSwitch(isActive, 'data-arr-toggle="processSteps" data-idx="' + idx + '"') +
          '<button type="button" class="btn btn-outline btn-sm" data-process-move="-1" data-index="' +
          idx +
          '"' +
          (idx === 0 ? ' disabled' : '') +
          '>Up</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-process-move="1" data-index="' +
          idx +
          '"' +
          (idx === steps.length - 1 ? ' disabled' : '') +
          '>Down</button>' +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-process-delete="' +
          idx +
          '">Delete</button>' +
          '</div>' +
          '</div>' +
          '<div class="form-grid-2">' +
          '<div class="field" style="margin-bottom:0"><label>Title</label><input type="text" data-arr="processSteps" data-idx="' +
          idx +
          '" data-field="title" value="' +
          esc(step.title) +
          '"></div>' +
          '<div class="field" style="margin-bottom:0"><label>Description</label><input type="text" data-arr="processSteps" data-idx="' +
          idx +
          '" data-field="desc" value="' +
          esc(step.desc) +
          '"></div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderWhyItems(draft) {
    var container = $('whyContainer');
    var items = draft.why || [];
    if (!items.length) {
      container.innerHTML = '<div class="empty-box">No cards yet.</div>';
      return;
    }
    container.innerHTML = items
      .map(function (item, idx) {
        var isActive = item.active !== false;
        return (
          '<div class="repeater-item' +
          (isActive ? '' : ' is-inactive') +
          '">' +
          '<div class="repeater-item-head">' +
          '<span class="repeater-item-title">Card ' +
          (idx + 1) +
          '</span>' +
          '<div class="compact-actions">' +
          renderToggleSwitch(isActive, 'data-arr-toggle="why" data-idx="' + idx + '"') +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-why-delete="' +
          idx +
          '">Delete</button>' +
          '</div>' +
          '</div>' +
          '<div class="form-grid-2">' +
          '<div class="field" style="margin-bottom:0"><label>Title</label><input type="text" data-arr="why" data-idx="' +
          idx +
          '" data-field="title" value="' +
          esc(item.title) +
          '"></div>' +
          '<div class="field" style="margin-bottom:0"><label>Description</label><input type="text" data-arr="why" data-idx="' +
          idx +
          '" data-field="desc" value="' +
          esc(item.desc) +
          '"></div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderFaqs(draft) {
    var container = $('faqContainer');
    var faqs = draft.faqs || [];
    if (!faqs.length) {
      container.innerHTML = '<div class="empty-box">No FAQ items yet.</div>';
      return;
    }
    container.innerHTML = faqs
      .map(function (item, idx) {
        var isActive = item.active !== false;
        return (
          '<div class="repeater-item' +
          (isActive ? '' : ' is-inactive') +
          '">' +
          '<div class="repeater-item-head">' +
          '<span class="repeater-item-title">Question ' +
          (idx + 1) +
          '</span>' +
          '<div class="compact-actions">' +
          renderToggleSwitch(isActive, 'data-arr-toggle="faqs" data-idx="' + idx + '"') +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-faq-delete="' +
          idx +
          '">Delete</button>' +
          '</div>' +
          '</div>' +
          '<div class="field"><label>Question</label><input type="text" data-arr="faqs" data-idx="' +
          idx +
          '" data-field="q" value="' +
          esc(item.q) +
          '"></div>' +
          '<div class="field" style="margin-bottom:0"><label>Answer</label><textarea rows="2" data-arr="faqs" data-idx="' +
          idx +
          '" data-field="a">' +
          esc(item.a) +
          '</textarea></div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderThemeControls(draft) {
    var theme = draft.theme || {};
    $('themeColorGrid').innerHTML = THEME_FIELDS.map(function (item) {
      var val = theme[item.key] || '#000000';
      return (
        '<div class="theme-swatch-card">' +
        '<label>' +
        esc(item.label) +
        '</label>' +
        '<div class="color-input-row">' +
        '<input type="color" data-theme-picker="' +
        item.key +
        '" value="' +
        esc(val) +
        '">' +
        '<input type="text" data-theme-text="' +
        item.key +
        '" value="' +
        esc(val) +
        '">' +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  function buildPhotoSlotsHtml(prodImgs, prodName, ctxAttr) {
    var normalized = ProductModel.normalizeImages({ images: prodImgs });
    var filledCount = ProductModel.countValidSlots(normalized);
    var meetsMin = filledCount >= ProductModel.MIN_PHOTOS;
    var slotLabels = [
      'Photo 1 (Front) *',
      'Photo 2 (Detail) *',
      'Photo 3 (Lifestyle) *',
      'Photo 4 (Optional)',
      'Photo 5 (Optional)'
    ];
    var photoBannerHtml =
      '<div class="photo-req-banner ' +
      (meetsMin ? 'is-ok' : 'is-warn') +
      '">' +
      '<span>' +
      filledCount +
      '/' +
      ProductModel.MAX_PHOTOS +
      ' photos — ' +
      (meetsMin
        ? 'Minimum 3 / Maximum 5 requirement met.'
        : 'At least ' +
          ProductModel.MIN_PHOTOS +
          ' photos required (upload ' +
          (ProductModel.MIN_PHOTOS - filledCount) +
          ' more, max ' +
          ProductModel.MAX_PHOTOS +
          ').') +
      '</span>' +
      '<label class="btn btn-secondary btn-sm file-btn">' +
      'Upload Multiple Photos (3–5)' +
      '<input type="file" class="sr-file-input" accept="image/*" multiple data-prod-multi-upload="1" ' +
      ctxAttr +
      '>' +
      '</label>' +
      '</div>';

    var gridHtml =
      '<div class="photo-slots-grid">' +
      slotLabels
        .map(function (slotLabel, sIdx) {
          var slotVal = normalized[sIdx] || '';
          var slotUrl = SiteModel.sanitizeImageUrl(slotVal);
          return (
            '<div class="photo-slot-card" data-slot-card="' +
            sIdx +
            '">' +
            '<div class="photo-slot-label">' +
            esc(slotLabel) +
            '</div>' +
            '<div class="photo-slot-preview">' +
            (slotUrl
              ? '<img src="' + esc(slotUrl) + '" alt="' + esc(prodName || 'Product') + ' ' + esc(slotLabel) + '">'
              : '<span>No photo</span>') +
            '</div>' +
            '<input type="text" placeholder="Path or URL..." data-prod-img-slot="' +
            sIdx +
            '" ' +
            ctxAttr +
            ' value="' +
            esc(slotVal) +
            '">' +
            '<select class="asset-picker" data-prod-asset-slot="' +
            sIdx +
            '" ' +
            ctxAttr +
            ' aria-label="Choose ' +
            esc(slotLabel) +
            '">' +
            buildAssetPickerOptions(slotVal) +
            '</select>' +
            '<div class="inline-actions">' +
            '<label class="btn btn-secondary btn-sm file-btn">Upload<input type="file" class="sr-file-input" accept="image/*" data-prod-upload-slot="' +
            sIdx +
            '" ' +
            ctxAttr +
            '></label>' +
            (slotUrl
              ? '<button type="button" class="btn btn-outline btn-sm" data-prod-clear-slot="' +
                sIdx +
                '" ' +
                ctxAttr +
                '>Remove</button>'
              : '') +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>';

    return photoBannerHtml + gridHtml;
  }

  function refreshModalPhotoSlots(newProdImages) {
    var wrap = $('newProdPhotoSlotsWrap');
    if (!wrap) return;
    wrap.innerHTML = buildPhotoSlotsHtml(
      newProdImages,
      ($('newProdName') && $('newProdName').value) || 'Product',
      'data-modal-prod="1"'
    );
  }

  function buildTreeSelectOptions(cats, l1Id, l2Id, l3Id) {
    var l1Options =
      '<option value="">-- Select Category --</option>' +
      cats
        .map(function (c) {
          return (
            '<option value="' +
            esc(c.id) +
            '"' +
            (c.id === l1Id ? ' selected' : '') +
            '>' +
            esc(c.name) +
            (c.active === false ? ' (Inactive)' : '') +
            '</option>'
          );
        })
        .join('');

    var sel1 = cats.find(function (c) { return c.id === l1Id; });
    var l2List = sel1 ? sel1.children || [] : [];
    var l2Options =
      '<option value="">-- Subcategory (Optional) --</option>' +
      l2List
        .map(function (c2) {
          return (
            '<option value="' +
            esc(c2.id) +
            '"' +
            (c2.id === l2Id ? ' selected' : '') +
            '>' +
            esc(c2.name) +
            (c2.active === false ? ' (Inactive)' : '') +
            '</option>'
          );
        })
        .join('');

    var sel2 = l2List.find(function (c2) { return c2.id === l2Id; });
    var l3List = sel2 ? sel2.children || [] : [];
    var l3Options =
      '<option value="">-- Sub-subcategory (Level 3) --</option>' +
      l3List
        .map(function (c3) {
          return (
            '<option value="' +
            esc(c3.id) +
            '"' +
            (c3.id === l3Id ? ' selected' : '') +
            '>' +
            esc(c3.name) +
            (c3.active === false ? ' (Inactive)' : '') +
            '</option>'
          );
        })
        .join('');

    return { l1Options: l1Options, l2Options: l2Options, l3Options: l3Options };
  }

  function populateNewProdCatSelects(cats, l1Id, l2Id, l3Id) {
    var s1 = $('newProdCat1');
    var s2 = $('newProdCat2');
    var s3 = $('newProdCat3');
    if (!s1 || !s2 || !s3) return;
    var opts = buildTreeSelectOptions(cats || [], l1Id, l2Id, l3Id);
    s1.innerHTML = opts.l1Options;
    s2.innerHTML = opts.l2Options;
    s3.innerHTML = opts.l3Options;
  }

  function renderCategoryTree(draft, inquiries, ui) {
    updateBadges(draft, inquiries);
    var container = $('categoriesContainer');
    var cats = draft.categories || [];
    var query = (ui.catSearch || '').trim().toLowerCase();

    var filtered = cats.filter(function (l1) {
      if (!query) return true;
      var text = [l1.name, l1.desc]
        .concat(
          (l1.children || []).map(function (c2) {
            return c2.name + ' ' + (c2.children || []).map(function (c3) { return c3.name; }).join(' ');
          })
        )
        .join(' ')
        .toLowerCase();
      return text.indexOf(query) !== -1;
    });

    if (!filtered.length) {
      container.innerHTML = '<div class="empty-box">No matching categories found.</div>';
      return;
    }

    container.innerHTML = filtered
      .map(function (l1) {
        var i = cats.indexOf(l1);
        var l1Active = l1.active !== false;
        var isExpanded = ui.expandedCatId === l1.id;
        var imgUrl = SiteModel.sanitizeImageUrl(l1.image);
        var l2List = l1.children || [];
        var subNames = l2List.map(function (c) { return c.name; }).filter(Boolean).join(', ');

        var editorHtml = '';
        if (isExpanded) {
          var l2Html = l2List
            .map(function (l2, j) {
              var l2Active = l2.active !== false;
              var l3List = l2.children || [];
              var l3Html = l3List
                .map(function (l3, k) {
                  var l3Active = l3.active !== false;
                  return (
                    '<div class="sub-l3-card' +
                    (l3Active ? '' : ' is-inactive') +
                    '">' +
                    '<div class="repeater-item-head" style="margin-bottom:8px">' +
                    '<span class="repeater-item-title"><span class="level-pill">Level 3</span>' +
                    esc(l3.name || 'Sub-subcategory') +
                    '</span>' +
                    '<div class="compact-actions">' +
                    renderToggleSwitch(
                      l3Active,
                      'data-tree-toggle="3" data-i="' + i + '" data-j="' + j + '" data-k="' + k + '"'
                    ) +
                    '<button type="button" class="btn btn-danger-outline btn-sm" data-tree-delete="3" data-i="' +
                    i +
                    '" data-j="' +
                    j +
                    '" data-k="' +
                    k +
                    '">Delete</button>' +
                    '</div>' +
                    '</div>' +
                    '<div class="form-grid-2">' +
                    '<div class="field" style="margin-bottom:0"><label>Name</label><input type="text" data-tree-field="name" data-level="3" data-i="' +
                    i +
                    '" data-j="' +
                    j +
                    '" data-k="' +
                    k +
                    '" value="' +
                    esc(l3.name) +
                    '"></div>' +
                    '<div class="field" style="margin-bottom:0"><label>SEO Description</label><input type="text" data-tree-field="desc" data-level="3" data-i="' +
                    i +
                    '" data-j="' +
                    j +
                    '" data-k="' +
                    k +
                    '" value="' +
                    esc(l3.desc) +
                    '"></div>' +
                    '</div>' +
                    '</div>'
                  );
                })
                .join('');

              return (
                '<div class="sub-l2-card' +
                (l2Active ? '' : ' is-inactive') +
                '">' +
                '<div class="repeater-item-head" style="margin-bottom:8px">' +
                '<span class="repeater-item-title"><span class="level-pill">Level 2</span>' +
                esc(l2.name || 'Subcategory') +
                '</span>' +
                '<div class="compact-actions">' +
                renderToggleSwitch(l2Active, 'data-tree-toggle="2" data-i="' + i + '" data-j="' + j + '"') +
                '<button type="button" class="btn btn-secondary btn-sm" data-add-l3="1" data-i="' +
                i +
                '" data-j="' +
                j +
                '">+ Add Level 3</button>' +
                '<button type="button" class="btn btn-danger-outline btn-sm" data-tree-delete="2" data-i="' +
                i +
                '" data-j="' +
                j +
                '">Delete</button>' +
                '</div>' +
                '</div>' +
                '<div class="form-grid-2">' +
                '<div class="field" style="margin-bottom:0"><label>Subcategory Name</label><input type="text" data-tree-field="name" data-level="2" data-i="' +
                i +
                '" data-j="' +
                j +
                '" value="' +
                esc(l2.name) +
                '"></div>' +
                '<div class="field" style="margin-bottom:0"><label>SEO Description</label><input type="text" data-tree-field="desc" data-level="2" data-i="' +
                i +
                '" data-j="' +
                j +
                '" value="' +
                esc(l2.desc) +
                '"></div>' +
                '</div>' +
                (l3Html ? '<div class="sub-l3-list">' + l3Html + '</div>' : '') +
                '</div>'
              );
            })
            .join('');

          editorHtml =
            '<div class="compact-editor">' +
            '<div class="photo-editor-box">' +
            '<div class="photo-thumb-preview">' +
            (imgUrl ? '<img src="' + esc(imgUrl) + '" alt="' + esc(l1.name) + '">' : '<span>No photo</span>') +
            '</div>' +
            '<div class="photo-controls-col">' +
            '<div class="field" style="margin-bottom:0"><label>Image Path or URL</label><input type="text" data-tree-field="image" data-level="1" data-i="' +
            i +
            '" value="' +
            esc(l1.image) +
            '"></div>' +
            '<div class="inline-actions">' +
            '<label class="btn btn-secondary btn-sm file-btn">Upload Photo<input type="file" class="sr-file-input" accept="image/*" data-cat-upload="' +
            i +
            '"></label>' +
            '<select class="asset-picker" data-cat-asset="' +
            i +
            '" aria-label="Choose category photo">' +
            buildAssetPickerOptions(l1.image) +
            '</select>' +
            (imgUrl
              ? '<button type="button" class="btn btn-outline btn-sm" data-cat-clear-img="' +
                i +
                '">Remove</button>'
              : '') +
            '</div>' +
            '</div>' +
            '</div>' +
            '<div class="form-grid-2">' +
            '<div class="field"><label>Category Name</label><input type="text" data-tree-field="name" data-level="1" data-i="' +
            i +
            '" value="' +
            esc(l1.name) +
            '"></div>' +
            '<div class="field"><label>Image Alt Text (SEO)</label><input type="text" data-tree-field="imageAlt" data-level="1" data-i="' +
            i +
            '" value="' +
            esc(l1.imageAlt) +
            '"></div>' +
            '</div>' +
            '<div class="field"><label>SEO Description (shown under category)</label><textarea rows="2" data-tree-field="desc" data-level="1" data-i="' +
            i +
            '">' +
            esc(l1.desc) +
            '</textarea></div>' +
            '<div class="sub-tree-box">' +
            '<div class="card-header-row" style="margin-bottom:8px">' +
            '<span class="repeater-item-title">Subcategories (' +
            l2List.length +
            ')</span>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-add-l2="1" data-i="' +
            i +
            '">+ Add Subcategory (Level 2)</button>' +
            '</div>' +
            (l2Html
              ? '<div class="sub-tree-list">' + l2Html + '</div>'
              : '<div class="empty-box">No subcategories yet. Click "+ Add Subcategory (Level 2)".</div>') +
            '</div>' +
            '</div>';
        }

        return (
          '<div class="compact-item tree-l1' +
          (isExpanded ? ' is-expanded' : '') +
          (l1Active ? '' : ' is-inactive') +
          '">' +
          '<div class="compact-item-bar" data-cat-row-toggle="' +
          esc(l1.id) +
          '" title="' +
          (isExpanded ? 'Click to minimize' : 'Click to maximize') +
          '">' +
          '<div class="compact-item-info">' +
          '<span class="compact-chevron" aria-hidden="true">&#9654;</span>' +
          '<div class="mini-thumb">' +
          (imgUrl ? '<img src="' + esc(imgUrl) + '" alt="">' : 'No img') +
          '</div>' +
          '<div>' +
          '<div class="compact-title">' +
          esc(l1.name || 'Untitled Category') +
          '</div>' +
          '<div class="compact-meta">' +
          l2List.length +
          ' subcategories' +
          (subNames ? ': ' + esc(subNames) : '') +
          '</div>' +
          '</div>' +
          '</div>' +
          '<div class="compact-actions">' +
          renderToggleSwitch(l1Active, 'data-tree-toggle="1" data-i="' + i + '"') +
          '<button type="button" class="btn btn-outline btn-sm" data-toggle-cat-edit="' +
          esc(l1.id) +
          '">' +
          (isExpanded ? 'Minimize' : 'Maximize') +
          '</button>' +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-tree-delete="1" data-i="' +
          i +
          '">Delete</button>' +
          '</div>' +
          '</div>' +
          editorHtml +
          '</div>'
        );
      })
      .join('');
  }

  function populateAdminProductCategoryFilter(draft, ui) {
    var select = $('prodAdminCatFilter');
    if (!select) return;
    var cats = draft.categories || [];
    var html = '<option value="All">All Categories</option>';
    cats.forEach(function (c) {
      html += '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
    });
    select.innerHTML = html;
    select.value = ui.prodCatFilter;
  }

  function renderProducts(draft, inquiries, ui) {
    updateBadges(draft, inquiries);
    populateAdminProductCategoryFilter(draft, ui);

    var container = $('productsContainer');
    var products = draft.products || [];
    var cats = draft.categories || [];
    var q = (ui.prodSearch || '').trim().toLowerCase();

    var filtered = products.filter(function (prod) {
      if (ui.prodCatFilter !== 'All' && prod.categoryId !== ui.prodCatFilter) return false;
      if (!q) return true;
      var treeInfo = ProductModel.resolveTree(prod, cats);
      return (prod.name + ' ' + prod.desc + ' ' + treeInfo.pathLabel).toLowerCase().indexOf(q) !== -1;
    });

    if (!filtered.length) {
      container.innerHTML = '<div class="empty-box">No matching products found.</div>';
      return;
    }

    container.innerHTML = filtered
      .map(function (prod) {
        var idx = products.indexOf(prod);
        var isActive = prod.active !== false;
        var isExpanded = ui.expandedProdId === prod.id;
        var prodImgs = ProductModel.normalizeImages(prod);
        var filledCount = ProductModel.countPhotos(prod);
        var imgUrl = SiteModel.sanitizeImageUrl(prodImgs.find(Boolean) || prod.image);
        var treeInfo = ProductModel.resolveTree(prod, cats);

        var editorHtml = '';
        if (isExpanded) {
          var selectOpts = buildTreeSelectOptions(cats, prod.categoryId, prod.subcategoryId, prod.subSubcategoryId);
          var photoSlotsHtml = buildPhotoSlotsHtml(prodImgs, prod.name, 'data-idx="' + idx + '"');

          editorHtml =
            '<div class="compact-editor">' +
            photoSlotsHtml +
            '<div class="form-grid-3">' +
            '<div class="field"><label>Category (Level 1)</label><select data-prod-cat="1" data-idx="' +
            idx +
            '">' +
            selectOpts.l1Options +
            '</select></div>' +
            '<div class="field"><label>Subcategory (Level 2)</label><select data-prod-cat="2" data-idx="' +
            idx +
            '">' +
            selectOpts.l2Options +
            '</select></div>' +
            '<div class="field"><label>Sub-subcategory (Level 3)</label><select data-prod-cat="3" data-idx="' +
            idx +
            '">' +
            selectOpts.l3Options +
            '</select></div>' +
            '</div>' +
            '<div class="form-grid-2">' +
            '<div class="field"><label>Product Name</label><input type="text" data-arr="products" data-idx="' +
            idx +
            '" data-field="name" value="' +
            esc(prod.name) +
            '"></div>' +
            '<div class="field"><label>MOQ</label><input type="text" data-arr="products" data-idx="' +
            idx +
            '" data-field="moq" value="' +
            esc(prod.moq) +
            '"></div>' +
            '</div>' +
            '<div class="field"><label>SEO Description (shown under product)</label><textarea rows="2" data-arr="products" data-idx="' +
            idx +
            '" data-field="desc">' +
            esc(prod.desc) +
            '</textarea></div>' +
            '<details class="advanced-specs">' +
            '<summary>Additional Specs (Material, Sizes, Colours, Branding, Lead Time, Alt Text)</summary>' +
            '<div class="advanced-specs-body">' +
            '<div class="form-grid-2">' +
            '<div class="field"><label>Leather / Material</label><input type="text" data-arr="products" data-idx="' +
            idx +
            '" data-field="material" value="' +
            esc(prod.material) +
            '"></div>' +
            '<div class="field"><label>Sizes / Grading</label><input type="text" data-arr="products" data-idx="' +
            idx +
            '" data-field="sizes" value="' +
            esc(prod.sizes) +
            '"></div>' +
            '<div class="field"><label>Colours</label><input type="text" data-arr="products" data-idx="' +
            idx +
            '" data-field="colors" value="' +
            esc(prod.colors) +
            '"></div>' +
            '<div class="field"><label>Branding &amp; Packaging</label><input type="text" data-arr="products" data-idx="' +
            idx +
            '" data-field="branding" value="' +
            esc(prod.branding) +
            '"></div>' +
            '<div class="field"><label>Lead Time</label><input type="text" data-arr="products" data-idx="' +
            idx +
            '" data-field="leadTime" value="' +
            esc(prod.leadTime) +
            '"></div>' +
            '<div class="field"><label>Image Alt Text (SEO)</label><input type="text" data-arr="products" data-idx="' +
            idx +
            '" data-field="imageAlt" value="' +
            esc(prod.imageAlt) +
            '"></div>' +
            '</div>' +
            '</div>' +
            '</details>' +
            '</div>';
        }

        return (
          '<div class="compact-item product-admin-card' +
          (isExpanded ? ' is-expanded' : '') +
          (isActive ? '' : ' is-inactive') +
          '">' +
          '<div class="compact-item-bar" data-prod-row-toggle="' +
          esc(prod.id) +
          '" title="' +
          (isExpanded ? 'Click to minimize' : 'Click to maximize') +
          '">' +
          '<div class="compact-item-info">' +
          '<span class="compact-chevron" aria-hidden="true">&#9654;</span>' +
          '<div class="mini-thumb">' +
          (imgUrl ? '<img src="' + esc(imgUrl) + '" alt="">' : 'No img') +
          '</div>' +
          '<div>' +
          '<div class="compact-title">' +
          esc(prod.name || 'Untitled Product') +
          '</div>' +
          '<div class="compact-meta">' +
          esc(treeInfo.pathLabel) +
          ' · ' +
          esc(prod.moq || 'MOQ on request') +
          ' · ' +
          filledCount +
          '/' +
          ProductModel.MAX_PHOTOS +
          ' photos' +
          (filledCount < ProductModel.MIN_PHOTOS ? ' (Min 3 required)' : '') +
          '</div>' +
          '</div>' +
          '</div>' +
          '<div class="compact-actions">' +
          renderToggleSwitch(isActive, 'data-arr-toggle="products" data-idx="' + idx + '"') +
          '<button type="button" class="btn btn-outline btn-sm" data-toggle-prod-edit="' +
          esc(prod.id) +
          '">' +
          (isExpanded ? 'Minimize' : 'Maximize') +
          '</button>' +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-product-delete="' +
          idx +
          '">Delete</button>' +
          '</div>' +
          '</div>' +
          editorHtml +
          '</div>'
        );
      })
      .join('');
  }

  function renderInquiries(draft, inquiries) {
    updateBadges(draft, inquiries);
    var container = $('inquiriesContainer');
    if (!inquiries.length) {
      container.innerHTML =
        '<div class="empty-box">No customer quote inquiries yet. Requests from the Bulk Quote form will appear here.</div>';
      return;
    }
    container.innerHTML = inquiries
      .map(function (inq) {
        return (
          '<article class="inquiry-card">' +
          '<div class="inquiry-head">' +
          '<div>' +
          '<div class="inquiry-sender">' +
          esc(inq.name) +
          (inq.company ? ' — ' + esc(inq.company) : '') +
          '</div>' +
          '<div class="char-counter">' +
          esc(inq.dateLabel || inq.createdAt || '') +
          '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-inquiry-delete="' +
          esc(inq.id) +
          '">Delete</button>' +
          '</div>' +
          '<div class="inquiry-meta">' +
          '<div><strong>Product:</strong> ' +
          esc(inq.product || '-') +
          '</div>' +
          '<div><strong>Quantity:</strong> ' +
          esc(inq.quantity || 'Not specified') +
          '</div>' +
          '<div><strong>Email:</strong> ' +
          esc(inq.email || '-') +
          '</div>' +
          '<div><strong>Phone / WhatsApp:</strong> ' +
          esc(inq.phone || 'Not provided') +
          '</div>' +
          '<div><strong>Country:</strong> ' +
          esc(inq.country || 'Not provided') +
          '</div>' +
          '</div>' +
          (inq.message ? '<div class="inquiry-message">' + esc(inq.message) + '</div>' : '') +
          (inq.attachmentFile
            ? '<div><a class="inquiry-attachment" href="/api/attachments/' +
              encodeURIComponent(inq.attachmentFile) +
              '" download="' +
              esc(inq.attachmentName || inq.attachmentFile) +
              '">Download Attachment: ' +
              esc(inq.attachmentName || inq.attachmentFile) +
              '</a></div>'
            : '') +
          '</article>'
        );
      })
      .join('');
  }

  function populateAllForms(draft, inquiries, ui) {
    var comp = draft.company || {};
    var hero = draft.hero || {};
    var about = draft.about || {};
    var oem = draft.oem || {};
    var c = draft.contact || {};
    var seo = draft.seo || {};

    $('gCompanyName').value = comp.name || '';
    $('gTagline').value = comp.tagline || '';
    $('gDescriptor').value = comp.descriptor || '';
    $('gLocation').value = comp.location || '';
    $('gTopBarText').value = comp.topBarText || '';
    $('gDefaultLang').value = comp.defaultLanguage || 'en';
    $('gLogoUrl').value = comp.logo || '';

    $('gHeroKicker').value = hero.kicker || '';
    $('gHeroLine1').value = hero.line1 || '';
    $('gHeroLine2').value = hero.line2 || '';
    $('gHeroLine3').value = hero.line3 || '';
    $('gHeroPrimaryCta').value = hero.primaryCta || '';
    $('gHeroSecondaryCta').value = hero.secondaryCta || '';
    $('gHeroSubtitle').value = hero.subtitle || '';
    $('gHeroImage').value = hero.image || '';
    $('gHeroImageAlt').value = hero.imageAlt || '';
    renderThumbBox($('gHeroPreviewBox'), hero.image, 'No hero photo');

    $('gAboutKicker').value = about.kicker || '';
    $('gAboutBadge').value = about.badge || '';
    $('gAboutHeading').value = about.heading || '';
    $('gAboutHeadingAccent').value = about.headingAccent || '';
    $('gAboutBody1').value = about.body1 || '';
    $('gAboutBody2').value = about.body2 || '';
    $('gAboutImage').value = about.image || '';
    $('gAboutImageAlt').value = about.imageAlt || '';
    renderThumbBox($('gAboutPreviewBox'), about.image, 'No about photo');

    $('gOemKicker').value = oem.kicker || '';
    $('gOemHeading').value = oem.heading || '';
    $('gOemBody').value = oem.body || '';
    $('gOemImage').value = oem.image || '';
    $('gOemImageAlt').value = oem.imageAlt || '';
    renderThumbBox($('gOemPreviewBox'), oem.image, 'No OEM photo');

    $('gLogoAssetPicker').innerHTML = buildAssetPickerOptions(comp.logo);
    $('gHeroAssetPicker').innerHTML = buildAssetPickerOptions(hero.image);
    $('gAboutAssetPicker').innerHTML = buildAssetPickerOptions(about.image);
    $('gOemAssetPicker').innerHTML = buildAssetPickerOptions(oem.image);

    $('gProcessHeading').value = draft.processHeading || '';
    $('gWhyHeading').value = draft.whyHeading || '';

    $('cPhone').value = c.phone || '';
    $('cWhatsapp').value = c.whatsapp || '';
    $('cEmail').value = c.email || '';
    $('cHours').value = c.hours || '';
    $('cAddress').value = c.address || '';
    if ($('cWebhookUrl')) $('cWebhookUrl').value = c.webhookUrl || '';
    $('cQuoteHeading').value = draft.quoteHeading || '';
    $('cQuoteIntro').value = draft.quoteIntro || '';
    $('cFooterText').value = draft.footerText || '';

    $('pCollectionsHeading').value = draft.collectionsHeading || '';
    $('pCollectionsIntro').value = draft.collectionsIntro || '';
    $('pProductsHeading').value = draft.productsHeading || '';
    $('pProductsIntro').value = draft.productsIntro || '';
    if ($('pHomeProductsLimit')) $('pHomeProductsLimit').value = String(draft.homeProductsLimit || 3);

    $('sTitle').value = seo.title || '';
    $('sDescription').value = seo.description || '';
    $('sKeywords').value = seo.keywords || '';
    $('sFooterHeading').value = seo.footerHeading || '';
    $('sFooterSummary').value = seo.footerSummary || '';

    syncSidebarBranding(draft);
    renderSectionToggles(draft);
    renderPointList('heroBadgesContainer', hero.badges, 'heroBadges');
    renderPointList('aboutPointsContainer', about.points, 'aboutPoints');
    renderPointList('oemPointsContainer', oem.points, 'oemPoints');
    renderOemCapabilities(draft);
    renderPointList('seoFooterItemsContainer', seo.footerItems || [], 'seoFooterItems');
    renderSocialControls(draft);
    renderProcessSteps(draft);
    renderWhyItems(draft);
    renderFaqs(draft);
    renderThemeControls(draft);
    renderCategoryTree(draft, inquiries, ui);
    renderProducts(draft, inquiries, ui);
    renderInquiries(draft, inquiries);
    updateSeoCounters();
  }

  function collectFormIntoDraft(draft) {
    draft.company = {
      name: $('gCompanyName').value.trim() || 'NAFQ Industries',
      tagline: $('gTagline').value.trim(),
      descriptor: $('gDescriptor').value.trim(),
      location: $('gLocation').value.trim(),
      topBarText: $('gTopBarText').value.trim(),
      defaultLanguage: $('gDefaultLang').value || 'en',
      logo: $('gLogoUrl').value.trim() || SiteModel.DEFAULT_LOGO_PATH
    };

    draft.hero.kicker = $('gHeroKicker').value.trim();
    draft.hero.line1 = $('gHeroLine1').value.trim();
    draft.hero.line2 = $('gHeroLine2').value.trim();
    draft.hero.line3 = $('gHeroLine3').value.trim();
    draft.hero.primaryCta = $('gHeroPrimaryCta').value.trim();
    draft.hero.secondaryCta = $('gHeroSecondaryCta').value.trim();
    draft.hero.subtitle = $('gHeroSubtitle').value.trim();
    draft.hero.image = $('gHeroImage').value.trim();
    draft.hero.imageAlt = $('gHeroImageAlt').value.trim();

    draft.about.kicker = $('gAboutKicker').value.trim();
    draft.about.badge = $('gAboutBadge').value.trim();
    draft.about.heading = $('gAboutHeading').value.trim();
    draft.about.headingAccent = $('gAboutHeadingAccent').value.trim();
    draft.about.body1 = $('gAboutBody1').value.trim();
    draft.about.body2 = $('gAboutBody2').value.trim();
    draft.about.image = $('gAboutImage').value.trim();
    draft.about.imageAlt = $('gAboutImageAlt').value.trim();

    draft.oem.kicker = $('gOemKicker').value.trim();
    draft.oem.heading = $('gOemHeading').value.trim();
    draft.oem.body = $('gOemBody').value.trim();
    draft.oem.image = $('gOemImage').value.trim();
    draft.oem.imageAlt = $('gOemImageAlt').value.trim();

    draft.processHeading = $('gProcessHeading').value.trim();
    draft.whyHeading = $('gWhyHeading').value.trim();

    draft.contact = {
      phone: $('cPhone').value.trim(),
      whatsapp: $('cWhatsapp').value.trim(),
      email: $('cEmail').value.trim(),
      hours: $('cHours').value.trim(),
      address: $('cAddress').value.trim(),
      webhookUrl: $('cWebhookUrl') ? $('cWebhookUrl').value.trim() : ''
    };

    draft.quoteHeading = $('cQuoteHeading').value.trim();
    draft.quoteIntro = $('cQuoteIntro').value.trim();
    draft.footerText = $('cFooterText').value.trim();

    draft.collectionsHeading = $('pCollectionsHeading').value.trim();
    draft.collectionsIntro = $('pCollectionsIntro').value.trim();
    draft.productsHeading = $('pProductsHeading').value.trim();
    draft.productsIntro = $('pProductsIntro').value.trim();
    if ($('pHomeProductsLimit')) {
      draft.homeProductsLimit = Number($('pHomeProductsLimit').value) || 3;
    }

    draft.seo = {
      title: $('sTitle').value.trim(),
      description: $('sDescription').value.trim(),
      keywords: $('sKeywords').value.trim(),
      footerHeading: $('sFooterHeading').value.trim(),
      footerSummary: $('sFooterSummary').value.trim(),
      footerItems: (draft.seo && draft.seo.footerItems) || []
    };
  }

  global.NafqViews = global.NafqViews || {};
  global.NafqViews.Admin = {
    $: $,
    showStatus: showStatus,
    showModalError: showModalError,
    openModal: openModal,
    closeModal: closeModal,
    renderThumbBox: renderThumbBox,
    buildAssetPickerOptions: buildAssetPickerOptions,
    readAndCompressImage: readAndCompressImage,
    syncSidebarBranding: syncSidebarBranding,
    updateBadges: updateBadges,
    updateSeoCounters: updateSeoCounters,
    renderSectionToggles: renderSectionToggles,
    renderPointList: renderPointList,
    renderOemCapabilities: renderOemCapabilities,
    renderSocialControls: renderSocialControls,
    renderProcessSteps: renderProcessSteps,
    renderWhyItems: renderWhyItems,
    renderFaqs: renderFaqs,
    renderThemeControls: renderThemeControls,
    refreshModalPhotoSlots: refreshModalPhotoSlots,
    populateNewProdCatSelects: populateNewProdCatSelects,
    renderCategoryTree: renderCategoryTree,
    renderProducts: renderProducts,
    renderInquiries: renderInquiries,
    populateAllForms: populateAllForms,
    collectFormIntoDraft: collectFormIntoDraft
  };
})(window);

