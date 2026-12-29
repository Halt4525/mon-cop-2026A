/* 組む国ガイド：オーストラリアと組む可能性のある国を、1か国12項目で読むページ
   #japan＝国の12項目、#japan-3＝項目、#japan-3-s5＝項目3の出典5
   中身は data/partner_index.json（一覧）と data/partner_<国のid>.json（本文。国を開いたときだけ読む）。
   どちらも原稿から自動で作る（README の「組む国ガイド」）。 */
MUN.boot("partners", function (d) {
  var M = MUN, esc = M.esc, main = document.getElementById("main");
  var FIRST = [10, 11, 12]; /* 会議の前に先に読む項目 */
  return Promise.all([M.loadJSON("partner_index"), M.loadJSON("videos").catch(function () { return {}; })]).then(function (r) {
    var list = r[0], PL = window.MUNPL ? window.MUNPL.lists(r[1]) : {};
    var byId = {}, line = {}, shown = "", pos = {}, cur = "", clicked = false;
    list.forEach(function (c) { byId[c.id] = c; });
    d.countries.forEach(function (c) { line[c.id] = c["ひとこと"] || ""; });

    function flag(c, w) { return '<img class="pt-flag" src="images/flags/' + esc(c.flag) + '.svg" width="' + w + '" height="' + w * 3 / 4 + '" alt="">'; }
    function setTitle(t) { document.title = t + "｜組む国ガイド"; }

    function top() {
      var n = list.filter(function (c) { return c.items; }).length;
      document.title = "組む国ガイド｜" + d.site["サイト名"];
      main.innerHTML = '<h1 class="ptitle">組む国ガイド</h1>' +
        '<p class="aus-intro">オーストラリア代表が、どの国と、どの言葉で組めるかを1か国ずつまとめたページです。どの国も同じ12項目で書いています。</p>' +
        '<div class="box pt-how"><b>会議の前に読む順</b><ol><li>項目10：論点①「1.5℃目標の達成に向けた手段」での組み方</li><li>項目11：論点②「ロス＆ダメージ基金」での組み方</li><li>項目12：話し合いの進め方と想定問答</li><li>残りの項目1〜9：根拠と背景</li></ol></div>' +
        '<p class="note-claim">一致点、文の案、想定問答は、公表された発言と資料をもとにこのガイドで作った整理で、どの政府の公式な立場でもありません。</p>' +
        '<h2>国を選ぶ</h2><p class="muted small">公開中 ' + n + "か国 ／ 全" + list.length + "か国</p>" +
        '<div class="pt-list">' + list.map(function (c) {
          var h = '<span class="pt-top">' + flag(c, 48) + "<b>" + esc(c.name) + '</b></span><span class="pt-line">' + M.md(line[c.id]) + '</span><span class="pt-meta">';
          return c.items ? '<a class="pt-card" href="#' + esc(c.id) + '">' + h + c.items.length + "項目・A4で" + c.pages + "ページ</span></a>"
            : '<div class="pt-card off">' + h + '<span class="badge b-wait">準備中</span></span></div>';
        }).join("") + "</div>";
    }

    function countryPage(c) {
      function cards(f) {
        return '<div class="aus-list">' + c.items.filter(f).map(function (x) {
          return '<a class="aus-card" href="#' + c.id + "-" + x.no + '"><span class="aus-no">' + x.no + "</span><b>" + esc(x.t) + '</b><span class="aus-c-lead">' + esc(x.lead) + "</span></a>";
        }).join("") + "</div>";
      }
      function first(x) { return FIRST.indexOf(x.no) >= 0; }
      setTitle(c.name + "と組むには");
      main.innerHTML = '<p class="aus-crumb"><a href="#list">組む国ガイド</a> ／ ' + esc(c.name) + "</p>" +
        '<h1 class="pt-h">' + flag(c, 64) + "<span>" + esc(c.name) + "と組むには</span></h1><p>" + M.md(line[c.id]) + "</p>" +
        '<p class="pt-chips no-print"><a class="btn primary" href="pdf/partners/' + esc(c.id) + '.pdf" target="_blank" rel="noopener">A4のPDFで読む（' + c.pages + "ページ）</a>" +
        '<a class="btn" href="country.html#' + esc(c.id) + '">' + esc(c.name) + 'の国別ページ</a><a class="btn" href="australia.html#nego">国ごとの対応表</a></p>' +
        (PL[c.id] ? '<h2 id="pt-video">動画で見る（続けて再生）</h2><p class="muted small">' + PL[c.id].length + "本を順に流します。1本目は国の概要、続いてこのガイドの項目1〜6、項目7〜12です。字幕のみ（音楽あり）。</p>" + window.MUNPL.html(false) : "") +
        "<h2>会議の前に読む</h2>" + cards(first) + "<h2>根拠と背景</h2>" + cards(function (x) { return !first(x); }) + others(c);
      var pl = main.querySelector(".vpl");
      if (pl) window.MUNPL.start(pl, PL, {}, c.id);
    }
    /* 国の切り替え */
    function others(c) {
      var on = list.filter(function (x) { return x.items && x.id !== c.id; });
      return on.length ? '<div class="box pt-in no-print"><b>ほかの国</b><div class="pt-chips">' + on.map(function (x) {
        return '<a class="btn" href="#' + esc(x.id) + '">' + flag(x, 24) + esc(x.name) + "</a>";
      }).join("") + "</div></div>" : "";
    }

    function itemPage(c, no, id) {
      return M.loadJSON("partner_" + c.id).then(function (doc) {
        if (cur !== id) return; /* 読み込み中に別のページへ移った */
        var x = doc.items[no - 1], pv = doc.items[no - 2], nx = doc.items[no];
        var h = '<p class="aus-crumb"><a href="#list">組む国ガイド</a> ／ <a href="#' + c.id + '">' + esc(c.name) + "と組むには</a></p>";
        h += '<section class="aus-item"><h1 class="aus-h"><span class="aus-no">' + x.no + "</span><span>" + esc(x.t) + "</span></h1>";
        h += '<div class="aus-lead"><b class="lbl">一言でいうと</b><p>' + x.lead + "</p></div>";
        h += '<nav class="intoc no-print" aria-label="この項目の目次"><b>この項目の目次</b><button type="button" class="jump" data-to="s-use">会議でどう使うか</button>' +
          x.s.map(function (s, i) { return s.t ? '<button type="button" class="jump" data-to="s-' + i + '">' + esc(s.t) + "</button>" : ""; }).join("") +
          '<button type="button" class="jump" data-to="s-src">出典</button></nav>';
        h += '<div class="aus-use" id="s-use"><h2>会議でどう使うか</h2>' + x.use + "</div>";
        h += x.s.map(function (s, i) { return (s.t ? '<h2 id="s-' + i + '">' + esc(s.t) + "</h2>" : "") + s.h; }).join("");
        if (x.note) h += '<div class="aus-note"><h2>その後の動き（参考。会議では使わない）</h2>' + x.note + "</div>";
        h += '<details class="aus-src" id="s-src"><summary>出典（' + (x.src.match(/<li/g) || []).length + "件）</summary>" + x.src + "</details></section>";
        h += '<nav class="pn aus-pn" aria-label="前後の項目">' + (pv ? '<a href="#' + c.id + "-" + pv.no + '">← ' + esc(pv.no + ". " + pv.t) + "</a>" : "<span></span>") +
          (nx ? '<a href="#' + c.id + "-" + nx.no + '">' + esc(nx.no + ". " + nx.t) + " →</a>" : "<span></span>") + "</nav>";
        main.innerHTML = h;
        setTitle(c.name + " " + x.no + ". " + x.t);
      });
    }

    function route(first) {
      var id = decodeURIComponent(location.hash.slice(1)), m = id.match(/^([a-z]+)(?:-(\d+)(?:-s(\d+))?)?$/), c = m && byId[m[1]];
      if (c && !c.items) c = null; /* 準備中の国は一覧へ */
      var no = c && m[2] && c.items[m[2] - 1] ? +m[2] : 0, key = c ? c.id + (no ? "-" + no : "") : "";
      var src = no && m[3] ? id : "", back = !first && !clicked, y = pos[id];
      clicked = false;
      cur = id;
      var same = !first && shown === key && main.querySelector("h1");
      var p = Promise.resolve();
      if (!same) { if (no) p = itemPage(c, no, id); else if (c) countryPage(c); else top(); }
      return p.then(function () {
        if (cur !== id) return;
        shown = key;
        M.enhance();
        main.querySelectorAll(".focus").forEach(function (z) { z.classList.remove("focus"); });
        var li = src && document.getElementById(src);
        if (li) { li.closest("details").open = true; li.classList.add("focus"); }
        if (li && !back) li.scrollIntoView({ block: "center" });
        else if (back && y !== undefined) window.scrollTo(0, y); /* 「戻る」では、前に読んでいた所へ */
        else if (!first && !li) window.scrollTo(0, 0);
      });
    }
    /* どの項目をどこまで読んでいたかを覚える（「戻る」用） */
    window.addEventListener("scroll", function () { if (decodeURIComponent(location.hash.slice(1)) === cur) pos[cur] = window.scrollY; }, { passive: true });
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[href^='#'], .search-res a"), b = e.target.closest("[data-to]");
      if (a) clicked = a.getAttribute("href").replace(/^.*#/, "") !== cur;
      if (b) {
        var el = document.getElementById(b.getAttribute("data-to"));
        if (el.tagName === "DETAILS") el.open = true;
        el.scrollIntoView();
      }
    });
    window.addEventListener("hashchange", function () { route(false).then(function () { if (M.findTerm) M.findTerm(); }); });
    return route(true);
  });
});
