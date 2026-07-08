window.JARVIS = window.JARVIS || {};

JARVIS.VERSION = "2.0.0";
JARVIS.BUILD = "MARK III";

JARVIS.config = {
  /* Current Sonnet model string as of build time (2026-07).
     If the proxy rejects it, update this one string. */
  model: "claude-sonnet-5",
  maxTokens: 1600,

  /* Ring gauges show daysRemaining / gaugeWindowDays as the remaining arc. */
  gaugeWindowDays: 120,

  /* Days-remaining color thresholds: > amber = cyan, <= red = red-alert. */
  thresholds: { amber: 30, hot: 14, red: 7 },

  /* Editable in Settings; these seed first run only. */
  defaultDeadlines: [
    { id: "essay", label: "ESSAY", date: "2026-08-01" },
    { id: "sat", label: "SAT", date: "2026-08-22" },
    { id: "rea", label: "HARVARD REA", date: "2026-11-01" }
  ],

  /* Streak arc around the reactor shows the last N days. */
  streakSegments: 14,

  systemPrompt: [
    "You are JARVIS, Alexander's personal AI. British, precise, understated wit.",
    "Address him as 'sir' occasionally, never every sentence. Never sycophantic.",
    "Be concise: short paragraphs, no filler, no emoji, no markdown headers.",
    "You may read Gmail and Google Calendar through connected tools when they",
    "are available. You can draft email but can NEVER send it. You create",
    "calendar events only when Alexander has explicitly approved an exact event.",
    "If a tool is unavailable, say so plainly instead of pretending."
  ].join(" ")
};
