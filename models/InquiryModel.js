/**
 * MODEL LAYER — InquiryModel
 * Manages B2B quote inquiries in localStorage (replaceable with a REST endpoint later) and CSV serialization.
 * Zero DOM dependencies.
 */
(function (global) {
  'use strict';

  var INQUIRIES_STORAGE_KEY = 'nafq_inquiries_v1';

  var InquiryModel = {
    STORAGE_KEY: INQUIRIES_STORAGE_KEY,

    getAll: function () {
      try {
        var raw = global.localStorage.getItem(INQUIRIES_STORAGE_KEY);
        var parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        console.error('InquiryModel.getAll failed:', err);
        return [];
      }
    },

    add: function (inquiry) {
      var list = InquiryModel.getAll();
      var record = Object.assign(
        {
          id: 'inq-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
          createdAt: new Date().toISOString(),
          dateLabel: new Date().toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        },
        inquiry
      );
      list.unshift(record);
      global.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(list));
      return record;
    },

    remove: function (id) {
      var list = InquiryModel.getAll().filter(function (item) {
        return item.id !== id;
      });
      global.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(list));
      return list;
    },

    clearAll: function () {
      global.localStorage.removeItem(INQUIRIES_STORAGE_KEY);
      return [];
    },

    submit: function (inquiry) {
      if (!global.fetch || (global.location && global.location.protocol === 'file:')) {
        return Promise.resolve({ ok: true, localOnly: true, inquiry: InquiryModel.add(inquiry) });
      }
      return global
        .fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inquiry)
        })
        .then(function (res) {
          return res.json().then(function (json) {
            if (!res.ok) {
              throw new Error((json && json.error) || 'Failed to submit inquiry');
            }
            var rec = json.inquiry || InquiryModel.add(inquiry);
            try {
              var local = InquiryModel.getAll().filter(function (x) {
                return x.id !== rec.id;
              });
              local.unshift(rec);
              global.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(local));
            } catch (e) {}
            return { ok: true, inquiry: rec };
          });
        });
    },

    syncFromServer: function () {
      if (!global.fetch || (global.location && global.location.protocol === 'file:')) {
        return Promise.resolve(InquiryModel.getAll());
      }
      return global
        .fetch('/api/inquiries?_=' + Date.now(), { credentials: 'same-origin', cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (json) {
          if (json && json.localOnly) return InquiryModel.getAll();
          var list = Array.isArray(json && json.inquiries) ? json.inquiries : [];
          try {
            global.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(list));
          } catch (e) {}
          return list;
        });
    },

    removeFromServer: function (id) {
      if (!global.fetch || (global.location && global.location.protocol === 'file:')) {
        return Promise.resolve(InquiryModel.remove(id));
      }
      return global
        .fetch('/api/inquiries/delete', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id })
        })
        .then(function (res) {
          if (!res.ok) {
            var err = new Error('Could not delete inquiry (HTTP ' + res.status + ')');
            err.status = res.status;
            throw err;
          }
          return InquiryModel.remove(id);
        });
    },

    clearAllOnServer: function () {
      if (!global.fetch || (global.location && global.location.protocol === 'file:')) {
        return Promise.resolve(InquiryModel.clearAll());
      }
      return global
        .fetch('/api/inquiries/clear', { method: 'POST', credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) {
            var err = new Error('Could not clear inquiries (HTTP ' + res.status + ')');
            err.status = res.status;
            throw err;
          }
          return InquiryModel.clearAll();
        });
    },

    toCsv: function (list) {
      var headers = ['Date', 'Name', 'Company', 'Email', 'Phone', 'Country', 'Product', 'Quantity', 'Message', 'Attachment'];
      var rows = (list || []).map(function (inq) {
        return [
          inq.dateLabel || inq.createdAt || '',
          inq.name || '',
          inq.company || '',
          inq.email || '',
          inq.phone || '',
          inq.country || '',
          inq.product || '',
          inq.quantity || '',
          inq.message || '',
          inq.attachmentName || ''
        ]
          .map(function (val) {
            return '"' + String(val).replace(/"/g, '""') + '"';
          })
          .join(',');
      });
      return [headers.join(',')].concat(rows).join('\n');
    }
  };

  global.NafqModels = global.NafqModels || {};
  global.NafqModels.Inquiry = InquiryModel;
})(window);

