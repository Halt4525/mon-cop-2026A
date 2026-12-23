/* 専門の深掘り（難易度4〜5）。data/level45.json（mun_review/level45/merge_level45.py で作る）を描く */
MUN.boot("level45", function (d) {
  var M = MUN, main = document.getElementById("main");
  return M.loadJSON("level45").then(function (L) {
    var parts = (L && L["部"]) || [];
    function paras(s) {
      return String(s || "").split(/\n+/).filter(function (x) { return x.trim(); }).map(function (x) { return "<p>" + M.md(x) + "</p>"; }).join("");
    }
    function fold(cls, title, body, open) {
      return body ? '<details class="dgfold ' + cls + '"' + (open ? " open" : "") + "><summary>" + title + '</summary><div class="l45-in">' + body + "</div></details>" : "";
    }
    function srcList(t) {
      var s = t["出典"] || [], q = t["要確認"] || [];
      if (!s.length && !q.length) return "";
      var h = s.length ? "<ol>" + s.map(function (x) {
        var u = M.safeURL(x.URL), nm = M.esc(x["名"] || "出典") + (x["年"] ? "（" + M.esc(x["年"]) + "）" : "");
        var k = x["確かさ"] || "";
        return "<li>" + (u ? '<a href="' + M.esc(u) + '" target="_blank" rel="noopener">' + nm + "</a>" : nm) +
          (k ? ' <span class="l45-k' + (k.indexOf("要確認") >= 0 ? " warn" : "") + '">' + M.esc(k) + "</span>" : "") + "</li>";
      }).join("") + "</ol>" : "";
      if (q.length) h += '<p class="l45-qh">まだ確かめきれていない点</p><ul class="l45-q">' + q.map(function (x) { return "<li>" + M.md(x) + "</li>"; }).join("") + "</ul>";
      return fold("l45-src", "出典" + (s.length ? s.length + "件" : "") + (q.length ? "・確かめきれていない点" + q.length + "件" : ""), h);
    }
    function useBox(t) {
      var h = "";
      if (t["武器"]) h += '<p class="l45-h">武器になる事実</p>' + paras(t["武器"]);
      if ((t["一言"] || []).length) h += '<p class="l45-h">会議で言える一言</p><ul class="l45-say">' + t["一言"].map(function (x) { return "<li>" + M.md(x) + "</li>"; }).join("") + "</ul>";
      if ((t["反論"] || []).length) h += '<p class="l45-h">予想される反論と返し方</p><div class="l45-rb">' + t["反論"].map(function (x) {
        return '<div><p class="r"><b>反論</b>' + M.md(x["反論"]) + '</p><p class="a"><b>返し</b>' + M.md(x["返し"]) + "</p></div>";
      }).join("") + "</div>";
      return fold("l45-use", "会議で使う（武器・一言・反論への返し）", h);
    }
    function topic(t) {
      var s = [t["見出し"], t["要点"], t["レベル4"], t["レベル5"], t["武器"]].concat(t["一言"] || []).join(" ");
      return '<article class="box l45-t" id="' + M.esc(t.id) + '" data-s="' + M.esc(M.plain(s).toLowerCase()) + '"><h3>' + M.md(t["見出し"]) + "</h3>" +
        '<p class="l45-gist">' + M.md(t["要点"]) + "</p>" +
        fold("l45-lv l45-4", "レベル4　くわしく（根拠と数字）", paras(t["レベル4"])) +
        fold("l45-lv l45-5", "レベル5　さらに専門（交渉の細部と反論への備え）", paras(t["レベル5"])) +
        useBox(t) + srcList(t) + "</article>";
    }
    var n = parts.reduce(function (a, p) { return a + p["トピック"].length; }, 0);
    var h = '<h1 class="ptitle">専門の深掘り（難易度4〜5）</h1>' +
      '<p>議題を5段階の難しさで読めるようにしたうちの、いちばん詳しい2段階です。' + n + "のトピックを、全体共通・COP28・13か国に分けてあります。</p>" +
      '<ul class="l45-lvl"><li><b>レベル1・2</b>：トップ・議題の基礎・13か国のページの「難易度を選んで読む」</li><li><b>レベル3</b>：各ページの本文</li><li><b>レベル4</b>：根拠と数字まで読む（このページ）</li><li><b>レベル5</b>：交渉の細部と反論への備え（このページ）</li></ul>' +
      '<p class="meta">' + M.esc(L["説明"] || "") + "会議ガイドで議論の対象にしない話題には「※アウトオブアジェンダ」の印があります。「その国の主張」と書いた所は、その国の言い分で、事実と決まったものではありません。</p>" +
      '<nav class="l45-jump" aria-label="部へ移動">' + parts.map(function (p) {
        return '<a class="' + (p["種類"] === "国" ? M.catClass(p["分類"]) : "l45-cj") + '" href="#' + M.esc(p.id) + '">' + M.esc(p["種類"] === "国" ? p["名前"] : p["種類"] === "共通" ? "全体共通" : "COP28") + "</a>";
      }).join("") + "</nav>" +
      '<div class="filters l45-tools"><div class="row"><span class="lbl">絞り込み</span><input type="search" id="lq" class="gq" placeholder="例：オーバーシュート、ロス＆ダメージ" aria-label="トピックを絞り込む">' +
      '<button type="button" class="btn" id="lopen">レベル4・5をすべて開く</button></div><p class="meta" id="lcount" aria-live="polite"></p></div>';
    h += parts.map(function (p) {
      var head = '<h2 id="' + M.esc(p.id) + '">' + M.esc(p["名前"]) + (p["分類"] ? ' <span class="chip ' + M.catClass(p["分類"]) + '">' + M.esc(p["分類"]) + "</span>" : "") + "</h2>";
      if (p["要点"]) head += '<p class="l45-pgist">' + M.md(p["要点"]) + "</p>";
      if (p["種類"] === "国") head += '<p class="meta"><a href="country.html#' + M.esc(p.id) + '">' + M.esc(p["名前"]) + "のページ（レベル1〜3と準備シート）へ</a></p>";
      return '<section class="l45-part" data-part="' + M.esc(p.id) + '">' + head + p["トピック"].map(topic).join("") + "</section>";
    }).join("");
    main.innerHTML = h;
    var q = document.getElementById("lq"), cnt = document.getElementById("lcount");
    function apply() {
      var v = q.value.trim().toLowerCase(), shown = 0;
      main.querySelectorAll(".l45-part").forEach(function (sec) {
        var any = false;
        sec.querySelectorAll(".l45-t").forEach(function (a) { var ok = !v || a.getAttribute("data-s").indexOf(v) >= 0; a.hidden = !ok; if (ok) { any = true; shown++; } });
        sec.hidden = !any;
      });
      cnt.textContent = v ? shown + "件のトピックが見つかりました" : "";
    }
    q.addEventListener("input", apply);
    var allOpen = false;
    document.getElementById("lopen").addEventListener("click", function () {
      allOpen = !allOpen;
      main.querySelectorAll("details.l45-lv").forEach(function (x) { x.open = allOpen; });
      this.textContent = allOpen ? "レベル4・5をすべて閉じる" : "レベル4・5をすべて開く";
    });
    /* ハッシュのトピックを開く。読み込んだときと、ページ内でハッシュが変わったとき（検索の結果・ページ内リンク）の両方で */
    function openHash() {
      var el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!el) return;
      if (el.classList.contains("l45-t")) {
        main.querySelectorAll(".l45-t.focus").forEach(function (x) { if (x !== el) x.classList.remove("focus"); });
        var dd = el.querySelector("details.l45-4"); if (dd) dd.open = true; el.classList.add("focus");
      }
      el.scrollIntoView();
    }
    openHash();
    window.addEventListener("hashchange", openHash);
  }).catch(function (e) { main.innerHTML = '<p class="muted">読み込めませんでした：' + M.esc(e.message) + "</p>"; });
});
