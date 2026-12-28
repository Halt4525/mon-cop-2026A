/* 出典一覧 */
MUN.boot("sources", function (d) {
  var M = MUN;
  return M.loadJSON("sources").then(function (s) {
    var g = s["ガイド"] || [];
    var h = '<h1 class="ptitle">出典</h1><p>各国の出典は、国別ページの「出典」タブにもあります。<a href="partners.html">組む国ガイド</a>の出典は、各項目の下にあります。</p>';
    h += '<h2 id="guide">ガイドの出典</h2>' + g.map(function (x) {
      return "<h3>" + M.esc(x["分類"]) + "</h3><ul>" + (x["項目"] || []).map(function (i) { return "<li>" + M.md(i) + "</li>"; }).join("") + "</ul>";
    }).join("");
    h += '<h2 id="added"><span class="badge b-add">追加情報</span> ガイドに加えて調べた出典</h2><p class="meta">「追加情報」の印が付いた文の出典です。報道で確認したものを含みます。（）内の2024〜2026年の参考情報の出典も含みます。</p>' + M.sourceList(s["追加で調べた出典"]);
    h += '<h2 id="images">画像</h2><ul><li>国旗：<a href="https://github.com/lipis/flag-icons" target="_blank" rel="noopener">flag-icons</a>（MITライセンス）</li></ul>';
    document.getElementById("main").innerHTML = h;
  });
});
