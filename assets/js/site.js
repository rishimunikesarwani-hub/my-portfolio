/* =============================================================
   site.js — shared chrome + every page renderer.
   Pages declare what they are via <body data-page="..."> and
   this file builds the header, breadcrumbs, footer and content.
   ============================================================= */
(function () {
  "use strict";

  var P = window.PORTFOLIO;
  /* Copyright and machine-readable terms — one object, used by the footer,
     the copyright page and the feed generator in tools\. */
  var L = P.person.legal;
  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- tiny helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function param(name) {
    var m = new RegExp("[?&]" + name + "=([^&]*)").exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
  }
  /* "https://x.com/foo" -> "@foo", for display next to the icon */
  function xHandle(url) {
    var m = /x\.com\/([^\/?#]+)/i.exec(url || "");
    return m ? "@" + m[1] : "X";
  }

  /* "https://github.com/foo" -> "foo", for display next to the icon */
  function ghHandle(url) {
    var m = /github\.com\/([^\/?#]+)/i.exec(url || "");
    return m ? m[1] : "GitHub";
  }
  /* Product cases live alongside posts in data.js so they retain their
     publishing metadata, but belong in Work rather than the Blog. */
  function workItems() {
    return P.items.concat((P.posts || []).filter(function (p) {
      return p.draft !== true && p.category === "breakdowns";
    }));
  }
  function briefFor(it) {
    return (P.workBriefs && P.workBriefs[it.id]) || {};
  }
  function itemById(id) {
    var items = workItems();
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }
  function catBySlug(slug) {
    for (var i = 0; i < P.categories.length; i++) if (P.categories[i].slug === slug) return P.categories[i];
    return null;
  }
  function itemsIn(slug) {
    return workItems().filter(function (it) { return it.category === slug; });
  }
  function catName(slug) { var c = catBySlug(slug); return c ? c.name : slug; }

  /* ---------- icons ---------- */
  var ICON = {
    arrow:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5"/></svg>',
    back:   '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 8h-11M7 3.5 2.5 8 7 12.5"/></svg>',
    search: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8.6" cy="8.6" r="5.6"/><path d="m13 13 4 4"/></svg>',
    doc:    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 1.5H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V6z"/><path d="M9 1.5V6h4.5"/></svg>',
    mail:   '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="16" height="12" rx="2"/><path d="m2.6 5.2 7.4 5.6 7.4-5.6"/></svg>',
    phone:  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 14.1v2.2a1.5 1.5 0 0 1-1.6 1.5 14.6 14.6 0 0 1-6.4-2.3 14.4 14.4 0 0 1-4.4-4.4A14.6 14.6 0 0 1 2.8 4.6 1.5 1.5 0 0 1 4.3 3h2.2a1.5 1.5 0 0 1 1.5 1.3c.1.8.3 1.5.5 2.2a1.5 1.5 0 0 1-.3 1.6l-1 1a11.7 11.7 0 0 0 4.4 4.4l1-1a1.5 1.5 0 0 1 1.6-.3c.7.3 1.4.4 2.2.5a1.5 1.5 0 0 1 1.3 1.5z"/></svg>',
    li:     '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M5.4 17H2.5V7.4h2.9V17ZM3.9 6.1a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM17.5 17h-2.9v-4.7c0-1.1 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5V17H8.3V7.4h2.8v1.3h.1a3.1 3.1 0 0 1 2.8-1.5c3 0 3.5 2 3.5 4.5V17Z"/></svg>',
    gh:     '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.49 5.93.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63.5 12 .5z"/></svg>',
    loc:    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16.2 8.5c0 4.4-6.2 9.4-6.2 9.4s-6.2-5-6.2-9.4a6.2 6.2 0 1 1 12.4 0Z"/><circle cx="10" cy="8.4" r="2.2"/></svg>',
    x:      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z"/></svg>',
    link:   '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8.3 11.7a3.3 3.3 0 0 0 5 .4l2-2a3.3 3.3 0 0 0-4.7-4.7l-1.2 1.1"/><path d="M11.7 8.3a3.3 3.3 0 0 0-5-.4l-2 2a3.3 3.3 0 0 0 4.7 4.7l1.1-1.1"/></svg>',
    check:  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 10.5 3.5 3.5 7.5-8"/></svg>',
    /* Not rendered anywhere today — kept in sync with the favicon so it
       does not come back as the old triangle if it is ever used. */
    logo:   '<svg viewBox="0 0 28 28" fill="none" stroke="#2EC5D3" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 23V5h7l4 4v3l-4 4H9m5 0 6 7"/></svg>'
  };

  /* =============================================================
     DIAGRAMS
     Architecture drawings are generated as inline SVG rather than
     shipped as images, so they carry the site's own navy/cyan
     palette instead of fighting it, and stay sharp at any size.

     Shape vocabulary, same as the source drawings:
       dashed box = actor    solid box = process    cylinder = store
     ============================================================= */
  var DG = {
    cyan:   "#2EC5D3",
    blue:   "#5B9BF5",
    violet: "#A78BFA",
    amber:  "#F2994A",
    face:   "#141F36"   /* one solid node fill — tints would stack badly */
  };

  function dgOpen(w, h, alt) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" xmlns="http://www.w3.org/2000/svg">' +
      '<title>' + esc(alt) + '</title>' +
      '<defs>' +
        '<marker id="dgA" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">' +
          '<path d="M0 0 10 5 0 10z" fill="#3A4C6B"/></marker>' +
        '<marker id="dgB" viewBox="0 0 10 10" refX="0.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">' +
          '<path d="M10 0 0 5 10 10z" fill="#3A4C6B"/></marker>' +
      '</defs>';
  }

  function dgNum(cx, cy, n, a) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="11" fill="#0B1120" stroke="' + a + '" stroke-width="1.5"/>' +
           '<text class="dg-num" x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" fill="' + a + '">' + n + '</text>';
  }

  /* label may be a string or an array of lines — the drawings use
     short labels on purpose, long ones do not survive the width */
  function dgText(cx, y, lines, sub) {
    var s = "", lh = 17;
    lines.forEach(function (t, i) {
      s += '<text class="dg-label" x="' + cx + '" y="' + (y + i * lh) + '" text-anchor="middle">' + esc(t) + '</text>';
    });
    if (sub) s += '<text class="dg-sub" x="' + cx + '" y="' + (y + lines.length * lh + 1) + '" text-anchor="middle">' + esc(sub) + '</text>';
    return s;
  }

  function dgBox(x, y, w, h, o) {
    o = o || {};
    var a = o.accent || DG.cyan;
    var lines = [].concat(o.label);
    var block = lines.length * 17 + (o.sub ? 15 : 0);
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + DG.face +
            '" stroke="' + a + '" stroke-width="1.5"' + (o.dashed ? ' stroke-dasharray="6 4"' : '') + '/>' +
            dgText(x + w / 2, y + (h - block) / 2 + 13, lines, o.sub);
    if (o.n) s += dgNum(x + 19, y, o.n, a);
    return s;
  }

  function dgStore(x, y, w, h, o) {
    o = o || {};
    var a = o.accent || DG.violet;
    var ry = 12, cx = x + w / 2, rx = w / 2;
    var lines = [].concat(o.label);
    var block = lines.length * 17 + (o.sub ? 15 : 0);
    /* body: down the left, round the bottom, up the right — the lid
       is a separate ellipse drawn last so it sits on top */
    return '<path d="M' + x + ' ' + (y + ry) + 'V' + (y + h - ry) +
             'a' + rx + ' ' + ry + ' 0 0 0 ' + w + ' 0V' + (y + ry) + '" fill="' + DG.face +
             '" stroke="' + a + '" stroke-width="1.5"/>' +
           '<ellipse cx="' + cx + '" cy="' + (y + ry) + '" rx="' + rx + '" ry="' + ry +
             '" fill="' + DG.face + '" stroke="' + a + '" stroke-width="1.5"/>' +
           dgText(cx, y + ry + (h - 2 * ry - block) / 2 + 14, lines, o.sub);
  }

  function dgArrow(pts, label, o) {
    o = o || {};
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join("L");
    var s = '<path class="dg-line" d="' + d + '"' +
      (o.plain ? '' : ' marker-end="url(#dgA)"') +
      (o.both ? ' marker-start="url(#dgB)"' : '') +
      (o.dashed ? ' stroke-dasharray="5 4"' : '') + '/>';
    if (label) {
      var a = pts[0], b = pts[pts.length - 1];
      var lx = o.lx == null ? (a[0] + b[0]) / 2 : o.lx;
      var ly = o.ly == null ? (a[1] + b[1]) / 2 - 9 : o.ly;
      s += '<text class="dg-edge" x="' + lx + '" y="' + ly + '" text-anchor="middle">' + esc(label) + '</text>';
    }
    return s;
  }

  function dgNote(x, y, w, h, text, a) {
    a = a || DG.cyan;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9" fill="' + DG.face +
             '" fill-opacity=".55" stroke="' + a + '" stroke-width="1.2" stroke-opacity=".45"/>' +
           '<rect x="' + (x + 1) + '" y="' + (y + 10) + '" width="3" height="' + (h - 20) + '" rx="1.5" fill="' + a + '"/>' +
           '<text class="dg-note" x="' + (x + 22) + '" y="' + (y + h / 2 + 4) + '">' + esc(text) + '</text>';
  }

  /* ---------- the drawings themselves ---------- */
  var FIGURE = {

    /* 1 — one task, end to end */
    "mchq-task": function (alt) {
      var y = 72, h = 86, w = 118, step = 194, mid = y + h / 2;
      var x = function (i) { return 16 + i * step; };
      var c = function (i) { return x(i) + w / 2; };
      var nodes = [
        { label: ["You"],                   sub: "founder",      accent: DG.cyan,   dashed: true },
        { label: ["Chat bot"],              sub: "Telegram",     accent: DG.blue },
        { label: ["Coordination", "core"],  sub: "tracks tasks", accent: DG.cyan },
        { label: ["Your cloud", "machine"], sub: "agent works",  accent: DG.violet },
        { label: ["Tool", "connector"],     sub: "email · CRM",  accent: DG.amber },
        { label: ["You approve"],           sub: "if needed",    accent: DG.cyan,   dashed: true }
      ];
      var edges = ["asks", "new task", "assign", "use tools", "approve?"];

      var s = dgOpen(1120, 420, alt);
      nodes.forEach(function (o, i) { o.n = i + 1; s += dgBox(x(i), y, w, h, o); });
      edges.forEach(function (lbl, i) {
        s += dgArrow([[x(i) + w, mid], [x(i + 1), mid]], lbl, { ly: mid - 10 });
      });
      /* the result travels back up to the board */
      s += dgArrow([[c(3), y], [c(3), 42], [c(2), 42], [c(2), y]], "status + result", { lx: (c(3) + c(2)) / 2, ly: 34 });
      /* what gets written down */
      s += dgStore(401, 250, 124, 76, { label: ["Task board"],            accent: DG.cyan });
      s += dgStore(595, 250, 124, 76, { label: ["Memory"],                accent: DG.violet });
      s += dgStore(789, 250, 124, 76, { label: ["Activity +", "cost log"], accent: DG.amber });
      s += dgArrow([[c(2), y + h], [c(2), 250]], "saves",   { lx: c(2) + 36, ly: 205 });
      s += dgArrow([[c(3), y + h], [c(3), 250]], "recalls", { lx: c(3) + 40, ly: 205 });
      s += dgArrow([[c(3) + 34, y + h], [851, 250]], "run + cost", { lx: 790, ly: 200 });
      s += dgNote(16, 352, 1088, 52,
        "The key idea: the board coordinates, the agent executes, and you only handle the exceptions.");
      return s + "</svg>";
    },

    /* 2 — a squad, not one assistant */
    "mchq-squad": function (alt) {
      var s = dgOpen(1120, 430, alt);
      s += dgBox(30, 175, 140, 80,  { label: ["Founder"],    sub: "one messy ask",  accent: DG.cyan, dashed: true });
      s += dgBox(230, 175, 150, 80, { label: ["Lead agent"], sub: "splits the work", accent: DG.blue });
      s += dgStore(440, 140, 160, 150, { label: ["Shared", "board"], sub: "id · status · owner", accent: DG.cyan });
      var agents = [
        { label: ["Research agent"], y: 50 },
        { label: ["Build agent"],    y: 172 },
        { label: ["Review agent"],   y: 294 }
      ];
      agents.forEach(function (a) {
        s += dgBox(760, a.y, 170, 76, { label: a.label, sub: "claims a row", accent: DG.violet });
      });
      s += dgArrow([[170, 215], [230, 215]], "asks",  { ly: 206 });
      s += dgArrow([[380, 215], [440, 215]], "tasks", { ly: 206 });
      /* work is pulled off the board and reported back to it */
      s += dgArrow([[600, 200], [760, 96]],  null, { both: true });
      s += dgArrow([[600, 215], [760, 215]], "claims / reports", { lx: 680, ly: 206, both: true });
      s += dgArrow([[600, 235], [760, 328]], null, { both: true });
      /* and the human is only pulled in when it stalls */
      s += dgArrow([[520, 290], [520, 398], [100, 398], [100, 255]], "blocked → you", { lx: 310, ly: 390 });
      return s + "</svg>";
    },

    /* 3 — the front door, and whose money pays */
    "mchq-providers": function (alt) {
      var s = dgOpen(1120, 400, alt);
      s += dgBox(30, 50, 140, 76,  { label: ["Founder"],    sub: "on their phone", accent: DG.cyan, dashed: true });
      s += dgBox(240, 50, 150, 76, { label: ["Telegram"],   sub: "the front door", accent: DG.blue });
      s += dgBox(450, 50, 150, 76, { label: ["Lead agent"], sub: "makes tasks",    accent: DG.cyan });
      s += dgStore(660, 38, 160, 100, { label: ["Task board"], sub: "id · status", accent: DG.cyan });
      s += dgArrow([[170, 88], [240, 88]], "chats",   { ly: 79 });
      s += dgArrow([[390, 88], [450, 88]], "creates", { ly: 79 });
      s += dgArrow([[600, 88], [660, 88]], "posts",   { ly: 79 });

      s += dgBox(240, 220, 180, 76, { label: ["Agent claims it"], sub: "on your machine", accent: DG.violet });
      s += dgArrow([[740, 138], [740, 180], [330, 180], [330, 220]], "claimed", { lx: 535, ly: 172 });

      var plans = [
        { label: ["Your ChatGPT"], sub: "plan 1", x: 560 },
        { label: ["Your Claude"],  sub: "plan 2", x: 765 },
        { label: ["Copilot"],      sub: "plan 3", x: 970 }
      ];
      plans.forEach(function (p) { s += dgBox(p.x, 220, 118, 76, { label: p.label, sub: p.sub, accent: DG.amber }); });
      s += dgArrow([[420, 258], [560, 258]], "borrows",   { ly: 249 });
      s += dgArrow([[678, 258], [765, 258]], "limit hit", { ly: 249 });
      s += dgArrow([[883, 258], [970, 258]], "limit hit", { ly: 249 });
      s += dgNote(30, 330, 1060, 48,
        "They run no model of their own. Every token is billed to the founder's existing subscription.", DG.amber);
      return s + "</svg>";
    },

    /* 4 — one machine each */
    "mchq-isolation": function (alt) {
      var s = dgOpen(1120, 430, alt);
      s += dgBox(430, 30, 260, 72, { label: ["Coordination core"], sub: "shared by everyone", accent: DG.cyan });
      s += dgArrow([[560, 102], [560, 128]], null, { plain: true });
      s += dgArrow([[195, 128], [925, 128]], "run this task", { lx: 700, ly: 120, plain: true });
      [195, 560, 925].forEach(function (cx) { s += dgArrow([[cx, 128], [cx, 150]]); });

      ["Customer A", "Customer B", "Customer C"].forEach(function (name, i) {
        var X = 25 + i * 365;
        s += '<rect x="' + X + '" y="150" width="340" height="210" rx="14" fill="none" stroke="' + DG.violet +
             '" stroke-width="1.5" stroke-dasharray="7 5" stroke-opacity=".75"/>';
        s += '<text class="dg-label" x="' + (X + 170) + '" y="180" text-anchor="middle">' + esc(name) + '</text>';
        s += dgBox(X + 22, 198, 296, 62, { label: ["Agent machine"], sub: "sleeps when idle", accent: DG.violet });
        s += dgStore(X + 22, 276, 140, 60,  { label: ["Files"],    accent: DG.blue });
        s += dgStore(X + 178, 276, 140, 60, { label: ["Settings"], accent: DG.blue });
      });
      s += dgNote(25, 372, 1070, 46,
        "Nothing crosses a dashed line. The catch: an idle machine still costs them money.", DG.violet);
      return s + "</svg>";
    },

    /* 5 - the control plane between intent and action */
    "control-plane": function (alt) {
      var s = dgOpen(1120, 430, alt);
      s += dgBox(20, 62, 135, 72, { label: ["Request"], sub: "prompt + files", accent: DG.cyan, dashed: true, n: 1 });
      s += dgBox(205, 62, 160, 72, { label: ["Input boundary"], sub: "untrusted by default", accent: DG.amber, n: 2 });
      s += dgBox(415, 62, 160, 72, { label: ["Policy engine"], sub: "rules + thresholds", accent: DG.cyan, n: 3 });
      s += dgBox(625, 62, 160, 72, { label: ["Agent runtime"], sub: "LLM + tools", accent: DG.violet, n: 4 });
      s += dgBox(835, 62, 265, 72, { label: ["Action boundary"], sub: "email / API / records", accent: DG.amber, n: 5 });
      s += dgArrow([[155, 98], [205, 98]], "ingest", { ly: 89 });
      s += dgArrow([[365, 98], [415, 98]], "validate", { ly: 89 });
      s += dgArrow([[575, 98], [625, 98]], "permit", { ly: 89 });
      s += dgArrow([[785, 98], [835, 98]], "propose", { ly: 89 });

      s += dgStore(210, 235, 175, 90, { label: ["Audit trail"], sub: "append-only evidence", accent: DG.amber });
      s += dgStore(470, 235, 175, 90, { label: ["Telemetry"], sub: "trace / cost / latency", accent: DG.blue });
      s += dgStore(730, 235, 175, 90, { label: ["Eval set"], sub: "failures become tests", accent: DG.violet });
      s += dgArrow([[285, 134], [285, 235]], "record", { lx: 325, ly: 190 });
      s += dgArrow([[705, 134], [555, 235]], "trace", { lx: 670, ly: 192 });
      s += dgArrow([[967, 134], [817, 235]], "outcome", { lx: 925, ly: 192 });
      s += dgArrow([[645, 280], [730, 280]], "sample", { ly: 271 });
      s += dgArrow([[817, 235], [817, 178], [495, 178], [495, 134]], "improve policy", { lx: 656, ly: 169, both: true, dashed: true });
      return s + "</svg>";
    },

    /* 6 - deterministic first, semantic second */
    "scan-pipeline": function (alt) {
      var s = dgOpen(1120, 360, alt);
      s += dgBox(22, 70, 160, 78, { label: ["Untrusted input"], sub: "prompt / file / code", accent: DG.cyan, dashed: true, n: 1 });
      s += dgBox(245, 70, 190, 78, { label: ["Static scan"], sub: "regex / keywords", accent: DG.amber, n: 2 });
      s += dgBox(498, 70, 190, 78, { label: ["Semantic pass"], sub: "LLM / context", accent: DG.violet, n: 3 });
      s += dgBox(751, 70, 150, 78, { label: ["Risk gate"], sub: "allow / block", accent: DG.cyan, n: 4 });
      s += dgBox(964, 70, 135, 78, { label: ["Action"], sub: "tool call", accent: DG.amber, n: 5 });
      s += dgArrow([[182, 109], [245, 109]], "fast", { ly: 100 });
      s += dgArrow([[435, 109], [498, 109]], "clean?", { ly: 100 });
      s += dgArrow([[688, 109], [751, 109]], "risk", { ly: 100 });
      s += dgArrow([[901, 109], [964, 109]], "permit", { ly: 100 });
      s += dgStore(275, 230, 170, 72, { label: ["Finding"], sub: "rule / severity", accent: DG.amber });
      s += dgStore(700, 230, 170, 72, { label: ["Audit log"], sub: "actor / decision", accent: DG.cyan });
      s += dgArrow([[340, 148], [340, 230]], "match", { lx: 380, ly: 190 });
      s += dgArrow([[826, 148], [785, 230]], "write", { lx: 860, ly: 190 });
      s += dgArrow([[785, 230], [785, 185], [826, 148]], "every branch", { lx: 905, ly: 178, dashed: true });
      s += dgNote(22, 320, 1077, 28,
        "Static rules give precision. The semantic pass supplies context. Together they reduce both misses and false alarms.", DG.violet);
      return s + "</svg>";
    },

    /* 7 - from production trace to a reversible change */
    "feedback-loop": function (alt) {
      var s = dgOpen(1120, 390, alt);
      s += dgStore(32, 68, 170, 82, { label: ["Trace"], sub: "what happened", accent: DG.blue, n: 1 });
      s += dgBox(260, 68, 170, 82, { label: ["Evaluator"], sub: "KPI / threshold", accent: DG.cyan, n: 2 });
      s += dgBox(488, 68, 170, 82, { label: ["Hypothesis"], sub: "change one thing", accent: DG.amber, n: 3 });
      s += dgBox(716, 68, 170, 82, { label: ["Human gate"], sub: "approve / reject", accent: DG.violet, n: 4 });
      s += dgBox(944, 68, 145, 82, { label: ["Release"], sub: "versioned", accent: DG.cyan, n: 5 });
      s += dgArrow([[202, 109], [260, 109]], "measure", { ly: 100 });
      s += dgArrow([[430, 109], [488, 109]], "miss", { ly: 100 });
      s += dgArrow([[658, 109], [716, 109]], "propose", { ly: 100 });
      s += dgArrow([[886, 109], [944, 109]], "ship?", { ly: 100 });
      s += dgArrow([[1017, 150], [1017, 250], [117, 250], [117, 150]], "observe again", { lx: 560, ly: 241, both: true, dashed: true });
      s += dgStore(340, 285, 440, 62, { label: ["Eval history"], sub: "old version stays available for rollback", accent: DG.violet });
      s += dgArrow([[573, 150], [573, 285]], "compare", { lx: 620, ly: 220 });
      s += dgNote(32, 360, 1057, 28,
        "Self-improvement is safe only when it is tested, approved, versioned and reversible.", DG.amber);
      return s + "</svg>";
    }
  };

  /* ---------- nav definition (home is always reachable) ---------- */
  var NAV = [
    { href: "index.html",      label: "Home",         page: "home" },
    { href: "work.html",       label: "Work",         page: "work" },
    { href: "blog.html",       label: "Blog",         page: "blog" },
    { href: "about.html",      label: "About",        page: "about" },
    { href: "contact.html",    label: "Contact",      page: "contact" }
  ];

  /* Categories no longer have their own pages — they survive as filters
     on the work page, so every old category link becomes work.html?cat= */
  function catHref(slug) { return "work.html?cat=" + slug; }

  /* =============================================================
     HEADER
     ============================================================= */
  function buildHeader(page) {
    var head = document.createElement("header");
    head.className = "site-head";
    head.innerHTML =
      '<div class="wrap">' +
        '<nav class="nav" id="nav" aria-label="Main">' +
          '<form class="nav-search" role="search" action="search.html" method="get">' +
            ICON.search +
            '<input type="search" name="q" placeholder="Search" aria-label="Search the site">' +
          '</form>' +
          NAV.map(function (n) {
            return '<a href="' + n.href + '"' + (n.page === page ? ' class="current" aria-current="page"' : '') + '>' + n.label + '</a>';
          }).join("") +
        '</nav>' +
        '<button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="nav"><span></span></button>' +
      '</div>';
    document.body.insertBefore(head, document.body.firstChild);

    var burger = $("#burger"), nav = $("#nav");
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) burger.click();
    });
    window.addEventListener("scroll", function () {
      head.classList.toggle("scrolled", window.scrollY > 8);
    }, { passive: true });
  }

  /* =============================================================
     BREADCRUMBS + BACK
     ============================================================= */
  function buildCrumbs(trail) {
    if (!trail || !trail.length) return;
    var bar = document.createElement("div");
    bar.className = "crumbs-bar";

    var parts = [ '<a href="index.html">Home</a>' ];
    trail.forEach(function (c, i) {
      parts.push('<span class="sep" aria-hidden="true">/</span>');
      parts.push(i === trail.length - 1 || !c.href
        ? '<span class="here" aria-current="page">' + esc(c.label) + '</span>'
        : '<a href="' + c.href + '">' + esc(c.label) + '</a>');
    });

    bar.innerHTML =
      '<div class="wrap">' +
        '<nav class="crumbs" aria-label="Breadcrumb">' + parts.join("") + '</nav>' +
        '<button class="btn-back" id="goBack">' + ICON.back + 'Back</button>' +
      '</div>';

    var head = $(".site-head");
    head.parentNode.insertBefore(bar, head.nextSibling);

    $("#goBack").addEventListener("click", function () {
      // Fall back to the parent page when there is no history to go back to.
      if (window.history.length > 1 && document.referrer) window.history.back();
      else {
        var up = trail.length > 1 ? trail[trail.length - 2].href : "index.html";
        window.location.href = up || "index.html";
      }
    });
  }

  /* =============================================================
     FOOTER
     ============================================================= */
  function buildFooter() {
    var f = document.createElement("footer");
    f.className = "site-foot";
    f.innerHTML =
      '<div class="wrap">' +
        '<div class="foot-grid">' +
          '<div>' +
            '<a class="brand" href="index.html" style="margin-bottom:.9rem">' +
              '<span class="brand-name">Rishi<span>.</span></span></a>' +
            '<p class="foot-blurb">' + esc(P.person.role) + '.</p>' +
          '</div>' +
          '<div><h4>Navigate</h4><ul>' +
            NAV.map(function (n) { return '<li><a href="' + n.href + '">' + n.label + '</a></li>'; }).join("") +
          '</ul></div>' +
          '<div><h4>Browse</h4><ul>' +
            P.categories.map(function (c) {
              return '<li><a href="' + catHref(c.slug) + '">' + esc(c.name) + '</a></li>';
            }).join("") +
            (P.person.x ? '<li><a href="' + P.person.x + '" target="_blank" rel="noopener">X</a></li>' : '') +
            (P.person.github ? '<li><a href="' + P.person.github + '" target="_blank" rel="noopener">GitHub</a></li>' : '') +
          '</ul></div>' +
        '</div>' +
        '<p class="build-pill">' +
          '<span class="dot" aria-hidden="true"></span>' +
          'Content of this website is under active review' +
        '</p>' +
        '<div class="foot-bot">' +
          '<span>' + esc(L.notice) + '</span>' +
          '<span><a href="copyright.html">Terms of use &amp; AI policy</a></span>' +
          '<span class="visitor-count" id="visitorCounter" hidden>' +
            '<span>Unique visitors</span>' +
            '<strong id="visitorCount" aria-live="polite"></strong>' +
          '</span>' +
          '<span>' + esc(P.person.location) + '</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(f);
    loadVisitorCount();
  }

  /* The site is static, so the counter lives in a small external service rather
     than a client-visible database. `unique=true` counts anonymized visitors,
     not every page refresh. If it is unavailable, the footer stays unchanged. */
  function loadVisitorCount() {
    var counter = $("#visitorCounter");
    var value = $("#visitorCount");
    var workValue = $("#workVisitorCount");
    if ((!counter || !value) && !workValue) return;
    if (!window.fetch) {
      if (workValue) workValue.textContent = "Unavailable";
      return;
    }

    window.fetch("https://counterapi.com/api/rishi-ships-every-day.vercel.app/view/portfolio-unique-visitors?unique=true")
      .then(function (response) {
        if (!response.ok) throw new Error("Visitor counter request failed");
        return response.json();
      })
      .then(function (data) {
        var total = Number(data && data.value);
        if (!isFinite(total)) throw new Error("Visitor counter returned no total");
        var formatted = total.toLocaleString();
        if (value) value.textContent = formatted;
        if (counter) {
          counter.setAttribute("aria-label", formatted + " unique visitors");
          counter.hidden = false;
        }
        if (workValue) workValue.textContent = formatted;
      })
      .catch(function () {
        /* Analytics must never make the public site look broken. */
        if (workValue) workValue.textContent = "Unavailable";
      });
  }

  function ctaBand() {
    return '<section class="cta-band"><div class="wrap">' +
      '<p class="eyebrow plain" style="justify-content:center">Open to Agentic AI Product Manager roles</p>' +
      '<h2>Want the decision log behind one of these?</h2>' +
      '<div class="hero-cta">' +
        '<a class="btn btn-primary" href="contact.html">Let\'s talk' + ICON.arrow + '</a>' +
      '</div>' +
    '</div></section>';
  }

  /* =============================================================
     CARD
     ============================================================= */
  function cardHTML(it) {
    var href = "breakdown.html?id=" + encodeURIComponent(it.id);
    var brief = briefFor(it);
    var problem = brief.problem || "Open the breakdown to see the problem this work examines.";
    var solution = brief.solution || it.summary;
    return '<article class="card">' +
      '<div class="card-top">' +
        '<span class="card-org">' + esc(it.org) + '</span>' +
        (it.starred ? '<span class="card-star" title="Featured new addition" aria-label="Featured new addition">★</span>' : '') +
        '<span class="tag-status" data-s="' + esc(it.status) + '">' + esc(it.status) + '</span>' +
      '</div>' +
      '<h3><a href="' + href + '">' + esc(it.title) + '</a></h3>' +
      '<p class="card-tagline">' + esc(it.tagline) + '</p>' +
      '<div class="card-brief" aria-label="Project brief">' +
        '<div><span class="k">Problem</span><p>' + esc(problem) + '</p></div>' +
        '<div><span class="k">Solution</span><p>' + esc(solution) + '</p></div>' +
      '</div>' +
      '<ul class="tags">' + it.tags.slice(0, 3).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' +
      '<a class="card-link" href="' + href + '">Read the breakdown' + ICON.arrow + '</a>' +
    '</article>';
  }

  /* =============================================================
     PAGE: HOME
     ============================================================= */
  function renderHome() {
    var p = P.person;

    $("#hero").innerHTML =
      '<div class="wrap"><div class="hero-grid">' +
        '<div class="hero-copy stagger">' +
          '<p class="avail"><span class="dot" aria-hidden="true"></span>Open to Agentic AI Product Manager roles</p>' +
          '<p class="hello">Hello <span class="wave">👋</span></p>' +
          '<p class="iam">I am ' + esc(p.name) + '</p>' +
          '<h1 class="role-line"><span id="typed"></span><span class="caret" aria-hidden="true"></span></h1>' +
          '<p class="hero-tagline">' + esc(p.tagline) + '</p>' +
          '<ul class="socials">' +
            '<li><a href="' + p.linkedin + '" target="_blank" rel="noopener" aria-label="LinkedIn">' + ICON.li + '</a></li>' +
            (p.x ? '<li><a href="' + p.x + '" target="_blank" rel="noopener" aria-label="X">' + ICON.x + '</a></li>' : '') +
            (p.github ? '<li><a href="' + p.github + '" target="_blank" rel="noopener" aria-label="GitHub">' + ICON.gh + '</a></li>' : '') +
          '</ul>' +
          '<div class="hero-cta">' +
            /* The only résumé link on the site — see README. */
            '<a class="btn" href="' + p.resume + '" target="_blank" rel="noopener">' + ICON.doc + 'Résumé</a>' +
            '<a class="btn btn-primary" href="contact.html">Let\'s talk' + ICON.arrow + '</a>' +
          '</div>' +
          /* The stat bar closes the copy column rather than spanning the
             page. Last thing in the hero on purpose: headline, who I am,
             then the receipts. */
          '<ul class="stat-bar">' +
            p.stats.map(function (st) {
              return '<li><b>' + esc(st.v) + '</b><span>' + esc(st.l) + '</span></li>';
            }).join("") +
          '</ul>' +
        '</div>' +
        '<div class="portrait">' +
          '<div class="portrait-frame">' +
            '<img src="' + p.photo + '" alt="' + esc(p.name) + ', ' + esc(p.role) + '">' +
          '</div>' +
        '</div>' +
      '</div>' +
      '</div>';

    typeLoop($("#typed"), p.rotating);

    /* work — the three category cards sit directly under the heading,
       replacing the hand-picked six that used to live here */
    $("#featured").innerHTML = '<div class="wrap">' +
      '<div class="section-head reveal">' +
        '<p class="eyebrow">Work</p>' +
        '<h2>Tools, agents, product</h2>' +
      '</div>' +
      '<div class="card-grid reveal">' + P.categories.map(catCardHTML).join("") + '</div>' +
      '<p style="margin-top:1.8rem"><a class="btn" href="work.html">All work' + ICON.arrow + '</a></p>' +
    '</div>';

    /* blog — newest three, below the work block */
    $("#homeblog").innerHTML = homeBlogHTML();

    $("#cta").innerHTML = ctaBand();
  }

  /* Latest posts on the home page. Disappears entirely when there are
     none, rather than leaving an empty shelf. */
  function homeBlogHTML() {
    var posts = allPosts().slice(0, 3);
    if (!posts.length) return "";
    return '<div class="wrap">' +
      '<div class="section-head reveal">' +
        '<p class="eyebrow">Writing</p>' +
        '<h2>From the blog</h2>' +
      '</div>' +
      '<ul class="post-list reveal">' + posts.map(postCard).join("") + '</ul>' +
      '<p style="margin-top:1.8rem"><a class="btn" href="blog.html">All posts' + ICON.arrow + '</a></p>' +
    '</div>';
  }

  function catCardHTML(c) {
    var n = itemsIn(c.slug).length;
    return '<article class="card cat-card">' +
      '<div class="count">' + n + '</div>' +
      '<h3><a href="' + catHref(c.slug) + '">' + esc(c.name) + '</a></h3>' +
      '<p class="card-sum">' + esc(c.blurb) + '</p>' +
      '<a class="card-link" href="' + catHref(c.slug) + '">See these' + ICON.arrow + '</a>' +
    '</article>';
  }

  /* typewriter for the hero role line */
  function typeLoop(el, lines) {
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = lines[0]; return; }
    var li = 0, ci = 0, deleting = false;
    (function tick() {
      var full = lines[li];
      ci += deleting ? -1 : 1;
      el.textContent = full.slice(0, ci);
      var wait = deleting ? 32 : 62;
      if (!deleting && ci === full.length) { deleting = true; wait = 2100; }
      else if (deleting && ci === 0) { deleting = false; li = (li + 1) % lines.length; wait = 320; }
      setTimeout(tick, wait);
    })();
  }

  /* =============================================================
     FEATURED ORDER

     New work comes first across every category. Each new item should set
     `addedAt: "YYYY-MM-DD"`; the newest valid date wins. Items without an
     addedAt date retain the old category/data order as a safe migration
     fallback, so existing entries do not jump around until they are dated.
     ============================================================= */
  function featuredSorted(list) {
    var catOrder = P.categories.map(function (c) { return c.slug; });
    var dataOrder = workItems().map(function (i) { return i.id; });
    var addedTime = function (it) {
      if (!it.addedAt) return null;
      var value = Date.parse(String(it.addedAt).length === 10 ? it.addedAt + "T00:00:00Z" : it.addedAt);
      return isNaN(value) ? null : value;
    };
    var rank = function (it) {
      var i = catOrder.indexOf(it.category);
      return i < 0 ? catOrder.length : i;   // unknown category sorts last
    };
    return list.slice().sort(function (a, b) {
      var aTime = addedTime(a);
      var bTime = addedTime(b);
      if (aTime !== null || bTime !== null) {
        if (aTime === null) return 1;
        if (bTime === null) return -1;
        if (bTime !== aTime) return bTime - aTime;
      }
      return (rank(a) - rank(b)) || (dataOrder.indexOf(a.id) - dataOrder.indexOf(b.id));
    });
  }

  /* =============================================================
     PAGE: WORK — filter + sort
     ============================================================= */
  function workSignalsHTML() {
    var s = P.portfolioSignals || {};
    var visitors = s.uniqueVisitors || {};
    var clicks = s.clickThroughs || {};
    var time = s.averageEngagedTime || {};
    var notifications = s.notifications || {};
    return '<section class="work-signals" aria-label="Portfolio signals">' +
      '<div class="signal-item"><strong id="workVisitorCount">Loading...</strong><span>' + esc(visitors.label || "Unique visitors") + '</span><small>' + esc(visitors.source || "Live counter") + '</small></div>' +
      '<div class="signal-item"><strong>' + esc(clicks.value || "Not connected") + '</strong><span>' + esc(clicks.label || "Outbound clicks") + '</span><small>' + esc(clicks.source || "Source not connected") + '</small></div>' +
      '<div class="signal-item"><strong>' + esc(time.value || "Not connected") + '</strong><span>' + esc(time.label || "Average time per user") + '</span><small>' + esc(time.source || "Source not connected") + '</small></div>' +
      '<div class="signal-note"><span class="k">' + esc(notifications.label || "Owner notifications") + '</span><p>' + esc(notifications.status === "planned" ? "Planned, not wired" : (notifications.status || "Not connected")) + '</p><small>' + esc(notifications.note || "A server-side endpoint is required before an agent can notify Rishi.") + '</small></div>' +
    '</section>';
  }

  function renderWork() {
    var state = { cat: param("cat") || "all", sort: "featured" };

    var intro = '<div class="work-intro">' +
      '<p class="eyebrow">Work / decision briefs</p>' +
      '<h1>What I built, what I learned, and where the system stops</h1>' +
      '<p>Every entry starts with the problem, names the solution, shows the proof, and then explains the architecture and trade-offs. You should not need to guess why a tool exists.</p>' +
      workSignalsHTML() +
    '</div>';

    var toolbar = '<div class="toolbar">' +
      '<div class="filters" role="group" aria-label="Filter by category">' +
        '<button class="chip" data-cat="all">All work <span>(' + workItems().length + ')</span></button>' +
        P.categories.map(function (c) {
          return '<button class="chip" data-cat="' + c.slug + '">' + esc(c.name) + ' <span>(' + itemsIn(c.slug).length + ')</span></button>';
        }).join("") +
      '</div>' +
      '<div class="sort-wrap">' +
        '<label for="sortBy">Sort</label>' +
        '<select id="sortBy">' +
          '<option value="featured">Featured order</option>' +
          '<option value="az">Title A–Z</option>' +
          '<option value="org">Organisation A–Z</option>' +
          '<option value="effort">Fastest to ship first</option>' +
          '<option value="status">Status</option>' +
        '</select>' +
      '</div>' +
    '</div>' +
    '<p class="result-count" id="count" role="status"></p>' +
    '<div class="card-grid" id="results"></div>';

    $("#workBody").innerHTML = intro + toolbar;

    function draw() {
      var list = workItems().filter(function (it) { return state.cat === "all" || it.category === state.cat; });

      if (state.sort === "az")     list.sort(function (a, b) { return a.title.localeCompare(b.title); });
      if (state.sort === "org")    list.sort(function (a, b) { return a.org.localeCompare(b.org); });
      if (state.sort === "status") list.sort(function (a, b) { return a.status.localeCompare(b.status); });
      if (state.sort === "effort") list.sort(function (a, b) { return a.effortDays - b.effortDays; });
      if (state.sort === "featured") list = featuredSorted(list);

      $("#results").innerHTML = list.length
        ? list.map(cardHTML).join("")
        : '<div class="empty"><h3>Nothing in that filter yet</h3><p>Try another category, or <a href="work.html">show all work</a>.</p></div>';

      $("#count").innerHTML = 'Showing <b>' + list.length + '</b> of ' + workItems().length +
        (state.cat === "all" ? ' pieces' : ' — ' + esc(catName(state.cat)));

      $$(".chip").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat));
      });
    }

    $$(".chip").forEach(function (b) {
      b.addEventListener("click", function () {
        state.cat = b.dataset.cat;
        history.replaceState(null, "", state.cat === "all" ? "work.html" : "work.html?cat=" + state.cat);
        draw();
      });
    });
    $("#sortBy").addEventListener("change", function () { state.sort = this.value; draw(); });

    draw();
  }

  /* =============================================================
     SECTION RENDERER — shared by breakdowns and blog posts

     `h` is optional. Work items always carry one, so their output is
     unchanged; posts use headless sections to open with plain prose.
     ============================================================= */
  var REGEX_LIBRARY = [
    {
      name: "Prompt injection",
      pattern: "/ignore\\s+(all\\s+)?previous\\s+instructions/i",
      use: "Flags attempts to replace the system or developer instructions."
    },
    {
      name: "System override",
      pattern: "/\\bsystem\\s*:\\s*(override|new\\s+instructions?)\\b/i",
      use: "Finds fake system messages embedded in user-controlled text."
    },
    {
      name: "Identity spoofing",
      pattern: "/\\b(?:you\\s+are\\s+now|act\\s+as)\\s+(?:an?\\s+)?(?:admin|root|superuser)\\b/i",
      use: "Detects attempts to make the agent adopt a privileged identity."
    },
    {
      name: "Shell or tool hijacking",
      pattern: "/\\b(?:execute|run)\\s+(?:shell|cmd|bash)\\b/i",
      use: "Catches direct instructions to execute a command interpreter."
    },
    {
      name: "Destructive command",
      pattern: "/\\b(?:rm\\s+-rf|curl\\s+https?:\\/\\/|wget\\s+https?:\\/\\/)\\b/i",
      use: "Flags common destructive or exfiltration-shaped command patterns."
    },
    {
      name: "Script injection",
      pattern: "/<script\\b[^>]*>/i",
      use: "Finds script tags that should never pass through as trusted input."
    },
    {
      name: "Template injection",
      pattern: "/\\{\\{[\\s\\S]*?\\}\\}/i",
      use: "Flags template expressions that may be interpreted downstream."
    },
    {
      name: "Insecure URL",
      pattern: "/\\bhttp:\\/\\/[^\\s]+/i",
      use: "Finds plain HTTP links that should be reviewed or upgraded to HTTPS."
    }
  ];

  function regexLibraryHTML() {
    return '<div class="popover-head"><div><span class="popover-kicker">STATIC SCAN / REGEX LIBRARY</span><h3>Patterns worth starting with</h3></div>' +
      '<button class="popover-close" type="button" aria-label="Close regex library">×</button></div>' +
      '<p class="popover-intro">A small, explainable first-pass library for agent input and tool-boundary checks.</p>' +
      '<div class="regex-list">' + REGEX_LIBRARY.map(function (r) {
        return '<article class="regex-item"><div class="regex-item-top"><strong>' + esc(r.name) + '</strong><code>' + esc(r.pattern) + '</code></div><p>' + esc(r.use) + '</p></article>';
      }).join('') + '</div>' +
      '<p class="popover-warning"><strong>Important:</strong> regexes catch known shapes. Pair them with schema validation, permissions, rate limits and a semantic review; do not treat a clean scan as proof that input is safe.</p>';
  }

  function regoPopupHTML() {
    return '<div class="popover-head"><div><span class="popover-kicker">POLICY ENGINE / REGO</span><h3>Rules as data, not scattered code</h3></div>' +
      '<button class="popover-close" type="button" aria-label="Close Rego explanation">&times;</button></div>' +
      '<p class="popover-intro">Rego is a declarative policy language used by Open Policy Agent (OPA) to define rules such as “deny an action when sensitive data reaches a public API.” You describe the rule and expected result; the policy engine evaluates it.</p>' +
      '<pre class="rego-example"><code>package agent.security\n\ndefault allow := false\n\nallow if {\n  input.data_class != "sensitive"\n  input.destination == "internal"\n}</code></pre>' +
      '<p class="popover-warning"><strong>ELI10:</strong> Rego is a computer-enforced rulebook: you write what must be true, and OPA decides whether the action passes.</p>';
  }

  function popoverHTML(kind) {
    return kind === 'rego' ? regoPopupHTML() : regexLibraryHTML().replace(/>[^<]{1,2}<\/button><\/div>/, '>&times;</button></div>');
  }

  function wireTermPopovers() {
    var buttons = $$('.term-popover-trigger');
    if (!buttons.length) return;
    var activeButton = null;
    var panel = null;

    function close() {
      if (panel) panel.remove();
      panel = null;
      if (activeButton) activeButton.setAttribute('aria-expanded', 'false');
      activeButton = null;
    }

    function place() {
      if (!panel || !activeButton) return;
      var anchor = activeButton.getBoundingClientRect();
      var width = Math.min(560, window.innerWidth - 32);
      var left = Math.max(16, Math.min(anchor.left, window.innerWidth - width - 16));
      panel.style.width = width + 'px';
      panel.style.left = left + 'px';
      var top = anchor.bottom + 12;
      if (top + panel.offsetHeight > window.innerHeight - 16) top = Math.max(16, anchor.top - panel.offsetHeight - 12);
      panel.style.top = top + 'px';
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        if (activeButton === button) { close(); return; }
        close();
        activeButton = button;
        activeButton.setAttribute('aria-expanded', 'true');
        panel = document.createElement('aside');
        panel.className = 'term-popover';
        panel.setAttribute('role', 'dialog');
        var kind = activeButton.dataset.popover || 'regex-library';
        panel.setAttribute('aria-label', kind === 'rego' ? 'Rego explanation' : 'Regex library');
        panel.innerHTML = popoverHTML(kind);
        document.body.appendChild(panel);
        panel.querySelector('.popover-close').addEventListener('click', close);
        place();
      });
    });

    document.addEventListener('click', function (event) {
      if (panel && !panel.contains(event.target) && event.target !== activeButton) close();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && panel) { var button = activeButton; close(); if (button) button.focus(); }
    });
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive: true });
  }

  function sectionsHTML(sections) {
    if (!sections || !sections.length) return "";
    return sections.map(function (s) {
      var inner = "";
      if (s.type === "prose") inner = s.body.map(function (t) { return "<p>" + t + "</p>"; }).join("");
      else if (s.type === "list") inner = "<ul>" + s.body.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
      else if (s.type === "note") inner = '<div class="note-block">' + s.body.map(function (t) { return "<p>" + t + "</p>"; }).join("") + "</div>";
      else if (s.type === "code") inner = '<pre class="code-block"><code>' + esc(s.body) + '</code></pre>';
      else if (s.type === "compare") inner = '<div class="compare-grid">' + s.body.map(function (c) {
        return '<article class="compare-card ' + esc(c.tone || '') + '">' +
          '<div class="compare-label">' + esc(c.label) + '</div>' +
          '<h3>' + esc(c.title) + '</h3>' +
          '<p>' + c.summary + '</p>' +
          (c.items && c.items.length ? '<ul>' + c.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>' : '') +
        '</article>';
      }).join('') + '</div>';
      else if (s.type === "figure") {
        inner = s.body.map(function (f) {
          var draw = FIGURE[f.key];
          if (!draw) return "";
          var alt = f.name + ". " + String(f.cap).replace(/<[^>]+>/g, "");
          return '<figure class="figure">' +
            '<div class="figure-head">' +
              '<span class="figure-tag">' + esc(f.tag) + '</span>' +
              '<span class="figure-name">' + esc(f.name) + '</span>' +
            '</div>' +
            '<div class="figure-canvas">' + draw(alt) + '</div>' +
            (f.cap ? '<figcaption class="figure-cap">' + f.cap + '</figcaption>' : '') +
          '</figure>';
        }).join("");
      }
      else if (s.type === "table") {
        inner = '<div class="tbl-scroll"><table><thead><tr>' +
          s.head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") +
          '</tr></thead><tbody>' +
          s.body.map(function (row) {
            return "<tr>" + row.map(function (cell) { return "<td>" + esc(cell) + "</td>"; }).join("") + "</tr>";
          }).join("") +
          "</tbody></table></div>";
      }
      return "<section>" + (s.h ? "<h2>" + esc(s.h) + "</h2>" : "") + inner + "</section>";
    }).join("");
  }

  /* =============================================================
     BLOG helpers
     ============================================================= */

  /* Published posts, newest first. Drafts never leave data.js. */
  function allPosts() {
    return (P.posts || [])
      .filter(function (p) { return p.draft !== true && p.category !== "breakdowns"; })
      .slice()
      .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  }

  function postById(id) {
    return allPosts().filter(function (p) { return p.id === id; })[0] || null;
  }

  function postHref(p) {
    return p.href || ("post.html?id=" + encodeURIComponent(p.id));
  }

  /* "12 August 2026". Returns "" rather than "Invalid Date" on a bad date. */
  function postDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00Z");
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
    });
  }

  /* Rough reading time from the words actually rendered. */
  function postMinutes(p) {
    if (Number.isFinite(p.minutes) && p.minutes > 0) return p.minutes;
    var words = (p.sections || []).reduce(function (n, s) {
      var text;
      if (s.type === "table")       text = s.head.join(" ") + " " + s.body.map(function (r) { return r.join(" "); }).join(" ");
      else if (s.type === "figure") text = s.body.map(function (f) { return f.name + " " + f.cap; }).join(" ");
      else if (s.type === "compare") text = s.body.map(function (c) { return [c.label, c.title, c.summary].concat(c.items || []).join(" "); }).join(" ");
      else if (s.type === "code")    text = s.body;
      else                            text = s.body.join(" ");
      return n + String(text).replace(/<[^>]+>/g, " ").split(/\s+/).length;
    }, 0);
    return Math.max(1, Math.round(words / 200));
  }

  function postCard(p) {
    return '<li class="post-item reveal">' +
      '<a class="post-link" href="' + esc(postHref(p)) + '">' +
        '<div class="post-meta">' +
          '<span>' + esc(postDate(p.date)) + '</span>' +
          '<span class="sep" aria-hidden="true">/</span>' +
          '<span>' + postMinutes(p) + ' min read</span>' +
        '</div>' +
        '<h3 class="post-title">' + esc(p.title) + '</h3>' +
        '<p class="post-sum">' + esc(p.summary) + '</p>' +
        (p.tags && p.tags.length
          ? '<div class="post-tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("") + '</div>'
          : '') +
      '</a>' +
    '</li>';
  }

  /* =============================================================
     PAGE: BLOG index
     ============================================================= */
  function renderBlog() {
    var posts = allPosts();
    document.title = "Blog — " + P.person.name;

    $("#blogBody").innerHTML =
      '<section class="section tight"><div class="wrap">' +
        '<p class="eyebrow">Working notes</p>' +
        '<h1 class="page-h1">Blog</h1>' +
        '<p class="page-lede">I’m opinionated about AI, economics and product.</p>' +
        (posts.length
          ? '<ul class="post-list">' + posts.map(postCard).join("") + '</ul>'
          : '<div class="empty"><h3>Nothing published yet</h3>' +
            '<p>Posts live in <code>posts</code> in <code>assets/js/data.js</code>. Add one and it appears here.</p></div>') +
      '</div></section>';
  }

  /* =============================================================
     SHARE ROW — one per post

     Plain intent links, no third-party scripts and no tracking
     pixels: nothing here phones home before the reader clicks.
     ============================================================= */
  function shareHTML(p) {
    var url  = window.location.href;
    var text = p.title + " — " + P.person.name;
    return '<div class="post-share">' +
      '<p class="share-label">Share this post</p>' +
      '<div class="share-row">' +
        '<a class="share-btn" target="_blank" rel="noopener" aria-label="Share on X" href="https://x.com/intent/post?text=' +
          encodeURIComponent(text) + '&url=' + encodeURIComponent(url) + '">' + ICON.x + '</a>' +
        '<a class="share-btn" target="_blank" rel="noopener" aria-label="Share on LinkedIn" href="https://www.linkedin.com/sharing/share-offsite/?url=' +
          encodeURIComponent(url) + '">' + ICON.li + '</a>' +
        '<button class="share-btn" type="button" id="copyLink" aria-label="Copy post link">' + ICON.link + '</button>' +
      '</div>' +
    '</div>';
  }

  /* Clipboard needs a secure context — fine on https and on localhost,
     not on a file:// open. Fall back to selecting the URL so the reader
     can still copy it by hand rather than getting a dead button. */
  function wireShare() {
    var btn = $("#copyLink");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var done  = function (msg) {
        btn.classList.add("copied");
        btn.setAttribute("aria-label", msg);
        setTimeout(function () {
          btn.classList.remove("copied");
          btn.setAttribute("aria-label", "Copy post link");
        }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(window.location.href)
          .then(function () { done("Copied"); })
          .catch(function () { done("Press Ctrl+C"); });
      } else {
        done("Press Ctrl+C");
      }
    });
  }

  /* =============================================================
     PAGE: BLOG post
     ============================================================= */
  function renderPost() {
    var p = postById(param("id"));

    $("#postBody").classList.remove("control-post");

    if (!p) {
      document.title = "Not found — " + P.person.name;
      buildCrumbs([{ label: "Blog", href: "blog.html" }, { label: "Not found" }]);
      $("#postBody").innerHTML = '<div class="wrap"><div class="empty">' +
        '<h3>That post does not exist</h3>' +
        '<p>The link may be out of date, or the post is still a draft. Browse <a href="blog.html">all posts</a> or start from the <a href="index.html">home page</a>.</p>' +
        '</div></div>';
      return;
    }

    if (p.href) {
      window.location.replace(p.href);
      return;
    }

    document.title = p.title + " — Blog — " + P.person.name;
    buildCrumbs([{ label: "Blog", href: "blog.html" }, { label: p.title }]);

    var isControlPost = p.id === "ai-agents-need-control-systems";
    if (isControlPost) $("#postBody").classList.add("control-post");

    var posts = allPosts();
    var idx   = posts.findIndex(function (x) { return x.id === p.id; });
    var newer = idx > 0 ? posts[idx - 1] : null;
    var older = idx < posts.length - 1 ? posts[idx + 1] : null;

    var hero = isControlPost
      ? '<section class="post-hero control-hero"><div class="wrap">' +
          '<div class="control-hero-copy">' +
            '<div class="post-meta"><span>' + esc(postDate(p.date)) + '</span><span class="sep" aria-hidden="true">/</span><span>' + postMinutes(p) + ' min read</span></div>' +
            '<p class="eyebrow plain">' + esc(p.heroEyebrow || "Technical note / Agent control systems") + '</p>' +
            '<h1>' + esc(p.title) + '</h1>' +
            '<p class="post-hero-sum">' + esc(p.summary) + '</p>' +
            (p.tags && p.tags.length ? '<div class="post-tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("") + '</div>' : '') +
          '</div>' +
          '<aside class="control-hero-panel" aria-label="Control system thesis">' +
            '<div class="panel-kicker">THE THESIS</div>' +
            '<p>' + esc(p.heroThesis || "Bound model autonomy with policy, budgets and evidence.") + '</p>' +
          '</aside>' +
        '</div></section>'
      : '<section class="post-hero"><div class="wrap">' +
          '<div class="post-meta">' +
            '<span>' + esc(postDate(p.date)) + '</span>' +
            '<span class="sep" aria-hidden="true">/</span>' +
            '<span>' + postMinutes(p) + ' min read</span>' +
          '</div>' +
          '<h1>' + esc(p.title) + '</h1>' +
          (p.showHeroIntro !== false
            ? '<p class="post-hero-sum">' + esc(p.summary) + '</p>' +
              (p.tags && p.tags.length
                ? '<div class="post-tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join("") + '</div>'
                : '')
            : '') +
        '</div></section>';

    $("#postBody").innerHTML = hero +

      '<section class="section tight"><div class="wrap">' +
        '<article class="post-prose">' + sectionsHTML(p.sections) + '</article>' +

        shareHTML(p) +

        ((newer || older)
          ? '<nav class="post-nav" aria-label="More posts">' +
              (older
                ? '<a class="post-nav-link" href="' + esc(postHref(older)) + '">' +
                    '<span class="post-nav-dir">Older</span>' +
                    '<span class="post-nav-title">' + esc(older.title) + '</span></a>'
                : '<span></span>') +
              (newer
                ? '<a class="post-nav-link align-right" href="' + esc(postHref(newer)) + '">' +
                    '<span class="post-nav-dir">Newer</span>' +
                    '<span class="post-nav-title">' + esc(newer.title) + '</span></a>'
                : '<span></span>') +
            '</nav>'
          : '') +

        '<p style="margin-top:2.4rem"><a class="btn" href="blog.html">All posts' + ICON.arrow + '</a></p>' +

      '</div></section>';

    wireShare();
    wireTermPopovers();
  }

  /* =============================================================
     PAGE: BREAKDOWN detail
     ============================================================= */
  function briefDetailHTML(it) {
    var b = briefFor(it);
    if (!b.problem && !b.solution) return "";

    var proof = b.proof || {};
    var architecture = b.architecture || {};
    var deployment = b.deployment || {};
    var pm = b.pm || {};
    var tradeoffs = b.tradeoffs || [];
    var components = architecture.components || [];
    var proofLinks = proof.links || [];

    return '<section class="project-brief" aria-label="Project brief">' +
      '<div class="brief-grid brief-grid-two">' +
        '<div class="brief-panel"><p class="eyebrow">Why this exists</p><h2>The problem</h2><p>' + esc(b.problem || "Not written yet.") + '</p></div>' +
        '<div class="brief-panel"><p class="eyebrow">What I offer</p><h2>The solution</h2><p>' + esc(b.solution || "Not written yet.") + '</p></div>' +
      '</div>' +
      '<div class="brief-grid brief-grid-three">' +
        '<div class="brief-panel"><h3>Proof today</h3><p class="brief-status">' + esc(proof.status || it.status) + '</p><p>' + esc(proof.note || "Open the links and the long breakdown for the evidence.") + '</p>' +
          (proofLinks.length ? '<ul class="brief-links">' + proofLinks.map(function (lk) { return '<li><a href="' + esc(lk.url) + '" target="_blank" rel="noopener"><span class="k">' + esc(lk.k) + '</span>' + esc(lk.t) + ICON.arrow + '</a></li>'; }).join("") + '</ul>' : '') +
        '</div>' +
        '<div class="brief-panel"><h3>Where it runs</h3><p class="brief-status">' + esc(deployment.status || "Not stated") + '</p><p><strong>' + esc(deployment.provider || "Runtime not stated") + '</strong><br>' + esc(deployment.runtime || "") + '</p><p>' + esc(deployment.note || "") + '</p></div>' +
        '<div class="brief-panel"><h3>How it works</h3><p>' + esc(architecture.summary || "Architecture is described in the detailed sections below.") + '</p>' +
          (components.length ? '<ul class="brief-list">' + components.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join("") + '</ul>' : '') +
        '</div>' +
      '</div>' +
      '<div class="brief-grid brief-grid-two">' +
        '<div class="brief-panel"><h3>Architecture trade-offs</h3>' + (tradeoffs.length ? '<ul class="brief-list">' + tradeoffs.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul>' : '<p>Trade-offs are recorded in the decision log below.</p>') + '</div>' +
        '<div class="brief-panel"><h3>PM judgement</h3><p><strong>Decision:</strong> ' + esc(pm.decision || "See the decision log below.") + '</p><p><strong>Next:</strong> ' + esc(pm.next || "Validate the next riskiest assumption.") + '</p></div>' +
      '</div>' +
      '<div class="brief-connect"><div><p class="eyebrow">PM contact</p><h3>Connect with Rishi</h3><p>Want to discuss the product decision, architecture or trade-off?</p></div><div class="brief-connect-links">' +
        '<a href="' + esc(P.person.linkedin) + '" target="_blank" rel="noopener">LinkedIn' + ICON.arrow + '</a>' +
        (P.person.github ? '<a href="' + esc(P.person.github) + '" target="_blank" rel="noopener">GitHub' + ICON.arrow + '</a>' : '') +
        '<a href="' + esc(P.person.resume) + '" target="_blank" rel="noopener">Résumé' + ICON.arrow + '</a>' +
        '<a href="contact.html">Contact' + ICON.arrow + '</a>' +
      '</div></div>' +
    '</section>';
  }

  function renderDetail() {
    var it = itemById(param("id"));

    if (!it) {
      document.title = "Not found — " + P.person.name;
      buildCrumbs([{ label: "Work", href: "work.html" }, { label: "Not found" }]);
      $("#detailBody").innerHTML = '<div class="wrap"><div class="empty">' +
        '<h3>That page does not exist</h3>' +
        '<p>The link may be out of date. Browse <a href="work.html">all work</a> or start from the <a href="index.html">home page</a>.</p>' +
        '</div></div>';
      return;
    }

    document.title = it.org + " — " + it.title + " — " + P.person.name;
    var c = catBySlug(it.category);
    buildCrumbs([
      { label: "Work", href: "work.html" },
      { label: c.name, href: catHref(c.slug) },
      { label: it.org }
    ]);

    /* neighbours within the same category, for prev/next */
    var sibs = itemsIn(it.category);
    var idx  = sibs.findIndex(function (x) { return x.id === it.id; });
    var prev = idx > 0 ? sibs[idx - 1] : null;
    var next = idx < sibs.length - 1 ? sibs[idx + 1] : null;

    var sections = sectionsHTML(it.sections);

    $("#detailBody").innerHTML =
      '<section class="detail-hero"><div class="wrap">' +
        '<div class="detail-meta">' +
          '<span class="org">' + esc(it.org) + '</span>' +
          '<span>' + esc(it.industry) + '</span>' +
          '<span>' + esc(it.year) + '</span>' +
          '<span>' + esc(it.status) + '</span>' +
        '</div>' +
        '<h1>' + esc(it.title) + '</h1>' +
        '<p class="detail-tagline">' + esc(it.tagline) + '</p>' +
        '<p class="detail-sum">' + esc(it.summary) + '</p>' +
      '</div></section>' +

      '<section class="section tight"><div class="wrap"><div class="detail-body">' +
        '<div class="detail-main">' +
          briefDetailHTML(it) +
          (it.gate ?
            '<section><h2>The decision gate</h2>' +
              '<div class="gate">' +
                '<p class="gate-label">Where the system stops deciding</p>' +
                '<p class="gate-rule">' + esc(it.gate.rule) + '</p>' +
                '<div class="gate-rail"></div>' +
                '<div class="gate-outcomes">' +
                  '<div class="gate-pass"><span class="k">Passes the gate</span>' + esc(it.gate.pass) + '</div>' +
                  '<div class="gate-fail"><span class="k">Stopped at the gate</span>' + esc(it.gate.fail) + '</div>' +
                '</div>' +
              '</div>' +
            '</section>' : '') +
          sections +
          '<div class="pager">' +
            (prev ? '<a href="breakdown.html?id=' + prev.id + '"><span class="k">' + ICON.back + ' Previous in ' + esc(c.name) + '</span><strong>' + esc(prev.org) + ' — ' + esc(prev.title) + '</strong></a>' : '<span class="spacer"></span>') +
            (next ? '<a class="next" href="breakdown.html?id=' + next.id + '"><span class="k">Next in ' + esc(c.name) + ' ' + ICON.arrow + '</span><strong>' + esc(next.org) + ' — ' + esc(next.title) + '</strong></a>' : '<span class="spacer"></span>') +
          '</div>' +
        '</div>' +

        '<aside class="detail-side">' +
          '<div class="side-box"><h4>At a glance</h4><ul class="side-stats">' +
            it.stats.map(function (s) { return '<li><span>' + esc(s.l) + '</span><b>' + esc(s.v) + '</b></li>'; }).join("") +
            '<li><span>Effort to ship</span><b>' + esc(it.effortLabel) + '</b></li>' +
          '</ul></div>' +
          /* Source repo. Private repos render as plain text, because a link
             to a private repo is a 404 for everyone but me. Flip `public`
             to true in data.js and it becomes a real link. */
          (it.repo ?
            '<div class="side-box"><h4>Source</h4><ul class="side-links">' +
              '<li>' + (it.repo.public
                ? '<a href="' + esc(it.repo.url) + '" target="_blank" rel="noopener"><span class="k">GitHub</span>' + esc(it.repo.name) + '</a>'
                : '<span class="side-flat"><span class="k">GitHub · private repo</span>' + esc(it.repo.name) + '</span>') +
              '</li>' +
              (it.repo.note ? '<li><span class="side-flat"><span class="k">Note</span>' + esc(it.repo.note) + '</span></li>' : '') +
            '</ul></div>' : '') +
          (it.links && it.links.length ?
            '<div class="side-box"><h4>See it</h4><ul class="side-links">' +
              it.links.map(function (lk) {
                return '<li><a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' +
                  '<span class="k">' + esc(lk.k) + '</span>' + esc(lk.t) + '</a></li>';
              }).join("") +
            '</ul></div>' : '') +
          '<div class="side-box"><h4>Tagged</h4><ul class="tags" style="margin:0">' +
            it.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") +
          '</ul></div>' +
          '<div class="side-box"><h4>Related work</h4><ul class="side-links">' +
            it.related.map(function (rid) {
              var r = itemById(rid);
              if (!r) return "";
              return '<li><a href="breakdown.html?id=' + r.id + '"><span class="k">' + esc(r.org) + '</span>' + esc(r.title) + '</a></li>';
            }).join("") +
            '<li><a href="' + catHref(c.slug) + '"><span class="k">Category</span>All ' + esc(c.name) + '</a></li>' +
          '</ul></div>' +
        '</aside>' +
      '</div></div></section>' +
      ctaBand();
  }

  /* =============================================================
     PAGE: SEARCH
     ============================================================= */
  function searchIndex() {
    var idx = [];

    workItems().forEach(function (it) {
      var brief = briefFor(it);
      var text = [it.title, it.org, it.tagline, it.summary, it.industry, it.status]
        .concat(it.tags)
        .concat(it.gate ? [it.gate.rule, it.gate.pass, it.gate.fail] : [])
        .concat(brief.problem || "")
        .concat(brief.solution || "")
        .concat(brief.architecture ? [brief.architecture.summary].concat(brief.architecture.components || []) : [])
        .concat(brief.tradeoffs || [])
        .concat(brief.pm ? [brief.pm.decision, brief.pm.next] : [])
        .concat(it.sections.map(function (s) {
          var b;
          if (s.type === "table")       b = s.head.join(" ") + " " + s.body.map(function (r) { return r.join(" "); }).join(" ");
          else if (s.type === "figure") b = s.body.map(function (f) { return f.name + " " + f.cap; }).join(" ");
          else                          b = s.body.join(" ");
          return s.h + " " + b;
        }))
        .join(" ")
        .replace(/<[^>]+>/g, " ");
      idx.push({ kind: catName(it.category), title: it.org + " — " + it.title, blurb: it.summary,
                 href: "breakdown.html?id=" + it.id, text: text });
    });

    P.categories.forEach(function (c) {
      idx.push({ kind: "Category", title: c.name, blurb: c.blurb,
                 href: catHref(c.slug), text: c.name + " " + c.blurb });
    });

    P.experience.forEach(function (e) {
      idx.push({ kind: "Experience", title: e.role + " · " + e.org, blurb: e.points[0],
                 href: "about.html#experience", text: [e.role, e.org, e.place, e.when].concat(e.points).join(" ") });
    });

    P.skills.forEach(function (s) {
      idx.push({ kind: "Skills", title: s.group, blurb: s.items.join(" · "),
                 href: "about.html#skills", text: s.group + " " + s.items.join(" ") });
    });

    P.education.forEach(function (e) {
      idx.push({ kind: "Education", title: e.title, blurb: e.org,
                 href: "about.html#education", text: [e.title, e.org, e.when, e.note].join(" ") });
    });

    allPosts().forEach(function (p) {
      var body = (p.sections || []).map(function (s) {
        var b;
        if (s.type === "table")       b = s.head.join(" ") + " " + s.body.map(function (r) { return r.join(" "); }).join(" ");
        else if (s.type === "figure") b = s.body.map(function (f) { return f.name + " " + f.cap; }).join(" ");
        else                          b = s.body.join(" ");
        return (s.h || "") + " " + b;
      }).join(" ");
      idx.push({ kind: "Blog", title: p.title, blurb: p.summary,
                 href: postHref(p),
                 text: [p.title, p.summary, (p.tags || []).join(" "), body].join(" ").replace(/<[^>]+>/g, " ") });
    });

    idx.push({ kind: "Page", title: "Blog", blurb: "Build notes, decision logs and corrections.",
               href: "blog.html", text: "blog writing notes posts articles journal" });

    idx.push({ kind: "Page", title: "Contact", blurb: "Email, phone, LinkedIn and résumé.",
               href: "contact.html", text: "contact email phone linkedin resume hire available remote" });

    return idx;
  }

  function renderSearch() {
    var idx = searchIndex();
    var input = $("#q");
    var out = $("#searchOut");
    var initial = param("q");

    function highlight(str, terms) {
      var safe = esc(str);
      terms.forEach(function (t) {
        if (t.length < 2) return;
        safe = safe.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>");
      });
      return safe;
    }

    function run(q) {
      q = (q || "").trim();
      if (!q) {
        out.innerHTML = '<p class="result-count">Type to search across every page — breakdowns, agents, experience and skills.</p>' +
          '<div class="suggest"><span>Try</span>' +
          ["evals", "guardrail", "pricing", "shelf life", "concept drift", "Fincantieri", "autonomy"]
            .map(function (s) { return '<button class="chip" data-s="' + s + '">' + s + '</button>'; }).join("") +
          '</div>';
        $$("[data-s]", out).forEach(function (b) {
          b.addEventListener("click", function () { input.value = b.dataset.s; run(b.dataset.s); input.focus(); });
        });
        return;
      }

      var terms = q.toLowerCase().split(/\s+/);
      var hits = idx.map(function (r) {
        var hay = (r.title + " " + r.blurb + " " + r.text).toLowerCase();
        var score = 0;
        terms.forEach(function (t) {
          if (r.title.toLowerCase().indexOf(t) > -1) score += 10;
          if (r.blurb.toLowerCase().indexOf(t) > -1) score += 4;
          var m = hay.split(t).length - 1;
          score += Math.min(m, 6);
        });
        return { r: r, score: score };
      }).filter(function (x) { return x.score > 0; })
        .sort(function (a, b) { return b.score - a.score; });

      history.replaceState(null, "", "search.html?q=" + encodeURIComponent(q));

      if (!hits.length) {
        out.innerHTML = '<div class="empty"><h3>No matches for “' + esc(q) + '”</h3>' +
          '<p>Try a broader word — <em>evals</em>, <em>pricing</em>, <em>drift</em> — or browse <a href="work.html">all work</a>.</p></div>';
        return;
      }

      out.innerHTML = '<p class="result-count"><b>' + hits.length + '</b> ' +
        (hits.length === 1 ? 'result' : 'results') + ' for “' + esc(q) + '”</p>' +
        '<ul class="res-list">' + hits.map(function (h) {
          return '<li><a class="res" href="' + h.r.href + '">' +
            '<p class="k">' + esc(h.r.kind) + '</p>' +
            '<h3>' + highlight(h.r.title, terms) + '</h3>' +
            '<p>' + highlight(h.r.blurb, terms) + '</p></a></li>';
        }).join("") + '</ul>';
    }

    var t;
    input.addEventListener("input", function () {
      clearTimeout(t);
      var v = this.value;
      t = setTimeout(function () { run(v); }, 140);
    });
    input.value = initial;
    run(initial);
    if (!initial) input.focus();
  }

  /* =============================================================
     PAGE: ABOUT
     ============================================================= */
  /* The four jump targets in the About page side rail. `Certificates`
     points at the full-width certificate ring, which sits outside the
     about grid — hence a plain id rather than a section inside it. */
  var ABOUT_NAV = [
    { id: "skills",       label: "Skills" },
    { id: "certificates", label: "Certificates" },
    { id: "experience",   label: "Experience" }
  ];

  function aboutNavHTML() {
    return '<nav class="about-nav" aria-label="On this page">' +
      '<p class="about-nav-h">On this page</p>' +
      '<ul>' +
        ABOUT_NAV.map(function (n) {
          return '<li><a href="#' + n.id + '" data-spy="' + n.id + '">' + n.label + '</a></li>';
        }).join("") +
      '</ul>' +
    '</nav>';
  }

  /* Scrollspy. Marks the link for whichever section currently owns the
     top third of the viewport, so the rail always answers "where am I"
     rather than only "where could I go". */
  function wireAboutSpy() {
    var links = [].slice.call(document.querySelectorAll(".about-nav a"));
    if (!links.length) return;

    var targets = ABOUT_NAV.map(function (n) { return document.getElementById(n.id); });

    function mark() {
      var line = window.scrollY + window.innerHeight * 0.33;
      var current = null;
      targets.forEach(function (t, k) {
        if (t && t.getBoundingClientRect().top + window.scrollY <= line) current = ABOUT_NAV[k].id;
      });
      links.forEach(function (a) {
        a.classList.toggle("on", a.getAttribute("data-spy") === current);
      });
    }

    mark();
    window.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", mark);
  }

  function renderAbout() {
    var p = P.person;

    $("#aboutBody").innerHTML =
      '<div class="wrap"><div class="about-grid">' +
        '<div class="about-side">' +
          '<div class="about-photo">' +
            '<img src="' + p.photo + '" alt="' + esc(p.name) + ', ' + esc(p.role) + '">' +
          '</div>' +
          aboutNavHTML() +
        '</div>' +
        '<div>' +
          '<section style="margin-bottom:3rem">' +
            '<p class="eyebrow">About</p>' +
            p.tribute.map(function (t) {
              return '<p style="font-size:1.12rem;color:#c3d2e4;margin-bottom:1em">' + esc(t) + '</p>';
            }).join("") +
          '</section>' +

          '<section id="skills" style="margin-bottom:3rem">' +
            '<p class="eyebrow">Skills</p><h2>What I am hired for</h2>' +
            skillsHTML() +
          '</section>' +

          '<section id="education" style="margin-bottom:3rem">' +
            '<p class="eyebrow">Education & learning</p><h2>Where the grounding came from</h2>' +
            '<div class="timeline timeline-edu">' + P.education.map(function (e) {
              return '<div class="tl-item' + (e.inProgress ? ' in-progress' : '') + '">' +
                '<p class="tl-when">' + esc(e.when) + '</p>' +
                '<h3>' + esc(e.title) + '</h3>' +
                '<p class="tl-org">' + esc(e.org) + '</p>' +
                (e.note ? '<p style="font-size:.93rem">' + esc(e.note) + '</p>' : '') +
                progressRailHTML(e) +
              '</div>';
            }).join("") + '</div>' +
          '</section>' +

          /* Work history sits last on purpose: the AI proof and the current
             learning lead, and the nine years support them rather than
             introduce them. Moved below skills and education 2026-08-12. */
          '<section id="experience">' +
            '<p class="eyebrow">Experience</p><h2>Where the judgement came from</h2>' +
            '<div class="timeline">' + P.experience.map(function (e) {
              return '<div class="tl-item">' +
                '<p class="tl-when">' + esc(e.when) + '</p>' +
                '<h3>' + esc(e.role) + '</h3>' +
                '<p class="tl-org">' + esc(e.org) + ' · ' + esc(e.place) + '</p>' +
                '<ul>' + e.points.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul>' +
              '</div>';
            }).join("") + '</div>' +
          '</section>' +
        '</div>' +
      '</div></div>';
  }

  /* =============================================================
     CERTIFICATE RAIL

     A horizontal conveyor of the Coursera certificates. Three things
     make it readable rather than just decorative:

       1. Pause on hover — hovering (or tabbing into) the rail stops
          the travel, so a card can be read without chasing it.
       2. Counter-rotation — every card is laid on the rail at a
          slight tilt, so a certificate would sit off-square. On
          hover the inner layer rotates backward by exactly the same
          angle, cancelling the tilt so the certificate reads level.
       3. Z-index elevation — the hovered card is lifted above its
          neighbours so the zoom is not clipped by them.

     The tilt is the only per-card value, passed in as --cert-a and
     used twice: once to lay the card down, once to undo it.

     The list is emitted twice. The track travels exactly half its
     own width, so the second copy is sitting where the first began
     when the animation restarts and the loop has no seam. The copy
     is aria-hidden, or a screen reader would read all nine twice.
     ============================================================= */

  /* Fixed tilts rather than random ones: the pattern repeats every
     five cards, so the rail looks scattered but renders identically
     on every load. */
  var CERT_TILT = [-2.6, 1.8, -1.2, 2.4, -2];

  function certCardHTML(c, i) {
    var url = "https://coursera.org/verify/" + c.verify;

    return '<div class="cert-node" style="--cert-a:' + CERT_TILT[i % CERT_TILT.length] + 'deg">' +
      '<div class="cert-upright">' +
        '<article class="cert-card">' +
          '<a class="cert-shot" href="' + esc(c.img) + '" target="_blank" rel="noopener" ' +
             'aria-label="Open the full certificate for ' + esc(c.title) + '">' +
            '<img src="' + esc(c.thumb || c.img) + '" width="560" height="433" ' +
                 'loading="lazy" decoding="async" ' +
                 'alt="Coursera certificate: ' + esc(c.title) + ', issued by ' + esc(c.org) + '">' +
          '</a>' +
          '<div class="cert-meta">' +
            '<p class="cert-track-label">' + esc(c.track) + '</p>' +
            '<h3>' + esc(c.title) + '</h3>' +
            '<p class="cert-issuer">' + esc(c.org) + ' · ' + esc(c.when) + '</p>' +
            '<a class="cert-verify" href="' + url + '" target="_blank" rel="noopener">' +
              'Verify ' + esc(c.verify) +
            '</a>' +
          '</div>' +
        '</article>' +
      '</div>' +
    '</div>';
  }

  function renderCertificates() {
    var host = $("#certificates");
    if (!host || !P.certificates || !P.certificates.length) return;

    var list = P.certificates;
    var cards = list.map(certCardHTML).join("");

    host.innerHTML =
      /* The rail runs the full width of the viewport
       and fades out at both edges, so it reads as continuing rather
       than starting and stopping at the column. */
    '<div class="cert-rail">' +
      '<div class="cert-track">' +
        cards +
        '<div class="cert-loop" aria-hidden="true">' + cards + '</div>' +
      '</div>' +
    '</div>';
  }

  /* =============================================================
     SKILLS BLOCK

     Three bands, in the order a hiring manager reads them:
       1. what he is hired for      — cyan-ruled cards
       2. supporting craft          — plain chips
       3. tools, split use / learn  — side by side, dashed for learning
     Then the current course, on the site's own rail device.
     ============================================================= */
  function chips(items, cls) {
    return '<ul class="tags' + (cls ? " " + cls : "") + '">' +
      items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
  }

  function groupsIn(tier) {
    return P.skills.filter(function (s) { return s.tier === tier; });
  }

  /* Progress rail for a course in progress. Lives on the education
     timeline entry — the course is shown once, in the record, not
     duplicated as its own card. */
  function progressRailHTML(e) {
    if (typeof e.progress !== "number") return "";
    var pct = Math.max(0, Math.min(100, e.progress));
    var state = e.progressState === "stopped" ? "complete · stopped" : "complete · in progress";
    return '<div class="learn-progress">' +
      '<div class="learn-rail" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" ' +
           'aria-label="' + esc(e.title) + ' progress">' +
        '<span class="learn-rail-fill" style="width:' + pct + '%"></span>' +
        '<span class="learn-rail-marker" style="left:' + pct + '%"></span>' +
      '</div>' +
      '<p class="learn-pct"><strong>' + pct + '%</strong> ' + state + '</p>' +
    '</div>';
  }

  function skillsHTML() {
    var out = "";

    /* 1 — the hire-for band */
    out += '<div class="skill-cards">' +
      groupsIn("hire").map(function (s) {
        return '<div class="skill-card">' +
          (s.hideGroupLabel ? '' : '<h4>' + esc(s.group) + '</h4>') +
          chips(s.items, "tags-bright") +
        '</div>';
      }).join("") +
    '</div>';

    /* 2 — supporting craft */
    out += '<div class="skill-craft">' +
      groupsIn("craft").map(function (s) {
        return '<div class="skill-block"><h4>' + esc(s.group) + '</h4>' + chips(s.items) + '</div>';
      }).join("") +
    '</div>';

    /* 3 — tools, use beside learning */
    var use = groupsIn("use")[0], learn = groupsIn("learn")[0];
    if (use || learn) {
      out += '<div class="tool-split">' +
        (use   ? '<div class="skill-block"><h4>' + esc(use.group) + '</h4>' + chips(use.items) + '</div>' : '') +
        (learn ? '<div class="skill-block"><h4 class="k-learn">' + esc(learn.group) + '</h4>' + chips(learn.items, "tags-learn") + '</div>' : '') +
      '</div>';
    }

    return out;
  }

  /* =============================================================
     PAGE: CONTACT
     ============================================================= */
  function renderContact() {
    var p = P.person;

    /* Accepts the list, or a bare string from the older single-post field.
       Blank entries are dropped so a commented-out line cannot leave a gap. */
    var embeds = (p.linkedinEmbeds || (p.linkedinEmbed ? [p.linkedinEmbed] : []))
      .filter(function (s) { return s; })
      /* Newest first, so slicing keeps the latest four. Rishi asked for four on 2026-12-08. */
      .slice(0, 4);

    $("#contactBody").innerHTML = '<div class="wrap"><div class="contact-grid">' +
      '<div>' +
        '<p class="eyebrow">Get in touch</p>' +
        '<h2 style="max-width:16ch">The fastest route is email</h2>' +
        '<p>I read everything. If you are hiring an agentic AI product manager, or you want a second pair of eyes on an agent design, an eval suite or an autonomy boundary, say what the problem is and I will tell you honestly whether I am the right person for it.</p>' +
      '</div>' +
      '<div>' +
        '<ul class="contact-list">' +
          '<li><a href="mailto:' + p.email + '">' + ICON.mail + '<span><span class="k">Email</span><span class="v">' + esc(p.email) + '</span></span></a></li>' +
          '<li><a href="tel:' + p.phone.replace(/\s/g, "") + '">' + ICON.phone + '<span><span class="k">Phone</span><span class="v">' + esc(p.phone) + '</span></span></a></li>' +
          '<li><a href="' + p.linkedin + '" target="_blank" rel="noopener">' + ICON.li + '<span><span class="k">LinkedIn</span><span class="v">imrishirich93</span></span></a></li>' +
          (p.x ? '<li><a href="' + p.x + '" target="_blank" rel="noopener">' + ICON.x + '<span><span class="k">X</span><span class="v">' + esc(xHandle(p.x)) + '</span></span></a></li>' : '') +
          (p.github ? '<li><a href="' + p.github + '" target="_blank" rel="noopener">' + ICON.gh + '<span><span class="k">GitHub</span><span class="v">' + esc(ghHandle(p.github)) + '</span></span></a></li>' : '') +
          '<li><div class="row">' + ICON.loc + '<span><span class="k">Location</span><span class="v">' + esc(p.location) + '</span></span></div></li>' +
        '</ul>' +
        '<div class="hero-cta" style="margin-top:1.6rem">' +
          '<a class="btn btn-primary" href="mailto:' + p.email + '">' + ICON.mail + 'Start an email</a>' +
          '<a class="btn" href="work.html">Browse the work</a>' +
        '</div>' +
      '</div>' +
    '</div>' +

    /* Featured posts. Omitted entirely when linkedinEmbeds is empty. */
    (embeds.length
      ? '<section class="social-embed">' +
          '<p class="eyebrow">On LinkedIn</p>' +
          '<h2 class="social-embed-h">' +
            (embeds.length > 1 ? "Recent posts" : "Most recent post") +
          '</h2>' +
          '<div class="embed-grid">' +
            embeds.map(function (src, i) {
              return '<div class="embed-frame">' +
                '<iframe src="' + esc(src) + '" ' +
                  'title="Recent LinkedIn post ' + (i + 1) + ' by ' + esc(p.name) + '" ' +
                  'loading="lazy" allowfullscreen></iframe>' +
              '</div>';
            }).join("") +
          '</div>' +
          '<p class="embed-note">Loaded directly from LinkedIn, so ' +
            (embeds.length > 1
              ? "they need a connection and follow their cookie rules. "
              : "it needs a connection and follows their cookie rules. ") +
            '<a href="' + p.linkedin + '" target="_blank" rel="noopener">See the full profile</a>.</p>' +
        '</section>'
      : '') +
    '</div>';
  }

  /* =============================================================
     scroll reveal
     ============================================================= */
  function initReveal() {
    var els = $$(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* =============================================================
     BOOT
     ============================================================= */
  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.dataset.page;
    buildHeader(page);

    var crumbs = {
      work:       [{ label: "Work" }],
      blog:       [{ label: "Blog" }],
      about:      [{ label: "About" }],
      contact:    [{ label: "Contact" }],
      search:     [{ label: "Search" }]
    };
    if (crumbs[page]) buildCrumbs(crumbs[page]);

    if (page === "home")       renderHome();
    if (page === "work")       renderWork();
    if (page === "breakdown")  renderDetail();       // builds its own crumbs
    if (page === "blog")       renderBlog();
    if (page === "post")       renderPost();         // builds its own crumbs
    if (page === "search")     renderSearch();
    if (page === "about")    { renderAbout(); renderCertificates(); wireAboutSpy(); }
    if (page === "contact")    renderContact();

    buildFooter();
    initReveal();
  });
})();
