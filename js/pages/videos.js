/* 動画一覧 */
MUN.boot("videos", function (d) {
  var M = MUN, cs = d.countries, cats = d.site["4分類"] || [];
  return M.loadJSON("videos").then(function (v) {
    var per = v["国別"] || {};
    var h = '<h1 class="ptitle">動画</h1><p>画像を押すと再生します。すべて字幕のみ（音楽あり）です。動画の流れ・使った数字・出典は、各動画の下を開くと見られます。</p>';
    h += '<section id="overview"><h2>全体の動画（入門編）</h2>' + M.videoBlock(v["全体の動画"], { collapse: true, noTitle: true }) + "</section>";
    cats.forEach(function (k) {
      var list = cs.filter(function (c) { return c["4分類"] === k["名前"]; });
      if (!list.length) return;
      h += '<h2><span class="chip ' + M.catClass(k["名前"]) + '">' + M.esc(k["名前"]) + '</span></h2><div class="vgrid">';
      list.forEach(function (c) {
        h += '<section id="v-' + M.esc(c.id) + '" class="vitem"><h3>' + M.esc(c["国旗"]) + " " + M.countryLink(c.id) + "</h3>" +
          M.videoBlock(per[c.id], { collapse: true, noTitle: true }) + "</section>";
      });
      h += "</div>";
    });
    document.getElementById("main").innerHTML = h;
  });
});
