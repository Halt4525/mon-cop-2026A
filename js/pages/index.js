/* トップページ */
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

MUN.boot("index", function (d) {
  var M = MUN, site = d.site, cs = d.countries, top = site["トップ"] || {};
  return M.loadJSON("videos").then(function (videos) {
    var cats = site["4分類"] || [];
    document.getElementById("hero").innerHTML =
      '<div class="wrap"><p class="page-asof">情報の時点：' + M.esc(site["情報の時点"]) + "</p>" +
      "<h1>" + M.esc(site["サイト名"]) + '</h1><p class="agenda">議題：' + M.esc(site["議題"]) + "</p>" +
      '<div class="desc">' + M.blocks([].concat(site["サイトの説明"] || [])) + "</div></div>";

    var h = "";
    /* 12/23 E：結論の上に、レベル1・2の文章（site.json の トップ.やさしく） */
    var ys = top["やさしく"];
    if (ys) h += MUN_lvBox("lv-top", M.blocks(ys["レベル1"]), M.blocks(ys["レベル2"]), ys["説明"]);
    h += "<h2>結論</h2>" + M.blocks(top["リード"] || []);
    /* 12/23 D：図解（js/pages/diagrams.js）。図8-7は結論の下に小さく、図8-1はガイドの下、図8-6は国の性格の節、図8-8は最後 */
    var G = window.MUNDIAG;
    if (G) h += '<details class="dgfold"><summary>国の性格（4分類）と交渉の派閥の対応を図で見る（図8-7）</summary>' + G.matrix(site, cs, { compact: true, id: "dg-matrix-top" }) + "</details>";

    var g = site["会議ガイド"], ooa = [];
    (g && g["内容"] || []).forEach(function (b) { if (b && b["表"] && b["表"]["列"][0] === "番号") ooa = b["表"]["行"]; });
    if (g) h += '<section class="guidebox" id="guide"><span class="lbl">最優先</span><h2>会議ガイドの決まり</h2>' +
      "<p>議場は<strong>COP28（2023年11月30日〜12月12日、ドバイ）</strong>。論点は<strong>①「1.5℃目標」の達成に向けた手段</strong>と<strong>②ロス＆ダメージ基金</strong>。議論は2023年まで（COP28まで）の情勢・政策で行い、2024〜2026年のデータは（）で閉じて参考にとどめます。</p>" +
      "<p><strong>アウトオブアジェンダ（議論の対象にしない話題）</strong></p><ol>" +
      ooa.map(function (r) { return "<li>" + M.md(r[1]) + "</li>"; }).join("") + "</ol>" +
      '<p class="meta">サイトの中でこれに当たりそうな所には <a class="ooa" href="basics.html#ooa">※アウトオブアジェンダ</a> の印があります。<a href="basics.html#guide">ガイドの論点と言い換えの例を見る</a></p></section>';

    if (G) h += G.siteFlow(d, videos);
    h += '<a class="box aus-entry" href="australia.html"><h4>オーストラリア深掘り</h4><span class="meta">担当国オーストラリアの本冊50項目と、COP28での動き20項目、2分スピーチと成果文書の案。会議でどう使うか、図と数字、出典つき</span></a>';
    h += '<a class="box aus-entry" href="partners.html"><h4>組む国ガイド</h4><span class="meta">オーストラリアと組む可能性のある国を、1か国ごとに12項目で深く。組める文の案、想定問答、話し方。A4のPDFつき</span></a>';
    h += '<div class="two">' +
      '<a class="box" href="additional.html"><h4>COP28で決まったことと科学</h4><span class="meta">2023年12月時点の結果と数字</span></a>' +
      '<a class="box" href="conflicts.html"><h4>対立軸と派閥</h4><span class="meta">誰と組み、誰とぶつかるか</span></a></div>';

    h += "<h2>まずは全体の動画から</h2>" + M.videoBlock(videos["全体の動画"], { collapse: true }) + '<p><a href="videos.html">13か国の動画一覧へ</a></p>';

    h += "<h2>13か国の早見表</h2>";
    h += '<div class="filters" id="filters"><div class="row"><span class="lbl">4分類</span>' +
      cats.map(function (k) { return '<button type="button" class="' + M.catClass(k["名前"]) + '" data-v="' + M.esc(k["名前"]) + '" aria-pressed="false">' + M.esc(k["名前"]) + "</button>"; }).join("") +
      '<button type="button" id="freset">すべて表示</button> <span class="meta" id="fcount" aria-live="polite"></span></div></div>';
    /* 12/23 E：早見表の上に、13か国のレベル1・2（countries.json の やさしく）。li に data-id を付けて4分類の絞り込みにも従う */
    if (cs.some(function (c) { return c["やさしく"]; })) {
      var lvl = function (n) {
        return '<ul class="lvlist">' + cs.map(function (c) {
          var y = (c["やさしく"] || {})["レベル" + n];
          return y ? '<li data-id="' + M.esc(c.id) + '"><b><span aria-hidden="true">' + M.esc(c["国旗"]) + "</span> " + M.countryLink(c.id) + "</b>" + M.md(y) + "</li>" : "";
        }).join("") + "</ul>";
      };
      h += MUN_lvBox("lv-quick", lvl(1), lvl(2), (top["早見表のやさしく"] || {})["説明"]);
    }

    var cols = top["早見表の列"] || ["国", "1.5℃・化石燃料フェーズアウト", "一番強いカード", "担当の難しさ（目安）"];
    var keys = ["1.5℃・化石燃料フェーズアウトへの姿勢", "一番強いカード", "担当の難しさ"];
    h += '<div class="tw"><table id="quick"><thead><tr><th scope="col">' + M.esc(cols[0]) + '</th><th scope="col">4分類</th>' +
      cols.slice(1).map(function (c) { return '<th scope="col">' + M.esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      cs.map(function (c) {
        var q = c["早見表"] || {};
        return '<tr data-id="' + M.esc(c.id) + '"><td><strong>' + M.countryLink(c.id) + '</strong></td><td><span class="chip ' + M.catClass(c["4分類"]) + '">' + M.esc(c["4分類"]) + "</span></td>" +
          keys.map(function (k) { return "<td>" + (M.isEmpty(q[k]) ? '<span class="muted">記載なし</span>' : M.md(q[k])) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
    h += '<p class="note-claim">早見表と各国のページは、それぞれ「その国の主張」をまとめたものです。</p>';

    h += "<h2>4分類で見る13か国</h2>";
    if (G) h += '<details class="dgfold"><summary>国の性格（4分類）はどう決まる？ 判定のフローチャート（図8-6）</summary>' + G.catFlow(site, cs) + "</details>";
    cats.forEach(function (k) {
      var members = cs.filter(function (c) { return c["4分類"] === k["名前"]; });
      h += '<section class="catsec" data-cat="' + M.esc(k["名前"]) + '"><h3><span class="chip ' + M.catClass(k["名前"]) + '">' + M.esc(k["名前"]) + "</span></h3>" +
        (k["説明"] ? M.blocks([].concat(k["説明"])) : "") +
        '<div class="cards">' + members.map(function (c) {
          return '<a class="card ' + M.catClass(c["4分類"]) + '" data-id="' + M.esc(c.id) + '" href="country.html#' + M.esc(c.id) + '"><div class="top"><span class="flag" aria-hidden="true">' + M.esc(c["国旗"]) +
            '</span><span class="nm">' + M.esc(c["国名"]) + '</span></div><div class="sub">' + M.md(c["ひとこと"] || "") + "</div></a>";
        }).join("") + "</div></section>";
    });

    if (G) h += '<section id="meetflow"><h2>会議の日の流れ</h2><p>会議のどの段階で、このサイトのどこを開けばよいかの目安です。担当国のボタンはページ上の「会議で使う」にあります。</p>' + G.meetingFlow() + "</section>";
    document.getElementById("main").innerHTML = h;
    if (G) G.init(document.getElementById("main"));

    var sel = [];
    function apply() {
      var n = 0;
      cs.forEach(function (c) {
        var ok = !sel.length || sel.indexOf(c["4分類"]) >= 0;
        if (ok) n++;
        document.querySelectorAll('[data-id="' + c.id + '"]').forEach(function (el) { el.hidden = !ok; });
      });
      document.querySelectorAll(".catsec").forEach(function (s) { s.hidden = sel.length && sel.indexOf(s.getAttribute("data-cat")) < 0; });
      document.getElementById("fcount").textContent = n + "か国を表示中";
    }
    document.getElementById("filters").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.id === "freset") {
        sel = [];
        document.querySelectorAll("#filters [aria-pressed]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      } else {
        var v = b.getAttribute("data-v"), i = sel.indexOf(v);
        if (i >= 0) sel.splice(i, 1); else sel.push(v);
        b.setAttribute("aria-pressed", i >= 0 ? "false" : "true");
      }
      apply();
    });
    apply();
  });
});
