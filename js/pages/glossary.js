/* キーワード集 */
MUN.boot("glossary", function (d) {
  var M = MUN, g = d.glossary || [];
  var kinds = [];
  g.forEach(function (x) { if (x["種類"] && kinds.indexOf(x["種類"]) < 0) kinds.push(x["種類"]); });
  var h = '<h1 class="ptitle">キーワード</h1><p>会議ガイドとこのサイトで使うキーワード' + g.length + "語です。会議中にさっと確かめるときに使えます。</p>" +
    '<p class="t20-jump"><a class="btn" href="#t20">図解つき 専門用語20へ</a><a class="btn" href="#gl">キーワード' + g.length + '語へ</a></p>' +
    '<div class="filters" id="gf"><div class="row"><span class="lbl">種類</span>' +
    kinds.map(function (k) { return '<button type="button" data-v="' + M.esc(k) + '" aria-pressed="false">' + M.esc(k) + "</button>"; }).join("") +
    '<button type="button" id="greset">すべて</button></div><div class="row"><span class="lbl">絞り込み</span><input type="search" id="gq" class="gq" placeholder="例：オーバーシュート" aria-label="キーワードを絞り込む"></div></div><p class="meta" id="gnone" aria-live="polite"></p><div class="gloss" id="gl">' +
    g.map(function (x, i) {
      return '<div class="box" id="term-' + (i + 1) + '" data-k="' + M.esc(x["種類"]) + '" data-s="' + M.esc((x["用語"] || "") + " " + (x["意味"] || "")) + '"><b>' + M.md(x["用語"]) + "</b>" +
        M.md(x["意味"]) + '<span class="meta">' + M.esc(x["種類"] || "") + (x["出典"] ? "　出典：" + M.md(x["出典"]) : "") + "</span></div>";
    }).join("") + "</div>";
  h += M.terms20 ? M.terms20((window.MUN_DATA || {})["terms20"]) : "";
  document.getElementById("main").innerHTML = h;
  var kind = "";
  function apply() {
    var v = document.getElementById("gq").value.trim().toLowerCase(), n = 0;
    document.querySelectorAll("#gl .box").forEach(function (b) {
      b.hidden = (kind && b.getAttribute("data-k") !== kind) || (v && b.getAttribute("data-s").toLowerCase().indexOf(v) < 0);
      if (!b.hidden) n++;
    });
    /* 1つも当てはまらないときは、空のままにせず案内を出す */
    document.getElementById("gnone").textContent = n ? "" : "当てはまるキーワードはありませんでした。ページ上の検索（サイト内検索）も試してください。";
  }
  document.getElementById("gq").addEventListener("input", apply);
  document.getElementById("gf").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    kind = b.id === "greset" || b.getAttribute("aria-pressed") === "true" ? "" : b.getAttribute("data-v");
    document.querySelectorAll("#gf [aria-pressed]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-v") === kind)); });
    apply();
  });
  if (location.hash) { var el0 = document.getElementById(location.hash.slice(1)); if (el0 && el0.scrollIntoView) el0.scrollIntoView(); }
  if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.classList.add("focus"); }
});
