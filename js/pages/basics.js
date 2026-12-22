/* 議題の基礎：会議ガイド（最優先）と、ガイドの本文の解説 */
MUN.boot("basics", function (d) {
  var M = MUN, s = d.site, g = s["会議ガイド"], secs = (s["議題の基礎"] || []).slice();
  if (g) secs.unshift({ id: "guide", "見出し": g["見出し"], "内容": [g["説明"]].concat(g["内容"] || []) });
  var h = '<h1 class="ptitle">議題の基礎</h1><p class="page-asof">情報の時点：' + M.esc(s["情報の時点"]) + "</p>" + M.toc(secs);
  h += secs.map(function (sec, i) {
    var html = M.section(sec);
    return i === 0 && g ? html.replace("<section ", '<section class="guidebox" ') : html;
  }).join("");
  h += '<p class="meta">COP28で実際に決まったことと、2023年時点の科学の数字は<a href="additional.html">「COP28と科学」</a>のページにあります。</p>';
  document.getElementById("main").innerHTML = h;
});
