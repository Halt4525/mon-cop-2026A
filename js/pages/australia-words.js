/* 難しい言葉をタップすると説明（キーワード欄）が開く仕組み。オーストラリア深掘りのページだけで使う。
   言葉と説明は data/aus_terms.json（原稿は 128語の一覧と説明）。 */
(function () {
  var D = null, byId = {}, form = {}, rx = null, uid = 0;
  var esc = function (s) { return MUN.esc(s); };
  var CJKSKIP = "a,button,h1,h2,h3,nav,summary,sup,figure,svg,script,style,video,.xref,.aus-src,.aus-fig,.aus-no,.kw,.kwp";

  function init(d) {
    D = d;
    d.terms.forEach(function (t) { byId[t.id] = t; t.f.forEach(function (f) { form[f] = t.id; }); });
    d.block.forEach(function (b) { if (!form[b]) form[b] = ""; });
    var keys = Object.keys(form).sort(function (a, b) { return b.length - a.length; });
    rx = new RegExp(keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"); }).join("|"), "g");
  }

  /* 1つの文字列から、印を付ける所を順に返す。英字の言葉は別の言葉の一部なら飛ばす */
  function hits(t) {
    var out = [], m;
    rx.lastIndex = 0;
    while ((m = rx.exec(t))) {
      var k = m[0], s = m.index, e = s + k.length, id = form[k];
      if ((/^[A-Za-z0-9]/.test(k) && s && /[A-Za-z0-9]/.test(t.charAt(s - 1)) && id !== "mw") ||
          (/[A-Za-z]$/.test(k) && /[A-Za-z]/.test(t.charAt(e)))) { rx.lastIndex = s + 1; continue; }
      if (id) out.push([s, e, id]);
    }
    return out;
  }

  /* root の中の文に印を付ける。見出し（h2）や枠ごとに、同じ言葉は最初の1回だけ */
  function mark(root, item) {
    if (!D || !root) return;
    var over = (item && D.over[item]) || {}, seen = {}, box = null, nodes = [];
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n = w.currentNode;
    function next(skip) {
      if (!skip) return w.nextNode();
      var x = w.currentNode;
      while (x && x !== root) { if (w.nextSibling()) return w.currentNode; x = w.parentNode(); }
      return null;
    }
    n = w.nextNode();
    while (n) {
      if (n.nodeType === 1) {
        if (n.tagName === "H2" || n.tagName === "H3") seen = {};
        if (n.matches(CJKSKIP)) { n = next(true); continue; }
      } else if (n.nodeValue.trim()) {
        var b = n.parentNode.closest(".aus-lead,.aus-use,.aus-note,.aus-chintro,.box");
        if (b !== box) { box = b; seen = {}; }
        var hs = hits(n.nodeValue).filter(function (h) {
          h[2] = over[h[2]] || h[2];
          if (seen[h[2]]) return false;
          return (seen[h[2]] = true);
        });
        if (hs.length) nodes.push([n, hs]);
      }
      n = w.nextNode();
    }
    nodes.forEach(function (x) {
      var t = x[0].nodeValue, f = document.createDocumentFragment(), p = 0;
      x[1].forEach(function (h) {
        if (h[0] > p) f.appendChild(document.createTextNode(t.slice(p, h[0])));
        var s = document.createElement("span");
        s.className = "kw"; s.textContent = t.slice(h[0], h[1]);
        s.setAttribute("role", "button"); s.setAttribute("tabindex", "0");
        s.setAttribute("data-w", h[2]); s.setAttribute("aria-haspopup", "dialog"); s.setAttribute("aria-expanded", "false");
        f.appendChild(s); p = h[1];
      });
      if (p < t.length) f.appendChild(document.createTextNode(t.slice(p)));
      x[0].parentNode.replaceChild(f, x[0]);
    });
  }

  /* ---- キーワード欄 ---- */
  var pop = null, from = null, trail = [], now = "";
  var small = function () { return window.innerWidth <= 600; };
  function build() {
    pop = document.createElement("div");
    pop.className = "kwp no-print"; pop.hidden = true;
    pop.setAttribute("role", "dialog"); pop.setAttribute("aria-labelledby", "kwp-t");
    document.body.appendChild(pop);
    pop.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var fs = pop.querySelectorAll("a[href],button,.kw"), first = fs[0], last = fs[fs.length - 1], a = document.activeElement;
      if ((!e.shiftKey && a === last) || (e.shiftKey && (a === first || a === pop.querySelector("h2")))) { e.preventDefault(); close(true); }
    });
  }
  function srcHTML(t) {
    return t.s.map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + "</a></li>"; }).join("");
  }
  function oText(o) { return esc(o).replace(/※アウトオブアジェンダ([①②③④⑤])/g, '<a class="ooa" href="basics.html#ooa">※アウトオブアジェンダ$1</a>'); }
  function itemLinks(t, cur) {
    return t.i.filter(function (i) { return i !== cur; }).map(function (i) {
      var x = API.item && API.item(i); return x ? '<li><a href="#' + i + '">' + esc((x.book === "別冊" ? "COP28 " : "項目 ") + x.no + "　" + x.t) + "</a></li>" : "";
    }).join("");
  }
  function body(t, cur) {
    var li = itemLinks(t, cur);
    return '<p class="kwp-m">' + esc(t.m) + "</p><h3>会議で大事な理由</h3><p>" + esc(t.w) + "</p>" +
      (t.o ? '<p class="kwp-o">' + oText(t.o) + "</p>" : "") +
      (li ? "<h3>くわしく読める項目</h3><ul>" + li + "</ul>" : "") +
      '<h3>出典</h3><ul class="kwp-s">' + srcHTML(t) + "</ul>";
  }
  function show(id) {
    var t = byId[id], cur = decodeURIComponent(location.hash.slice(1));
    now = id;
    pop.innerHTML = '<div class="kwp-h"><div><span class="kwp-c">' + esc(D.cats[t.c]) + '</span><h2 id="kwp-t" tabindex="-1">' + esc(t.n) + "</h2>" +
      (t.en ? '<span class="kwp-e" lang="en">' + esc(t.en) + "</span>" : "") + '</div><button type="button" class="kwp-x" aria-label="説明を閉じる">✕</button></div>' +
      '<div class="kwp-b">' + (trail.length ? '<button type="button" class="btn kwp-back">← ' + esc(byId[trail[trail.length - 1]].n) + "に戻る</button>" : "") +
      body(t, cur) + '<p class="kwp-l"><a href="#t-' + id + '">用語の一覧で見る</a></p></div>';
    mark(pop.querySelector(".kwp-b"));
    pop.querySelectorAll('.kw[data-w="' + id + '"]').forEach(function (k) { k.replaceWith(k.textContent); });
    pop.querySelectorAll(".kwp-m,.kwp-b p").forEach(function (p) { p.normalize(); });
    pop.querySelector(".kwp-x").addEventListener("click", function () { close(true); });
    var bk = pop.querySelector(".kwp-back");
    if (bk) bk.addEventListener("click", function () { show(trail.pop()); pop.querySelector("h2").focus({ preventScroll: true }); });
    pop.querySelector(".kwp-b").scrollTop = 0;
    place();
  }
  /* パソコンは言葉のすぐ下（入らなければ上）、スマホは画面の下から */
  function place() {
    if (!pop || pop.hidden || !from) return;
    pop.style.cssText = "";
    if (small()) return;
    var r = from.getClientRects()[0] || from.getBoundingClientRect(), H = window.innerHeight, W = document.documentElement.clientWidth, top = 70, g = 8;
    var below = H - r.bottom - g * 2, above = r.top - top - g, h = pop.offsetHeight;
    var down = h <= below || below >= above;
    pop.style.maxHeight = Math.max(180, Math.min(down ? below : above, 520)) + "px";
    h = pop.offsetHeight;
    pop.style.left = Math.max(12, Math.min(r.left - 12, W - pop.offsetWidth - 12)) + "px";
    pop.style.top = Math.max(top, down ? Math.min(r.bottom + g, H - h - g) : r.top - g - h) + "px";
  }
  function open(el, key) {
    if (!pop) build();
    if (from) from.setAttribute("aria-expanded", "false");
    from = el; trail = [];
    from.setAttribute("aria-expanded", "true");
    pop.hidden = false;
    show(el.getAttribute("data-w"));
    if (small()) { /* 下の欄に隠れる言葉は、見える所まで少しだけ動かす */
      var r = el.getBoundingClientRect(), lim = window.innerHeight - pop.offsetHeight - 16;
      if (r.bottom > lim) window.scrollBy({ top: Math.min(r.bottom - lim, r.top - 76), behavior: "instant" });
    }
    pop.querySelector("h2").focus({ preventScroll: true });
    pop.classList.toggle("bykey", !!key);
  }
  function close(back) {
    if (!pop || pop.hidden) return;
    pop.hidden = true; now = ""; trail = [];
    if (from) { from.setAttribute("aria-expanded", "false"); if (back && document.contains(from)) from.focus({ preventScroll: true }); }
    from = null;
  }
  function act(el, key) {
    var id = el.getAttribute("data-w");
    if (!byId[id]) return;
    if (pop && pop.contains(el)) { trail.push(now); show(id); pop.querySelector("h2").focus({ preventScroll: true }); return; }
    if (from === el) { close(true); return; }
    open(el, key);
  }
  document.addEventListener("click", function (e) {
    var k = e.target.closest && e.target.closest(".kw");
    if (k) { e.preventDefault(); act(k); return; }
    if (pop && !pop.hidden && document.contains(e.target) && !pop.contains(e.target)) close(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && pop && !pop.hidden) { e.preventDefault(); close(true); return; }
    var k = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(".kw");
    if (k) { e.preventDefault(); act(k, true); }
  });
  window.addEventListener("hashchange", function () { close(false); });
  window.addEventListener("resize", place);
  var tick = false;
  window.addEventListener("scroll", function () {
    if (tick || !from || small()) return;
    tick = true;
    requestAnimationFrame(function () {
      tick = false; if (!from) return;
      var r = from.getBoundingClientRect();
      if (r.bottom < 60 || r.top > window.innerHeight) close(false); else place();
    });
  }, { passive: true });

  /* ---- 「用語」タブ ---- */
  function listHTML(abbr) {
    var h = '<section id="words"><p>本文で<span class="kw-sample">点線の下線</span>が付いた言葉をタップすると、ここと同じ説明がその場で開きます。</p>' +
      '<p><input class="gq" id="wq" type="search" placeholder="用語・略語をさがす" aria-label="用語と略語をさがす"></p>' +
      '<div class="filters"><div class="row"><button type="button" data-cat="" aria-pressed="true">すべて（' + D.terms.length + "語）</button>" + D.cats.map(function (c, i) {
        return '<button type="button" data-cat="' + i + '" aria-pressed="false">' + esc(c) + "</button>";
      }).join("") + '</div></div><p class="muted small" id="wn" role="status"></p>';
    D.cats.forEach(function (c, i) {
      h += '<div class="kwl" data-cat="' + i + '"><h2>' + esc(c) + "</h2>" + D.terms.filter(function (t) { return t.c === i; }).map(function (t) {
        return '<details class="kwd" id="t-' + t.id + '"><summary><span><b>' + esc(t.n) + "</b>" + (t.en && t.en !== t.n ? ' <span class="kwp-e" lang="en">' + esc(t.en) + "</span>" : "") +
          '<span class="kwd-1">' + esc(t.m.split("。")[0]) + '。</span></span></summary><div class="kwp-b">' + body(t, "") + "</div></details>";
      }).join("") + "</div>";
    });
    var rest = abbr.map(function (a, i) { return [a, i + 1]; }).filter(function (x) { return !D.old["a-" + x[1]]; });
    h += '<div class="kwl" data-cat="x"><h2>そのほかの略語</h2><div class="gloss">' + rest.map(function (x) {
      return '<div class="box aus-w" id="a-' + x[1] + '"><b>' + x[0][0] + "</b><p>" + x[0][2] + '</p><span class="meta">' + x[0][1] + "</span></div>";
    }).join("") + "</div></div></section>";
    return h;
  }
  function wireList(root) {
    var q = root.querySelector("#wq"), cat = "", n = root.querySelector("#wn");
    var es = Array.prototype.map.call(root.querySelectorAll(".kwd,.aus-w"), function (e) {
      var t = byId[e.id.slice(2)];
      return [e, (e.textContent + " " + (t && e.classList.contains("kwd") ? t.f.join(" ") : "")).toLowerCase()];
    });
    function run() {
      var ws = q.value.toLowerCase().split(/[\s　]+/).filter(Boolean), c = 0;
      es.forEach(function (x) { x[0].hidden = !ws.every(function (w) { return x[1].indexOf(w) >= 0; }); });
      root.querySelectorAll(".kwl").forEach(function (g) {
        g.hidden = (cat !== "" && g.getAttribute("data-cat") !== cat) || !g.querySelector(".kwd:not([hidden]),.aus-w:not([hidden])");
        if (!g.hidden) c += g.querySelectorAll(".kwd:not([hidden]),.aus-w:not([hidden])").length;
      });
      n.textContent = ws.length || cat ? c + "語が見つかりました。" : "";
    }
    q.addEventListener("input", run);
    root.querySelectorAll("button[data-cat]").forEach(function (b) {
      b.addEventListener("click", function () {
        cat = b.getAttribute("data-cat");
        root.querySelectorAll("button[data-cat]").forEach(function (z) { z.setAttribute("aria-pressed", String(z === b)); });
        run();
      });
    });
  }

  var API = window.AUSW = {
    init: init, mark: mark, close: close, listHTML: listHTML, wireList: wireList, item: null,
    /* 前の用語集・略語一覧への番号つきリンク（#w-3 など）を、新しい一覧の言葉につなぐ */
    target: function (id) { var o = D && D.old[id]; return o ? "t-" + o : id; }
  };
})();
