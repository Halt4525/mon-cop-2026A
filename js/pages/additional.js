/* COP28と科学（2023年時点）：site.json の「COP28」と「最新の科学」を表示する。
   議論はCOP28（2023年12月13日閉幕）までの情報で行う。2024〜2026年の情報は「（参考・年：…）」として最後に分けて出す。 */
MUN.boot("additional", function (d) {
  var M = MUN, s = d.site;
  function isRef(x) { return /^（参考/.test(String((x && x["文"]) || "")); }
  function part(id, sec, refTitle) {
    if (!sec) return "";
    var items = sec["追加情報"] || [];
    var main = items.filter(function (x) { return !isRef(x); }), ref = items.filter(isRef);
    var h = '<section id="' + id + '"><h2>' + M.md(sec["見出し"]) + "</h2>";
    if (sec["説明"]) h += M.blocks([sec["説明"]]);
    h += M.blocks(sec["内容"] || []);
    h += M.addInfo(main, "出典つきのメモ（2023年12月13日まで）");
    if (ref.length) {
      h += "<h3>" + M.esc(refTitle) + "</h3><p class=\"meta\">議論の土台にはしません。消さずに参考として残しています。</p>" +
        M.addInfo(ref, refTitle).replace('class="addinfo"', 'class="addinfo addinfo-ref"');
    }
    return h + "</section>";
  }
  var secs = [];
  if (s["COP28"]) secs.push({ id: "cop28", "見出し": s["COP28"]["見出し"] });
  if (s["最新の科学"]) secs.push({ id: "latest", "見出し": s["最新の科学"]["見出し"] });
  var h = '<h1 class="ptitle">COP28と科学（2023年時点）</h1><p class="page-asof">情報の時点：' + M.esc(s["情報の時点"]) + "</p>" +
    "<p>会議ガイドの議場であるCOP28で実際に決まったことと、2023年12月までに出た科学の数字です。会議ガイドの論点（①「1.5℃目標」の達成に向けた手段、②ロス＆ダメージ基金）と対応させています。" +
    '会議ガイドの決まりとアウトオブアジェンダは<a href="basics.html#guide">議題の基礎</a>の先頭にあります。</p>' + M.toc(secs);
  h += part("cop28", s["COP28"], "（参考）2026年のCOP31で起きたこと");
  h += part("latest", s["最新の科学"], "（参考）2024〜2026年に出た数字");
  var main = document.getElementById("main");
  main.innerHTML = h;
  /* 12/23 D：図解。図8-5（タイムライン）を COP28 の節の頭、図8-11（炭素予算）を科学の節の頭に */
  var G = window.MUNDIAG;
  if (G) {
    var h1 = main.querySelector("#cop28 > h2"), h2 = main.querySelector("#latest > h2");
    if (h1) h1.insertAdjacentHTML("afterend", G.copTimeline(s));
    if (h2) h2.insertAdjacentHTML("afterend", G.budgetGauge(s));
    G.init(main);
  }
});
