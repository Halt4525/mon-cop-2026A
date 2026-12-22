/* 議題の基礎：会議ガイド（最優先）と、ガイドの本文の解説 */
/* 12/23 E：レベル1（やさしく読む）・レベル2（ふつう）の切り替え箱。今の本文（レベル3）の上に置く。
   ボタンを押すとその層が開き、もう一度押すと閉じる（同時に開くのは1つ）。文章は data の「やさしく」欄 */
function MUN_lvBox(id, l1, l2, note) {
  var M = MUN;
  function btn(n, t) { return '<button type="button" class="lvbtn" data-lvn="' + n + '" aria-expanded="false" aria-controls="' + id + "-l" + n + '">' + t + '<span class="lvsub">（レベル' + n + "）</span></button>"; }
  function pan(n, name, body) { return '<div class="lvpanel lv' + n + '" id="' + id + "-l" + n + '" hidden><p class="lvtag"><span class="lvchip">レベル' + n + "　" + name + "</span></p>" + body + "</div>"; }
  return '<div class="lvbox" id="' + id + '"><div class="lvhead"><span class="lvlbl">難易度を選んで読む</span>' +
    btn(1, "やさしく読む") + btn(2, "ふつう") + "</div>" +
    (note ? '<p class="lvnote">' + M.md(note) + "</p>" : "") + pan(1, "簡単", l1) + pan(2, "普通", l2) + "</div>";
}
if (!window.MUN_lvBound) {
  window.MUN_lvBound = true;
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".lvbtn") : null;
    if (!b) return;
    var box = b.closest(".lvbox"), open = b.getAttribute("aria-expanded") !== "true";
    box.querySelectorAll(".lvbtn").forEach(function (x) {
      var on = open && x === b, p = document.getElementById(x.getAttribute("aria-controls"));
      x.setAttribute("aria-expanded", on ? "true" : "false");
      if (p) p.hidden = !on;
    });
  });
}

MUN.boot("basics", function (d) {
  var M = MUN, s = d.site, g = s["会議ガイド"], secs = (s["議題の基礎"] || []).slice();
  if (g) secs.unshift({ id: "guide", "見出し": g["見出し"], "内容": [g["説明"]].concat(g["内容"] || []) });
  var h = '<h1 class="ptitle">議題の基礎</h1><p class="page-asof">情報の時点：' + M.esc(s["情報の時点"]) + "</p>" + M.toc(secs);
  h += secs.map(function (sec, i) {
    var html = M.section(sec);
    return i === 0 && g ? html.replace("<section ", '<section class="guidebox" ') : html;
  }).join("");
  h += '<p class="meta">COP28で実際に決まったことと、2023年時点の科学の数字は<a href="additional.html">「COP28と科学」</a>のページにあります。</p>';
  var main = document.getElementById("main");
  main.innerHTML = h;
  /* 12/23 E：b2（オーバーシュートとは）の見出しの下に、レベル1・2の文章（site.json の 議題の基礎[b2].やさしく） */
  secs.forEach(function (sec) {
    var ys = sec["やさしく"], h2 = ys && main.querySelector("#" + sec.id + " > h2");
    if (h2) h2.insertAdjacentHTML("afterend", MUN_lvBox("lv-" + sec.id, M.blocks(ys["レベル1"]), M.blocks(ys["レベル2"]), ys["説明"]));
  });
  /* 12/23 D：図解。図8-2（ロードマップ）を目次の下に、図8-3（レベルとは？）は折りたたみ、図8-4（気温カーブ）は b2 の図 d1 と入れ替える */
  var G = window.MUNDIAG;
  if (G) {
    var toc = main.querySelector("nav.toc");
    if (toc) toc.insertAdjacentHTML("afterend", G.basicsRoadmap(s) +
      '<details class="dgfold"><summary>このサイトの説明の難しさ（レベルとは？・図8-3）</summary>' + G.pyramid() + "</details>");
    var d1 = main.querySelector('#b2 figure.slot img[src$="d1.svg"]');
    if (d1) {
      var f = d1.closest("figure"), nx = f.nextElementSibling;
      /* d1 の下の説明文（点線・色の部分）は新しい図の説明と重なるので、図と一緒に入れ替える */
      if (nx && nx.tagName === "P" && /点線が1\.5℃/.test(nx.textContent)) nx.parentNode.removeChild(nx);
      f.outerHTML = G.overshoot();
    }
    G.init(main);
  }
});
