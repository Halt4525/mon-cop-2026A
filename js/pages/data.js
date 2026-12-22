/* データ比較（排出量ランキング・削減と除去の方法） */
MUN.boot("data", function (d) {
  var M = MUN;
  return M.loadJSON("rankings").then(function (r) {
    var secs = r["セクション"] || [];
    var h = '<h1 class="ptitle">データ比較</h1><p class="page-asof">情報の時点：' + M.esc(d.site["情報の時点"]) + "</p>" +
      '<p class="meta">見出しに並べ替えボタンがある表は、見出しを押すと並べ替えられます。太字の行は13か国です。</p>' + M.toc(secs);
    h += secs.map(M.section).join("");
    var main = document.getElementById("main");
    main.innerHTML = h;
    /* 12/23 D：図8-9（横棒グラフ）を r1 の見出しの下に。表はそのまま下に残す */
    var G = window.MUNDIAG;
    if (G) {
      var rb = G.rankBars(r, d.countries, d.site), h2 = main.querySelector("#r1 > h2");
      if (rb && h2) { h2.insertAdjacentHTML("afterend", rb.html + '<p class="meta dg-tablenote">下の3つの表が、グラフの元の数字です（表で見る）。</p>'); G.init(main, { sets: rb.sets }); }
      else G.init(main);
    }
  });
});
