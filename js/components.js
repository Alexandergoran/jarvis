window.JARVIS = window.JARVIS || {};

/* Reusable primitives. Every visual element built here binds to real data —
   ornament with no data source does not ship ("if it doesn't work, it's out"). */
JARVIS.ui = (function () {
  var SVGNS = "http://www.w3.org/2000/svg";

  function reducedMotion() {
    var override = JARVIS.store.get("motionOverride", null);
    if (override === "reduced") return true;
    if (override === "full") return false;
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") node.textContent = attrs[k];
      else if (k === "html") node.innerHTML = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  /* ---- date math ---------------------------------------------------- */

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function parseDay(str) {
    var p = String(str).split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function daysUntil(dateStr) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((parseDay(dateStr) - today) / 86400000);
  }

  var MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  var DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  function fmtShortDate(dateStr) {
    var d = parseDay(dateStr);
    return MONTHS[d.getMonth()] + " " + String(d.getDate()).padStart(2, "0");
  }

  function fmtToday() {
    var d = new Date();
    return DAYS[d.getDay()] + " " + MONTHS[d.getMonth()] + " " + String(d.getDate()).padStart(2, "0") + " " + d.getFullYear();
  }

  function fmtClock() {
    var d = new Date();
    return [d.getHours(), d.getMinutes(), d.getSeconds()]
      .map(function (n) { return String(n).padStart(2, "0"); }).join(":");
  }

  function deadlineColor(days) {
    var t = JARVIS.config.thresholds;
    if (days <= t.red) return "var(--red-alert)";
    if (days <= t.hot) return "var(--amber-hot)";
    if (days <= t.amber) return "var(--amber)";
    return "var(--hud-cyan)";
  }

  /* ---- decode text (scramble -> resolve) ----------------------------- */

  var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#+-=";

  function decodeText(node, text, duration) {
    if (reducedMotion() || !duration) { node.textContent = text; return; }
    var start = null;
    var frame = function (ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var settled = Math.floor(text.length * p);
      var out = text.slice(0, settled);
      for (var i = settled; i < text.length; i++) {
        out += text[i] === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      node.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ---- ring gauge ----------------------------------------------------
     Arc = daysRemaining / windowDays, draining as the deadline nears.
     Tick marks are week boundaries within the window — real units. */

  function polar(cx, cy, r, deg) {
    var rad = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function ringGauge(deadline) {
    var days = daysUntil(deadline.date);
    var windowDays = JARVIS.config.gaugeWindowDays;
    var frac = Math.max(0, Math.min(1, days / windowDays));
    var color = deadlineColor(days);
    var size = 120, c = size / 2, r = 46;
    var circ = 2 * Math.PI * r;

    var svg = svgEl("svg", {
      viewBox: "0 0 " + size + " " + size,
      class: "gauge-svg",
      role: "img",
      "aria-label": deadline.label + ": " + (days < 0 ? Math.abs(days) + " days overdue" : days + " days remaining")
    });

    var weeks = Math.floor(windowDays / 7);
    for (var i = 0; i < weeks; i++) {
      var a = (i * 7 / windowDays) * 360;
      var p1 = polar(c, c, 52, a), p2 = polar(c, c, 56, a);
      svg.appendChild(svgEl("line", {
        x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1],
        stroke: "var(--grid-line)", "stroke-width": 1
      }));
    }

    svg.appendChild(svgEl("circle", {
      cx: c, cy: c, r: r, fill: "none",
      stroke: "var(--hud-cyan-dim)", "stroke-opacity": 0.35, "stroke-width": 2
    }));

    var arc = svgEl("circle", {
      cx: c, cy: c, r: r, fill: "none",
      stroke: color, "stroke-width": 3, "stroke-linecap": "butt",
      "stroke-dasharray": circ,
      "stroke-dashoffset": circ,
      transform: "rotate(-90 " + c + " " + c + ")",
      class: "gauge-arc"
    });
    svg.appendChild(arc);

    var num = svgEl("text", {
      x: c, y: c + 1, "text-anchor": "middle", class: "gauge-days", fill: color
    });
    num.textContent = days < 0 ? "OVER" : String(days);
    svg.appendChild(num);

    var unit = svgEl("text", {
      x: c, y: c + 16, "text-anchor": "middle", class: "gauge-unit"
    });
    unit.textContent = days < 0 ? "DUE" : "DAYS";
    svg.appendChild(unit);

    var wrap = el("div", { class: "gauge" });
    wrap.appendChild(svg);
    wrap.appendChild(el("div", { class: "gauge-label", text: deadline.label }));
    wrap.appendChild(el("div", { class: "gauge-date", text: fmtShortDate(deadline.date) }));

    var target = circ * (1 - frac);
    if (reducedMotion()) {
      arc.setAttribute("stroke-dashoffset", target);
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          arc.style.transition = "stroke-dashoffset 900ms var(--ease-lock)";
          arc.setAttribute("stroke-dashoffset", target);
        });
      });
    }
    return wrap;
  }

  /* ---- arc reactor -----------------------------------------------------
     The morning-brief trigger. Outer segmented arc = streak history (one
     segment per day, lit when that day's top-3 was completed). */

  function segmentPath(c, r, startDeg, endDeg) {
    var p1 = polar(c, c, r, startDeg), p2 = polar(c, c, r, endDeg);
    var large = (endDeg - startDeg) > 180 ? 1 : 0;
    return "M " + p1[0] + " " + p1[1] + " A " + r + " " + r + " 0 " + large + " 1 " + p2[0] + " " + p2[1];
  }

  function arcReactor(streakHistory) {
    var size = 280, c = size / 2;
    var svg = svgEl("svg", { viewBox: "0 0 " + size + " " + size, class: "reactor-svg", "aria-hidden": "true" });

    var defs = svgEl("defs");
    var grad = svgEl("radialGradient", { id: "coreGrad" });
    grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "var(--core-white)" }));
    grad.appendChild(svgEl("stop", { offset: "45%", "stop-color": "var(--hud-cyan)", "stop-opacity": "0.85" }));
    grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "var(--hud-cyan)", "stop-opacity": "0" }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    /* streak segments — outermost ring */
    var segs = JARVIS.config.streakSegments;
    var gap = 4, span = 360 / segs;
    for (var i = 0; i < segs; i++) {
      var lit = streakHistory[i] === true;
      svg.appendChild(svgEl("path", {
        d: segmentPath(c, 128, i * span + gap / 2, (i + 1) * span - gap / 2),
        fill: "none",
        stroke: lit ? "var(--hud-cyan)" : "rgba(63,231,255,0.14)",
        "stroke-width": 3,
        class: "streak-seg"
      }));
    }

    /* rotating dashed navigation ring */
    var ringA = svgEl("g", { class: "reactor-spin-slow" });
    ringA.appendChild(svgEl("circle", {
      cx: c, cy: c, r: 112, fill: "none",
      stroke: "var(--hud-cyan-dim)", "stroke-width": 1.5,
      "stroke-dasharray": "18 9 3 9"
    }));
    svg.appendChild(ringA);

    /* coil spokes — ten, like the film reactor */
    var coils = svgEl("g", { class: "reactor-spin-rev" });
    for (var k = 0; k < 10; k++) {
      var a0 = k * 36 + 5, a1 = k * 36 + 31;
      var o1 = polar(c, c, 100, a0), o2 = polar(c, c, 100, a1);
      var i2 = polar(c, c, 72, a1), i1 = polar(c, c, 72, a0);
      coils.appendChild(svgEl("path", {
        d: "M " + o1[0] + " " + o1[1] +
           " A 100 100 0 0 1 " + o2[0] + " " + o2[1] +
           " L " + i2[0] + " " + i2[1] +
           " A 72 72 0 0 0 " + i1[0] + " " + i1[1] + " Z",
        fill: "rgba(63,231,255,0.08)",
        stroke: "var(--hud-cyan-dim)", "stroke-width": 1
      }));
    }
    svg.appendChild(coils);

    svg.appendChild(svgEl("circle", {
      cx: c, cy: c, r: 64, fill: "none",
      stroke: "var(--hud-cyan)", "stroke-opacity": 0.5, "stroke-width": 1
    }));

    var core = svgEl("g", { class: "reactor-core" });
    core.appendChild(svgEl("circle", { cx: c, cy: c, r: 52, fill: "url(#coreGrad)" }));
    core.appendChild(svgEl("circle", { cx: c, cy: c, r: 34, fill: "var(--core-white)", "fill-opacity": 0.94 }));
    svg.appendChild(core);

    return svg;
  }

  /* ---- timeline reticle node ----------------------------------------- */

  function reticleNode(color) {
    var svg = svgEl("svg", { viewBox: "0 0 16 16", class: "reticle", "aria-hidden": "true" });
    svg.appendChild(svgEl("circle", { cx: 8, cy: 8, r: 4.5, fill: "none", stroke: color, "stroke-width": 1.4 }));
    svg.appendChild(svgEl("circle", { cx: 8, cy: 8, r: 1.4, fill: color }));
    [[8, 0, 8, 3], [8, 13, 8, 16], [0, 8, 3, 8], [13, 8, 16, 8]].forEach(function (l) {
      svg.appendChild(svgEl("line", { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: color, "stroke-width": 1.2 }));
    });
    return svg;
  }

  /* ---- google calendar prefill link (works everywhere, no key) ------- */

  function gcalLink(evt) {
    var d = evt.date.replace(/-/g, "");
    var dates;
    if (evt.time && /^\d{2}:\d{2}$/.test(evt.time)) {
      var startMin = Number(evt.time.slice(0, 2)) * 60 + Number(evt.time.slice(3));
      var end = new Date(parseDay(evt.date).getTime() + (startMin + 60) * 60000);
      var endDay = end.getFullYear() + String(end.getMonth() + 1).padStart(2, "0") + String(end.getDate()).padStart(2, "0");
      var endHM = String(end.getHours()).padStart(2, "0") + String(end.getMinutes()).padStart(2, "0");
      dates = d + "T" + evt.time.replace(":", "") + "00/" + endDay + "T" + endHM + "00";
    } else {
      var next = parseDay(evt.date); next.setDate(next.getDate() + 1);
      var n = next.getFullYear() + String(next.getMonth() + 1).padStart(2, "0") + String(next.getDate()).padStart(2, "0");
      dates = d + "/" + n;
    }
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
      encodeURIComponent(evt.title) + "&dates=" + dates;
  }

  /* ---- sound: short UI bleeps via Web Audio, default OFF ------------- */

  var audioCtx = null;
  function bleep(freq, dur) {
    if (!JARVIS.store.get("soundOn", false)) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = "sine";
      o.frequency.value = freq || 880;
      g.gain.setValueAtTime(0.06, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (dur || 0.08));
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + (dur || 0.08));
    } catch (e) {}
  }

  function speak(text) {
    if (!JARVIS.store.get("soundOn", false)) return;
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 1.02;
      var voices = window.speechSynthesis.getVoices();
      var brit = voices.find(function (v) { return /en-GB/i.test(v.lang); });
      if (brit) u.voice = brit;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  return {
    el: el, svgEl: svgEl, reducedMotion: reducedMotion,
    todayStr: todayStr, daysUntil: daysUntil, parseDay: parseDay,
    fmtShortDate: fmtShortDate, fmtToday: fmtToday, fmtClock: fmtClock,
    deadlineColor: deadlineColor,
    decodeText: decodeText, ringGauge: ringGauge, arcReactor: arcReactor,
    reticleNode: reticleNode, gcalLink: gcalLink,
    bleep: bleep, speak: speak
  };
})();
