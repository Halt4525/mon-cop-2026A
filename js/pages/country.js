/* 国別ページ（13か国共通のひな形）。country.html#usa のように国のidで切り替えます。
   #usa-info / #usa-prep / #usa-video / #usa-sources でタブを指定して開けます（ドイツは #germany-deep も）。 */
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

MUN.boot("country", function (d) {
  var M = MUN, cs = d.countries;
  var TABS = [
    { key: "stance", name: "交渉での立場" },
    { key: "info", name: "基本情報" },
    { key: "prep", name: "準備シート" },
    { key: "deep", name: "深掘り", only: "深掘り" },
    { key: "video", name: "動画" },
    { key: "sources", name: "出典" }
  ];
  var G = window.MUNDIAG; /* 12/23 D：図解（図8-10 ミニダッシュボード、図8-6 判定フロー、図8-8 会議の流れ） */
  return Promise.all([M.loadJSON("videos"), M.loadJSON("prep").catch(function () { return {}; }), G ? M.loadJSON("rankings").catch(function () { return null; }) : null, M.loadJSON("partner_index").catch(function () { return []; })]).then(function (r) {
    var videos = r[0] || {}, prep = r[1] || {}, rankings = r[2], partners = r[3];
    function parse() {
      var hsh = decodeURIComponent(location.hash.slice(1)), tab = "stance", id = hsh;
      TABS.forEach(function (tb) { if (hsh.slice(-tb.key.length - 1) === "-" + tb.key) { id = hsh.slice(0, -tb.key.length - 1); tab = tb.key; } });
      return { id: id, tab: tab };
    }
    function none(s) { return M.isEmpty(s) ? '<span class="muted">記載なし</span>' : ""; }

    function stance(c) {
      var h = '<p class="note-claim">このタブは「' + M.esc(c["国名"]) + "の主張」をまとめたものです。</p>" + M.blocks(c["交渉での立場"]);
      var w = c["科学の武器"];
      if (w) h += "<h3>科学の武器：" + M.md(w["見出し"]) + "</h3>" + M.blocks(w["内容"]);
      h += M.addInfo(c["追加情報"], "COP28での動きと、その後の参考情報");
      h += '<p class="no-print"><button type="button" class="btn" id="printbtn">このタブを印刷する</button> <span class="meta" id="printmsg"></span></p>';
      return h;
    }

    function info(c) {
      var s = c["基本情報"] || {}, rows = s["基本データ"] || [];
      var h = "<h2>" + M.md(s["見出し"] || "一目でわかる基本データ") + "</h2>";
      h += '<div class="tw"><table class="basic"><thead><tr><th scope="col">項目</th><th scope="col">値</th><th scope="col">年</th><th scope="col">出典</th></tr></thead><tbody>' +
        rows.map(function (x) {
          var src = (x["出典"] || []).map(function (o) {
            var u = M.safeURL(o["URL"]);
            return u ? '<a href="' + M.esc(u) + '" target="_blank" rel="noopener">' + M.esc(o["名前"]) + "</a>" : M.esc(o["名前"]);
          }).join("、");
          return '<tr><th scope="row">' + M.md(x["項目"]) + "</th><td>" + M.md(x["値"]) +
            (x["概算"] ? ' <span class="badge b-approx">概算</span>' : "") + (x["要確認"] ? ' <span class="badge b-check">要確認</span>' : "") +
            "</td><td>" + (M.isEmpty(x["年"]) ? none("") : M.esc(x["年"])) + "</td><td>" + (src || none("")) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
      h += '<p class="meta">「記載なし」は、ガイドの表にその欄の書き込みがなかったものです（推測では埋めていません）。</p>';
      h += (s["セクション"] || []).map(M.section).join("");
      return h;
    }

    function prepTab(c) {
      var b = (prep["国別"] || {})[c.id];
      var h = "<h2>" + M.esc(prep["題"] || "事前準備シート") + "</h2>";
      if (G) h += '<details class="dgfold"><summary>会議での交渉の進み方と、このシートの使い所（図8-8）</summary>' + G.meetingFlow({ id: "dg-meeting-prep" }) + "</details>";
      if (!b) return h + '<p class="muted">この国の準備シートはまだありません。</p>';
      h += '<div class="box">' + (prep["説明"] || []).map(function (x) { return "<p>" + M.md(x) + "</p>"; }).join("") +
        (prep["情報の時点"] ? '<p class="meta">情報の時点：' + M.esc(prep["情報の時点"]) + "</p>" : "") + "</div>";
      return h + M.blocks(b);
    }

    function deepTab(c) {
      var dp = c["深掘り"] || {};
      var h = "<h2>" + M.esc(c["国名"]) + "をもっと深く</h2>";
      h += '<div class="box">' + (dp["説明"] || []).map(function (x) { return "<p>" + M.md(x) + "</p>"; }).join("") + "</div>";
      h += '<ul class="deep-toc">' + (dp["セクション"] || []).map(function (sec) { return "<li>" + M.md(sec["見出し"]) + "</li>"; }).join("") + "</ul>";
      return h + (dp["セクション"] || []).map(M.section).join("");
    }

    function render() {
      var p = parse(), i = -1;
      cs.forEach(function (c, j) { if (c.id === p.id) i = j; });
      var main = document.getElementById("main");
      if (i < 0) {
        main.innerHTML = '<h1 class="ptitle">13か国</h1><p>見たい国を選んでください。</p><div class="cards">' + cs.map(function (c) {
          return '<a class="card ' + M.catClass(c["4分類"]) + '" href="country.html#' + M.esc(c.id) + '"><div class="top"><span class="flag" aria-hidden="true">' + M.esc(c["国旗"]) + '</span><span class="nm">' + M.esc(c["国名"]) +
            '</span></div><div><span class="chip ' + M.catClass(c["4分類"]) + '">' + M.esc(c["4分類"]) + '</span></div><div class="sub">' + M.md(c["ひとこと"] || "") + "</div></a>";
        }).join("") + "</div>";
        if (G) { main.insertAdjacentHTML("beforeend", '<details class="dgfold"><summary>国の性格（4分類）とは？ 判定のフローチャート（図8-6）</summary>' + G.catFlow(d.site, cs) + "</details>"); G.init(main); }
        document.title = "13か国｜" + d.site["サイト名"];
        return;
      }
      var c = cs[i], prev = cs[(i - 1 + cs.length) % cs.length], next = cs[(i + 1) % cs.length];
      document.title = c["国名"] + "｜" + d.site["サイト名"];
      var q = c["早見表"] || {};
      var h = '<div class="c-head ' + M.catClass(c["4分類"]) + '"><span class="flag" aria-hidden="true">' + M.esc(c["国旗"]) + "</span><div><h1>" + M.esc(c["国名"]) + "</h1>" +
        (c["正式名"] ? '<div class="meta">' + M.esc(c["正式名"]) + "</div>" : "") +
        '<span class="chip ' + M.catClass(c["4分類"]) + '">' + M.esc(c["4分類"]) + "</span>" +
        (c["ひとこと"] ? '<span class="catch">' + M.md(c["ひとこと"]) + "</span>" : "") + "</div></div>";
      /* 12/23 E：国名の下に、この国のレベル1・2（countries.json の やさしく）。下の早見表とタブの本文はレベル3 */
      var ys = c["やさしく"];
      if (ys) h += MUN_lvBox("lv-" + c.id, "<p>" + M.md(ys["レベル1"]) + "</p>", "<p>" + M.md(ys["レベル2"]) + "</p>", c["国名"] + "の主張を、やさしい言葉でまとめました。下の早見表とタブの本文はレベル3（難しい）です。");
      h += '<dl class="facts"><div><dt>1.5℃・化石燃料フェーズアウト</dt><dd>' + (M.md(q["1.5℃・化石燃料フェーズアウトへの姿勢"]) || none("")) + "</dd></div>" +
        "<div><dt>一番強いカード</dt><dd>" + (M.md(q["一番強いカード"]) || none("")) + "</dd></div>" +
        "<div><dt>担当の難しさ（目安）</dt><dd>" + (M.md(q["担当の難しさ"]) || none("")) + "</dd></div></dl>";
      h += '<p class="page-asof">情報の時点：' + M.esc(c["情報の時点"]) + "（「追加情報」の印はガイドに加えて調べたこと）</p>";
      /* 図8-10：国名と「ひとこと」の下。スマホでは閉じた状態（タブまでの距離を短くする）、パソコンでは開いた状態 */
      if (G && rankings) h += '<details class="dgfold dgdash"' + (window.matchMedia && matchMedia("(min-width: 761px)").matches ? " open" : "") + '><summary>' + M.esc(c["国名"]) + "のミニダッシュボード（排出・責任・姿勢・同じグループの国）</summary>" + G.dashboard(c, rankings, d.site, cs) + "</details>";
      h += '<p class="l45-link"><a class="btn" href="level45.html#' + M.esc(c.id) + '">' + M.esc(c["国名"]) + "を専門レベル（難易度4〜5）で読む</a></p>";
      /* 組む国ガイド：公開済みの国だけ */
      var pt = partners.filter(function (x) { return x.id === c.id && x.items; })[0];
      if (pt) h += '<a class="box aus-entry" href="partners.html#' + M.esc(c.id) + '"><h4>オーストラリアが' + M.esc(c["国名"]) + 'と組むには</h4><span class="meta">組む国ガイド：' + pt.items.length + "項目、A4で" + pt.pages + "ページ分。組める文の案、想定問答、話し方</span></a>";
      if (c.id === "australia") h += M.partnerLinks(partners, "組む国ガイド：この国と組むには");
      if (c.id === "australia") h += '<p><a class="btn primary" href="australia.html">オーストラリア深掘り（本冊50項目・COP28での動き20項目）を読む</a></p>';
      var tabs = TABS.filter(function (tb) { return !tb.only || c[tb.only]; });
      if (!tabs.some(function (tb) { return tb.key === p.tab; })) p.tab = "stance";
      h += '<div class="tabs" role="tablist">' + tabs.map(function (tb) {
        return '<button type="button" role="tab" id="t-' + tb.key + '" aria-controls="p-' + tb.key + '" aria-selected="' + (tb.key === p.tab) + '" data-tab="' + tb.key + '">' + tb.name + "</button>";
      }).join("") + "</div>";
      var body = { stance: stance(c), info: info(c), prep: prepTab(c), deep: tabs.some(function (tb) { return tb.key === "deep"; }) ? deepTab(c) : "", video: M.videoBlock((videos["国別"] || {})[c.id]), sources: "<h2>出典</h2>" + M.sourceList(c["出典"]) };
      tabs.forEach(function (tb) {
        h += '<div class="tabpanel" role="tabpanel" id="p-' + tb.key + '" data-tab="' + tb.key + '" aria-labelledby="t-' + tb.key + '"' + (tb.key === p.tab ? "" : " hidden") + ">" + body[tb.key] + "</div>";
      });
      h += '<nav class="pn" aria-label="前後の国"><a href="country.html#' + M.esc(prev.id) + '">← ' + M.esc(prev["国旗"] + " " + prev["国名"]) + '</a><a href="country.html#' + M.esc(next.id) + '">' + M.esc(next["国旗"] + " " + next["国名"]) + " →</a></nav>";
      main.innerHTML = h;
      if (G) G.init(main);
      window.scrollTo(0, 0);
    }

    document.getElementById("main").addEventListener("click", function (e) {
      var b = e.target.closest("[role=tab]");
      if (b) {
        var k = b.getAttribute("data-tab");
        document.querySelectorAll("[role=tab]").forEach(function (x) {
          var on = x === b;
          x.setAttribute("aria-selected", on);
          document.getElementById("p-" + x.getAttribute("data-tab")).hidden = !on;
        });
        document.querySelectorAll("#main video").forEach(function (v) { if (k !== "video") v.pause(); });
        if (history.replaceState) history.replaceState(null, "", "#" + parse().id + (k === "stance" ? "" : "-" + k));
        return;
      }
      if (e.target.id === "printbtn") {
        try { window.print(); } catch (err) {
          document.getElementById("printmsg").textContent = "この画面では印刷できません。ブラウザで直接開いてください。";
        }
      }
    });
    window.addEventListener("hashchange", render);
    render();
  });
});
