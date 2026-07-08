window.JARVIS = window.JARVIS || {};

/* Storage abstraction. localStorage when available (standalone PWA and most
   embeds); in-memory fallback otherwise so the app never crashes on a locked
   sandbox. Keys are namespaced so old JARVIS v1 keys never collide. */
JARVIS.store = (function () {
  const PREFIX = "jarvis3.";
  const mem = {};
  let usable = false;
  try {
    localStorage.setItem(PREFIX + "probe", "1");
    localStorage.removeItem(PREFIX + "probe");
    usable = true;
  } catch (e) {
    usable = false;
  }

  /* mem holds the latest value for any key whose localStorage write failed
     (e.g. quota), so reads always see the most recent write */
  function get(key, fallback) {
    try {
      const raw = (key in mem) ? mem[key] : (usable ? localStorage.getItem(PREFIX + key) : undefined);
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function set(key, value) {
    const raw = JSON.stringify(value);
    if (usable) {
      try {
        localStorage.setItem(PREFIX + key, raw);
        delete mem[key];
      } catch (e) {
        mem[key] = raw;
      }
    } else {
      mem[key] = raw;
    }
  }

  function remove(key) {
    if (usable) { try { localStorage.removeItem(PREFIX + key); } catch (e) {} }
    delete mem[key];
  }

  function clearAll() {
    if (usable) {
      const doomed = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) doomed.push(k);
      }
      doomed.forEach(function (k) { localStorage.removeItem(k); });
    }
    Object.keys(mem).forEach(function (k) { delete mem[k]; });
  }

  return { get: get, set: set, remove: remove, clearAll: clearAll, persistent: usable };
})();
