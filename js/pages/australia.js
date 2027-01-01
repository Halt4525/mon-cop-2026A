/* オーストラリア深掘り：本冊50項目と、別冊「COP28での動き」20項目
   中身は data/aus_*.json（レポートの原稿から自動で作ったもの）。一覧だけ先に読み、項目の本文は開いたときに読む。 */
MUN.boot("australia", function () {
  var M = MUN, esc = M.esc, main = document.getElementById("main");
  var TABS = [["main", "本冊 50項目"], ["cop28", "COP28での動き 20項目"], ["cards", "会議カード"], ["words", "用語 128語"], ["movies", "動画"], ["guide", "読み方"]];
  var SHORT = {
    "本冊": [["まず読む", ["i35"], "全体像をつかむ"], ["論点① 1.5℃目標", ["i01", "i06", "i08", "i12", "i29", "i32", "i33"], ""], ["論点② ロス＆ダメージ", ["i20", "i26", "i27", "i42"], ""]],
    "別冊": [["まず読む4つ", ["c01", "c04", "c08", "c13"], ""]]
  };
  /* 画面での節の名前と順番（要点と会議での使い方を先に出す） */
  /* 会議カードの中の4つの切り替え。speech・draft・nego の中身は data/aus_speech.json */
  var SUB = [["cards", "交渉カード"], ["sheets", "当日に持つ4枚"], ["speech", "2分スピーチ"], ["draft", "成果文書の案"], ["nego", "国ごとの対応表"]];
  var ORDER = ["num", "aim", "back", "pre", "deep", "other", "part", "eval"];
  var state = { "本冊": { q: "", pick: "" }, "別冊": { q: "", pick: "" } };

  var W = window.AUSW;
  /* 言葉の説明が読めなくても、ページそのものは開けるようにする */
  var words = W ? M.loadJSON("aus_terms").then(function (d) { W.init(d); return true; }).catch(function () { return false; }) : Promise.resolve(false);
  return Promise.all([M.loadJSON("aus_index"), M.loadJSON("videos"), words, M.loadJSON("partner_index").catch(function () { return []; })]).then(function (r) {
    var idx = r[0], vids = r[1]["深掘り"] || [];
    /* 組む国ガイドへの入口（項目35「組みやすい国・ぶつかる国の整理」、交渉カード、国ごとの対応表に置く） */
    var partners = M.partnerLinks(r[3], "この国と組むには（組む国ガイド）");
    var all = [], byId = {}, chap = {};
    ["本冊", "別冊"].forEach(function (b) {
      idx[b].forEach(function (c) {
        chap[c.id] = { c: c, book: b };
        c.items.forEach(function (x) { byId[x.id] = { x: x, c: c, book: b, n: all.length }; all.push(x.id); });
      });
    });
    function mark(root, item) { if (W && r[2]) W.mark(root, item); }
    if (W) W.item = function (i) { var m = byId[i]; return m && { no: m.x.no, t: m.x.t, book: m.book }; };
    function videosOf(cid) { return vids.filter(function (v) { return (v["章"] || []).indexOf(cid) >= 0; }); }
    function videoWith(id) { return vids.filter(function (v) { return v["項目"] && v["項目"][id]; })[0]; }
    function sec(t) { var p = String(t).split(":"); return p.length === 2 ? (+p[0]) * 60 + (+p[1]) : 0; }

    function head(tab) {
      return '<h1 class="ptitle">オーストラリア深掘り</h1>' +
        '<p class="aus-intro">担当国オーストラリアの準備レポートを、項目ごとに読めるようにしたページです。各項目は「一言でいうと」と「会議でどう使うか」から始まります。</p>' +
        '<nav class="tabs aus-tabs" aria-label="オーストラリア深掘りの中の移動">' + TABS.filter(function (t) { return t[0] !== "movies" || vids.length; }).map(function (t) {
          return '<a href="#' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : "") + ">" + t[1] + "</a>";
        }).join("") + "</nav>";
    }
    function card(x) {
      return '<a class="aus-card" href="#' + x.id + '"><span class="aus-no">' + esc(x.no) + '</span><b>' + esc(x.t) + "</b><span class=\"aus-c-lead\">" + esc(x.lead) + "</span></a>";
    }
    function listHTML(book) {
      var st = state[book], ws = st.q.toLowerCase().split(/[\s　]+/).filter(Boolean);
      var pick = SHORT[book].filter(function (s) { return s[0] === st.pick; })[0], n = 0;
      var h = idx[book].map(function (c) {
        var its = c.items.filter(function (x) {
          if (pick && pick[1].indexOf(x.id) < 0) return false;
          var t = (x.no + " " + x.t + " " + x.lead).toLowerCase();
          return ws.every(function (w) { return t.indexOf(w) >= 0; });
        });
        if (!its.length) return "";
        n += its.length;
        var vs = videosOf(c.id);
        return '<section id="' + c.id + '" class="aus-ch"><h2><span class="aus-cn">' + esc(c.cn) + "</span> " + esc(c.t) + "</h2>" +
          (!ws.length && !pick && c.intro ? '<details class="aus-chd"><summary>この' + (book === "本冊" ? "章" : "部") + 'のねらい</summary><div class="aus-chintro">' + c.intro + "</div></details>" : "") +
          (vs.length && !ws.length && !pick ? "<p>" + vs.map(function (v, i) { return '<a class="btn" href="#v-' + esc(v.id) + '">この' + (book === "本冊" ? "章" : "部") + "の動画を見る（" + (vs.length > 1 ? ["前半", "後半"][i] + "・" : "") + esc(v["長さ"]) + "）</a>"; }).join(" ") + "</p>" : "") +
          '<div class="aus-list">' + its.map(card).join("") + "</div></section>";
      }).join("");
      return '<p class="muted small" role="status">' + (ws.length || pick ? n + "項目が見つかりました。" : "") + "</p>" +
        (h || '<p class="box">見つかりませんでした。別のことばで試すか、上の検索欄でサイト全体から探せます。</p>');
    }
    function listPage(book, tab) {
      var st = state[book];
      var h = head(tab);
      if (book === "別冊") h += '<p class="lead">2023年のCOP28で、オーストラリアの政府・州・企業・市民が何を発表し、どう評価されたか。会期中にオーストラリアが自分で発表したこと（誓約への参加や資金の発表など）は、会議の設定の日より前のものなら、発言の根拠に使えます。設定の日がわからないうちは、11月30日までのものだけで話せるようにしておくと安全です。会期末の成果文書（GSTの決定など）と、初日のロス＆ダメージ基金の運用開始の決定は、会議ではまだ決まっていないこととして扱います。基金は「設立はCOP27で合意済み。動かし方はこれから話す」と言います。</p>';
      h += '<div class="aus-find no-print"><input class="gq" id="ausq" type="search" value="' + esc(st.q) + '" placeholder="題と要点からしぼり込む" aria-label="項目をしぼり込む">' +
        '<div class="filters"><div class="row">' + SHORT[book].map(function (s) {
          return '<button type="button" data-pick="' + esc(s[0]) + '" aria-pressed="' + (st.pick === s[0]) + '">' + esc(s[0]) + "</button>";
        }).join("") + (book === "本冊" ? '<a class="btn" href="#cards">交渉カードを見る</a>' : '<a class="btn" href="#summary">総括を読む</a>') + "</div></div></div>";
      h += '<nav class="intoc" aria-label="' + (book === "本冊" ? "章" : "部") + 'へ移動"><b>' + (book === "本冊" ? "章" : "部") + "から選ぶ</b>" + idx[book].map(function (c) {
        return '<button type="button" class="jump" data-to="' + c.id + '">' + esc(c.cn + " " + c.t) + "</button>";
      }).join("") + "</nav>";
      h += '<div id="auslist">' + listHTML(book) + "</div>";
      main.innerHTML = h;
      var q = document.getElementById("ausq"), box = document.getElementById("auslist");
      q.addEventListener("input", function () { st.q = q.value; box.innerHTML = listHTML(book); mark(box); });
      main.querySelectorAll("[data-pick]").forEach(function (b) {
        b.addEventListener("click", function () {
          st.pick = st.pick === b.getAttribute("data-pick") ? "" : b.getAttribute("data-pick");
          main.querySelectorAll("[data-pick]").forEach(function (z) { z.setAttribute("aria-pressed", String(z.getAttribute("data-pick") === st.pick)); });
          box.innerHTML = listHTML(book); mark(box);
        });
      });
      main.querySelectorAll("[data-to]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (st.q || st.pick) { st.q = ""; st.pick = ""; q.value = ""; main.querySelectorAll("[data-pick]").forEach(function (z) { z.setAttribute("aria-pressed", "false"); }); box.innerHTML = listHTML(book); mark(box); }
          var el = document.getElementById(b.getAttribute("data-to")); if (el) el.scrollIntoView();
        });
      });
    }

    function itemPage(id) {
      var m = byId[id], c = m.c;
      return M.loadJSON("aus_" + c.id).then(function (d) {
        var x = d.items.filter(function (y) { return y.id === id; })[0];
        var secs = ORDER.reduce(function (a, k) { return a.concat(x.s.filter(function (s) { return s.k === k; })); }, []);
        var v = videoWith(id), at = v && v["項目"][id];
        var tab = m.book === "本冊" ? "main" : "cop28";
        var h = '<p class="aus-crumb"><a href="#' + tab + '">' + (m.book === "本冊" ? "本冊 50項目" : "COP28での動き 20項目") + '</a> ／ <a href="#' + c.id + '">' + esc(c.cn + " " + c.t) + "</a></p>";
        h += '<section id="' + id + '" class="aus-item"><h1 class="aus-h"><span class="aus-no">' + esc(x.no) + "</span><span>" + esc(x.t) + "</span></h1>";
        h += '<div class="aus-lead"><b class="lbl">一言でいうと</b><p>' + x.lead + "</p></div>";
        h += '<nav class="intoc no-print" aria-label="この項目の目次"><b>この項目の目次</b><button type="button" class="jump" data-to="s-use">会議でどう使うか</button>' +
          secs.map(function (s, i) { return s.t ? '<button type="button" class="jump" data-to="s-' + i + '">' + esc(s.t) + "</button>" : ""; }).join("") +
          '<button type="button" class="jump" data-to="s-src">出典</button></nav>';
        if (at) h += '<div class="aus-vid no-print"><button type="button" class="btn" id="ausvid" data-src="' + esc(v["動画ファイル"]) + '" data-at="' + sec(at) + '" data-poster="' + esc(v["サムネイル"]) + '">この項目を動画で見る（' + esc(at) + " から）</button></div>";
        h += '<div class="aus-use" id="s-use"><h2>会議でどう使うか</h2>' + x.use + "</div>";
        if (id === "i35") h += partners;
        h += secs.map(function (s, i) { return (s.t ? '<h2 id="s-' + i + '">' + esc(s.t) + "</h2>" : "") + s.h; }).join("");
        if (x.note) h += '<div class="aus-note"><h2>その後の動き（参考。会議では使わない）</h2>' + x.note + "</div>";
        h += '<details class="aus-src" id="s-src"><summary>出典（' + (x.src.match(/<li/g) || []).length + "件）</summary>" + x.src + "</details></section>";
        var pv = all[m.n - 1], nx = all[m.n + 1];
        if (pv && byId[pv].book !== m.book) pv = null;
        if (nx && byId[nx].book !== m.book) nx = null;
        h += '<nav class="pn aus-pn" aria-label="前後の項目">' + (pv ? '<a href="#' + pv + '">← ' + esc(byId[pv].x.no + ". " + byId[pv].x.t) + "</a>" : "<span></span>") +
          (nx ? '<a href="#' + nx + '">' + esc(byId[nx].x.no + ". " + byId[nx].x.t) + " →</a>" : "<span></span>") + "</nav>";
        main.innerHTML = h;
        document.title = x.no + ". " + x.t + "｜オーストラリア深掘り";
        main.querySelectorAll("[data-to]").forEach(function (b) {
          b.addEventListener("click", function () {
            var el = document.getElementById(b.getAttribute("data-to"));
            if (el.tagName === "DETAILS") el.open = true;
            /* 本文の「出典3」のような番号からは、その出典の行へ */
            var li = b.getAttribute("data-n") && el.querySelectorAll("li")[b.getAttribute("data-n") - 1];
            el.querySelectorAll("li.focus").forEach(function (z) { z.classList.remove("focus"); });
            if (li) { li.classList.add("focus"); li.scrollIntoView({ block: "center" }); } else el.scrollIntoView();
          });
        });
        var vb = document.getElementById("ausvid");
        if (vb) vb.addEventListener("click", function () {
          var t = +vb.getAttribute("data-at"), p = document.createElement("div");
          p.className = "player";
          p.innerHTML = '<video controls playsinline preload="metadata" poster="' + vb.getAttribute("data-poster") + '" src="' + vb.getAttribute("data-src") + "#t=" + t + '"></video>';
          vb.parentNode.replaceChild(p, vb);
          var el = p.firstChild;
          el.addEventListener("loadedmetadata", function () { if (el.currentTime < t - 1) el.currentTime = t; }, { once: true });
          var pr = el.play(); if (pr && pr.catch) pr.catch(function () {});
        });
      });
    }

    function subToc(root) {
      var hs = root.querySelectorAll("h2");
      if (hs.length < 3) return;
      var nav = document.createElement("nav");
      nav.className = "intoc no-print";
      nav.setAttribute("aria-label", "このタブの目次");
      nav.innerHTML = "<b>このタブの目次</b>";
      Array.prototype.forEach.call(hs, function (h) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "jump"; b.textContent = h.textContent;
        b.addEventListener("click", function () { h.scrollIntoView(); });
        nav.appendChild(b);
      });
      root.insertBefore(nav, root.firstChild);
    }
    function subNav(id) {
      return '<nav class="aus-sub no-print" aria-label="会議カードの中の切り替え">' + SUB.map(function (s) {
        return '<a href="#' + s[0] + '"' + (s[0] === id ? ' aria-current="page"' : "") + ">" + s[1] + "</a>";
      }).join("") + "</nav>";
    }
    /* スピーチ・成果文書の案・国ごとの対応表 */
    function speechPage(id) {
      return M.loadJSON("aus_speech").then(function (d) {
        var x = d[id];
        main.innerHTML = head("cards") + subNav(id) + '<h2 class="aus-dt">' + esc(x.t) + "</h2>" + x.lead +
          (x.claim ? '<p class="aus-claim">' + esc(x.claim) + "</p>" : "") +
          (id === "nego" ? partners : "") +
          '<section id="' + id + '" class="aus-sp">' + x.h + "</section>";
        document.title = x.t + "｜オーストラリア深掘り";
        subToc(main.querySelector("section"));
        main.querySelectorAll("[data-negall]").forEach(function (b) {
          b.addEventListener("click", function () {
            var on = b.getAttribute("data-open") !== "1", e = b.parentNode.nextElementSibling;
            for (; e && e.classList.contains("aus-neg"); e = e.nextElementSibling) e.firstChild.open = on;
            b.setAttribute("data-open", on ? "1" : "0");
            b.textContent = on ? "この論点の項目をすべて閉じる" : "この論点の項目をすべて開く";
          });
        });
      });
    }
    function pages(tab) {
      return M.loadJSON("aus_pages").then(function (p) {
        var h = head(tab === "summary" ? "cop28" : tab);
        if (tab === "cards") h += subNav("cards") + videosOf("cards").map(function (v) { return '<p><a class="btn" href="#v-' + esc(v.id) + '">会議カードと用語の動画を見る（' + esc(v["長さ"]) + "）</a></p>"; }).join("") + '<section id="cards"><p class="note-claim">「譲れる線」「譲れない線」「譲る順番」と「◎○△×」は、公表された発言をもとにこのレポートで整理したもので、オーストラリア政府の公式な立場ではありません。</p>' + partners + p.cards.h + "<h2>" + esc(p.hayami.t) + "</h2>" + p.hayami.h + "</section>";
        if (tab === "guide") h += '<section id="guide">' + p.front.concat(p.front2).map(function (x) { return "<h2>" + esc(x.t) + "</h2>" + x.h.replace(/<(\/?)h2>/g, "<$1h3>"); }).join("") + "</section>";
        if (tab === "summary") h += '<section id="summary"><h2>' + esc(p.summary2[0].t) + "</h2>" + p.summary2[0].h + '<p><a class="btn" href="#cop28">20項目の一覧へ</a></p></section>';
        if (tab === "words" && r[2]) h += W.listHTML(p.abbr);
        else if (tab === "words") {
          h += '<section id="words"><p><input class="gq" id="wq" type="search" placeholder="用語・略語をさがす" aria-label="用語と略語をさがす"></p><h2>用語集</h2><div class="gloss">' + p.words.map(function (w, i) {
            return '<div class="box aus-w" id="w-' + (i + 1) + '"><b>' + w[0] + "</b><p>" + w[1] + '</p><span class="meta">本冊 ' + w[2] + "</span></div>";
          }).join("") + '</div><h2>略語一覧</h2><div class="gloss">' + p.abbr.map(function (a, i) {
            return '<div class="box aus-w" id="a-' + (i + 1) + '"><b>' + a[0] + "</b><p>" + a[2] + '</p><span class="meta">' + a[1] + "</span></div>";
          }).join("") + "</div></section>";
        }
        main.innerHTML = h;
        var s = main.querySelector("section");
        if (tab !== "words") subToc(s);
        if (tab === "words" && r[2]) { W.wireList(main); return; }
        var wq = document.getElementById("wq");
        if (wq) wq.addEventListener("input", function () {
          var ws = wq.value.toLowerCase().split(/[\s　]+/).filter(Boolean);
          main.querySelectorAll(".aus-w").forEach(function (e) { var t = e.textContent.toLowerCase(); e.hidden = !ws.every(function (w) { return t.indexOf(w) >= 0; }); });
        });
      });
    }
    function movies() {
      var h = head("movies") + '<p>すべて字幕のみ（音楽あり）です。本冊は章ごと、COP28での動きは部ごとに分けました。内容は2023年12月（COP28閉幕）までです。</p>';
      ["本冊", "別冊"].forEach(function (b) {
        var l = vids.filter(function (v) { return v["冊"] === b; });
        if (!l.length) return;
        h += "<h2>" + (b === "本冊" ? "本冊 50項目の動画" : "COP28での動き 20項目の動画") + '</h2><div class="vgrid">' + l.map(function (v) {
          return '<section class="vitem" id="v-' + esc(v.id) + '"><h3>' + esc(v["短い題"]) + "</h3>" + M.videoBlock(v, { collapse: true, noTitle: true }) + "</section>";
        }).join("") + "</div>";
      });
      main.innerHTML = h;
    }

    function show(target) {
      var el = document.getElementById(target);
      if (/^t-/.test(target)) el.open = true;
      if (/^n-/.test(target)) el.firstChild.open = true;
      main.querySelectorAll(".focus").forEach(function (z) { z.classList.remove("focus"); });
      el.scrollIntoView();
      if (/^[watkn]-/.test(target)) el.classList.add("focus");
    }
    function route(first) {
      var id = decodeURIComponent(location.hash.slice(1)), p = Promise.resolve(), target = null;
      document.title = "オーストラリア深掘り｜模擬国連COP総括Webサイト";
      if (byId[id]) p = itemPage(id);
      else if (chap[id]) { listPage(chap[id].book, chap[id].book === "本冊" ? "main" : "cop28"); target = id; }
      else if (id === "cop28") listPage("別冊", "cop28");
      else if (id === "cards" || id === "words" || id === "guide" || id === "summary") p = pages(id);
      else if (id === "sheets" || id === "speech" || id === "draft" || id === "nego") p = speechPage(id);
      else if (/^[kn]-\d+$/.test(id)) {
        var doc = id.charAt(0) === "k" ? "draft" : "nego";
        target = id;
        /* 同じページの中の移動では、開いた項目をそのままにする */
        if (!first && document.getElementById(doc) && document.getElementById(id)) { show(target); return p; }
        p = speechPage(doc);
      }
      else if (/^([wa]-\d+|t-[a-z0-9]+)$/.test(id)) { p = pages("words"); target = W ? W.target(id) : id; }
      else if (id === "movies") movies();
      else if (/^v-/.test(id)) { movies(); target = id; }
      else listPage("本冊", "main");
      return p.then(function () {
        mark(main, byId[id] ? id : "");
        M.enhance();
        if (target && document.getElementById(target)) show(target);
        else if (!first) window.scrollTo(0, 0);
      });
    }
    window.addEventListener("hashchange", function () { route(false).then(function () { if (M.findTerm) M.findTerm(); }); });
    return route(true);
  });
});
