window.JARVIS = window.JARVIS || {};

/* The brain: Claude via the AI-powered-artifact fetch proxy.
   Inside a published Claude artifact, fetch() to api.anthropic.com is
   transparently proxied and billed to the signed-in viewer — no API key
   exists anywhere in this codebase, by design. On GitHub Pages the same
   call fails (no proxy), and the app degrades honestly to cached data.
   All UI goes through askJarvis() so the transport can be swapped later. */
JARVIS.brain = (function () {
  var status = "untested"; /* untested | linked | offline */
  var listeners = [];

  function onStatus(fn) { listeners.push(fn); }
  function setStatus(s) {
    if (status === s) return;
    status = s;
    listeners.forEach(function (fn) { fn(s); });
  }
  function getStatus() { return status; }

  /* The Messages API wants user-first, alternating roles; console history
     slices can violate both, so normalize here. */
  function normalizeMessages(msgs) {
    var out = [];
    msgs.forEach(function (m) {
      if (!m || !m.content) return;
      if (!out.length && m.role !== "user") return; /* drop leading assistant turns */
      if (out.length && out[out.length - 1].role === m.role) {
        out[out.length - 1] = { role: m.role, content: out[out.length - 1].content + "\n" + m.content };
      } else {
        out.push({ role: m.role, content: m.content });
      }
    });
    return out;
  }

  async function askJarvis(opts) {
    var body = {
      model: JARVIS.config.model,
      max_tokens: opts.maxTokens || JARVIS.config.maxTokens,
      system: opts.system || JARVIS.config.systemPrompt,
      messages: normalizeMessages(opts.messages)
    };
    var res;
    try {
      res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
    } catch (e) {
      setStatus("offline");
      throw new Error("BRAIN LINK OFFLINE — live intelligence runs when this app is opened as a published Claude artifact.");
    }
    if (!res.ok) {
      setStatus("offline");
      var detail = "";
      try { detail = (await res.json()).error.message || ""; } catch (e) {}
      throw new Error("BRAIN ERROR " + res.status + (detail ? " — " + detail : ""));
    }
    var data = await res.json();
    setStatus("linked");
    if (data.stop_reason === "refusal") {
      throw new Error("REQUEST DECLINED by the model's safety layer.");
    }
    return (data.content || [])
      .filter(function (b) { return b.type === "text"; })
      .map(function (b) { return b.text; })
      .join("\n");
  }

  /* Pull the first JSON object out of a model reply; the brief asks for
     strict JSON but models sometimes wrap it in prose. */
  function extractJSON(text) {
    var start = text.indexOf("{");
    while (start !== -1) {
      for (var end = text.length; end > start; end--) {
        var slice = text.slice(start, end);
        if (slice.lastIndexOf("}") !== slice.length - 1) continue;
        try { return JSON.parse(slice); } catch (e) {}
      }
      start = text.indexOf("{", start + 1); /* stray brace in preamble prose */
    }
    return null;
  }

  return { askJarvis: askJarvis, extractJSON: extractJSON, getStatus: getStatus, onStatus: onStatus };
})();
