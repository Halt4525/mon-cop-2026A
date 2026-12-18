/* 議題の基礎（ガイドの本文）と、ガイドの後に調べたこと */
MUN.boot("basics", function (d) {
  var M = MUN, s = d.site, secs = (s["議題の基礎"] || []).slice();
  var extra = [];
  if (s["COP31"]) extra.push({ id: "cop31", "見出し": s["COP31"]["見出し"], x: s["COP31"] });
  if (s["最新の科学"]) extra.push({ id: "latest", "見出し": s["最新の科学"]["見出し"], x: s["最新の科学"] });
  var h = '<h1 class="ptitle">議題の基礎</h1><p class="page-asof">情報の時点：' + M.esc(s["情報の時点"]) + "</p>" + M.toc(secs.concat(extra));
  h += secs.map(M.section).join("");
  extra.forEach(function (e) {
    h += '<section id="' + e.id + '"><h2><span class="badge b-add">追加情報</span> ' + M.md(e["見出し"]) + "</h2>" +
      (e.x["説明"] ? "<p>" + M.md(e.x["説明"]) + "</p>" : "") + M.addInfo(e.x["追加情報"], "出典と年つき") + "</section>";
  });
  document.getElementById("main").innerHTML = h;
});
