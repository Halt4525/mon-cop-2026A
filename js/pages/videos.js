/* 動画一覧 */
MUN.boot("videos", function (d) {
  var M = MUN, cs = d.countries, cats = d.site["4分類"] || [];
  return M.loadJSON("videos").then(function (v) {
    var per = v["国別"] || {};
    var vlist = []; /* 12/23 D：videoBlock を出した順に動画のデータを覚え、各動画の下に図8-13（構成）を差し込む */
    function vb(x, o) { vlist.push(x || null); return M.videoBlock(x, o); }
    var h = '<h1 class="ptitle">動画</h1><p>画像を押すと再生します。すべて字幕のみ（音楽あり）です。動画の流れ・使った数字・出典は、各動画の下を開くと見られます。</p>';
    h += '<nav class="intoc" aria-label="動画の種類へ移動"><b>種類から選ぶ</b><a class="jump" href="#overview">入門編</a><a class="jump" href="#countries">13か国</a>' + (window.MUNPL && Object.keys(v["組む国"] || {}).length ? '<a class="jump" href="#partners">組む国ガイド</a>' : "") + ((v["深掘り"] || []).length ? '<a class="jump" href="#aus-main">オーストラリア本冊</a><a class="jump" href="#aus-cop28">オーストラリアのCOP28</a>' : "") + '</nav><section id="overview"><h2>全体の動画（入門編）</h2>' + vb(v["全体の動画"], { collapse: true, noTitle: true }) + "</section>";
    h += '<div id="countries"></div>';
    cats.forEach(function (k) {
      var list = cs.filter(function (c) { return c["4分類"] === k["名前"]; });
      if (!list.length) return;
      h += '<h2 class="vcat"><span class="chip ' + M.catClass(k["名前"]) + '">' + M.esc(k["名前"]) + '</span></h2><div class="vgrid">';
      list.forEach(function (c) {
        h += '<section id="v-' + M.esc(c.id) + '" class="vitem"><h3>' + M.esc(c["国旗"]) + " " + M.countryLink(c.id) + "</h3>" +
          vb(per[c.id], { collapse: true, noTitle: true }) + "</section>";
      });
      h += "</div>";
    });
    var PL = window.MUNPL ? window.MUNPL.lists(v) : {}, plIds = Object.keys(PL), names = {};
    cs.forEach(function (c) { names[c.id] = c["国旗"] + " " + c["国名"]; });
    if (plIds.length) h += '<h2 id="partners">組む国ガイドの動画（国ごとに続けて再生）</h2><p>国を選ぶと、その国の動画を順に流します。1本目は国の概要、続いて<a href="partners.html">組む国ガイド</a>の項目1〜6、項目7〜12です。公開中 ' + plIds.length + "か国。</p>" + window.MUNPL.html(true);
    [["本冊", "オーストラリア深掘り（本冊50項目）"], ["別冊", "オーストラリア深掘り（COP28での動き20項目）"]].forEach(function (b) {
      var l = (v["深掘り"] || []).filter(function (x) { return x["冊"] === b[0]; });
      if (!l.length) return;
      h += '<h2 id="aus-' + (b[0] === "本冊" ? "main" : "cop28") + '">' + b[1] + '</h2><div class="vgrid">' + l.map(function (x) {
        return '<section id="v-' + M.esc(x.id) + '" class="vitem"><h3>' + M.esc(x["短い題"]) + "</h3>" + vb(x, { collapse: true, noTitle: true }) + "</section>";
      }).join("") + "</div>";
    });
    var main = document.getElementById("main");
    main.innerHTML = h;
    var plBox = main.querySelector(".vpl");
    if (plBox) {
      var want = (location.hash.match(/^#pl-([a-z]+)$/) || [])[1];
      window.MUNPL.start(plBox, PL, names, PL[want] ? want : plIds[0]);
    }
    var G = window.MUNDIAG;
    if (G) {
      main.querySelectorAll(".video").forEach(function (box, i) {
        var pl = box.querySelector(".player[id]"), meta = box.querySelector(".vmeta");
        if (!vlist[i] || !meta) return;
        var r = G.videoRoadmap(vlist[i], pl && pl.querySelector("video") ? pl.id : "");
        if (r) meta.insertAdjacentHTML("afterend", r);
      });
      G.init(main, { seek: true });
    }
  });
});
