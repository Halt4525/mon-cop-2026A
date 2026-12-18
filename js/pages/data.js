/* データ比較（排出量ランキング・削減と除去の方法） */
MUN.boot("data", function (d) {
  var M = MUN;
  return M.loadJSON("rankings").then(function (r) {
    var secs = r["セクション"] || [];
    var h = '<h1 class="ptitle">データ比較</h1><p class="page-asof">情報の時点：' + M.esc(d.site["情報の時点"]) + "</p>" +
      '<p class="meta">見出しに並べ替えボタンがある表は、見出しを押すと並べ替えられます。太字の行は13か国です。</p>' + M.toc(secs);
    h += secs.map(M.section).join("");
    document.getElementById("main").innerHTML = h;
  });
});
