/* Adapter: app originally ran inside Claude and used claude.use('db') / claude.use('downloads').
   Yahan wahi interface Firebase Firestore (offline-capable) par bana diya gaya hai,
   is liye app ka baqi code bilkul waisa hi chalta hai. */
(function () {
  var cfg = window.FIREBASE_CONFIG || {};
  var dbPromise = null;

  function configured() {
    return cfg.apiKey && cfg.projectId && !/PASTE/.test(cfg.apiKey + cfg.projectId);
  }

  function getDb() {
    if (dbPromise) return dbPromise;
    dbPromise = (async function () {
      if (!configured() || !window.firebase) return null;
      firebase.initializeApp(cfg);
      var fs = firebase.firestore();
      fs.settings({ ignoreUndefinedProperties: true, experimentalAutoDetectLongPolling: true, merge: true });
      try { await fs.enablePersistence({ synchronizeTabs: true }); } catch (e) { console.warn('offline cache off:', e && e.code); }
      try { await firebase.auth().signInAnonymously(); } catch (e) { console.warn('anon sign-in failed:', e && e.code); }
      return fs;
    })();
    return dbPromise;
  }

  var downloads = {
    save: async function (o) {
      var blob = new Blob([o.data], { type: 'text/plain' });
      try {
        var f = new File([blob], o.filename, { type: 'text/plain' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: o.filename }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = o.filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    }
  };

  window.claude = {
    use: async function (name) {
      if (name === 'db') return getDb();
      if (name === 'downloads') return downloads;
      return null;
    }
  };

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0 && location.hostname !== 'localhost') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
