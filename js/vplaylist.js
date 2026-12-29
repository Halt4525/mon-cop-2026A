/* 組む国の動画を、国ごとに続けて再生する枠
   MUNPL.html(id, title) で枠の HTML を作り、MUNPL.start(root, lists, ids, first) で動かす。
   lists[国id] = [{タイトル, 短い題, 動画ファイル, サムネイル, 長さ, 動画の流れ, 出典}, …]（上から順に再生）
   1本終わると次の動画へ進む（「続けて再生」を外すと止まる）。最後の動画のあとは止まる。 */
window.MUNPL = (function () {
  var M = window.MUN, esc = M.esc;
  function ok(f) { f = String(f || ""); return /^[\w\-./]+\.(mp4|jpg)$/i.test(f) && f.indexOf("..") < 0 ? f : ""; }
  function html(sel) {
    return '<div class="vpl">' + (sel ? '<label class="vpl-sel no-print"><span>国を選ぶ</span><select></select></label>' : "") +
      '<div class="player vpl-player"><video controls playsinline preload="none"></video>' +
      '<button type="button" class="vcover vpl-cover" aria-label="再生"><img class="vposter" alt="" decoding="async"><span class="vplay" aria-hidden="true"></span><span class="vlen"></span></button></div>' +
      '<div class="vpl-bar"><p class="vpl-now" aria-live="polite"></p><label class="vpl-auto no-print"><input type="checkbox" checked> 続けて再生</label></div>' +
      '<ol class="vpl-list"></ol><details class="vpl-more"><summary>この動画の流れと出典</summary><div class="vpl-detail"></div></details></div>';
  }
  function start(root, lists, names, first) {
    var v = root.querySelector("video"), cover = root.querySelector(".vpl-cover"), img = cover.querySelector("img"),
      len = cover.querySelector(".vlen"), now = root.querySelector(".vpl-now"), ol = root.querySelector(".vpl-list"),
      auto = root.querySelector(".vpl-auto input"), det = root.querySelector(".vpl-detail"), sel = root.querySelector("select");
    var cid = first, list = [], i = 0;
    function detail(x) {
      var h = "";
      if (x["動画の流れ"] && x["動画の流れ"].length) h += "<h4>動画の流れ</h4><ol class=\"flow\">" + x["動画の流れ"].map(function (s) { return "<li>" + M.md(s) + "</li>"; }).join("") + "</ol>";
      if (x["出典"] && x["出典"].length) h += "<h4>出典</h4><ul>" + x["出典"].map(function (s) {
        var u = /^https:\/\/[^\s"'<>]+$/i.test(s["URL"] || "") ? s["URL"] : "";
        return "<li>" + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(s["名前"]) + "</a>" : esc(s["名前"])) + "</li>";
      }).join("") + "</ul>";
      return h || '<p class="muted small">（記載なし）</p>';
    }
    function load(k, play) {
      i = k;
      var x = list[i];
      v.src = ok(x["動画ファイル"]);
      v.poster = ok(x["サムネイル"]);
      img.src = ok(x["サムネイル"]);
      len.textContent = "▶ 再生（" + x["長さ"] + "）";
      cover.setAttribute("aria-label", x["タイトル"] + "を再生");
      now.innerHTML = "<b>" + (i + 1) + " / " + list.length + "</b>　" + esc(x["タイトル"]);
      ol.querySelectorAll("button").forEach(function (b, j) {
        b.classList.toggle("on", j === i);
        if (j === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
      det.innerHTML = detail(x);
      if (play) { cover.hidden = true; var p = v.play(); if (p && p.catch) p.catch(function () { cover.hidden = false; }); }
      else cover.hidden = false;
    }
    function country(id, play) {
      cid = id; list = lists[id] || [];
      ol.innerHTML = list.map(function (x, j) {
        return '<li><button type="button" data-i="' + j + '"><img src="' + esc(ok(x["サムネイル"])) + '" alt="" loading="lazy" decoding="async" width="96" height="54"><span><b>' +
          (j + 1) + ". " + esc(x["短い題"]) + "</b><span class=\"muted small\">" + esc(x["長さ"]) + "</span></span></button></li>";
      }).join("");
      if (sel) sel.value = id;
      if (list.length) load(0, play);
    }
    if (sel) {
      sel.innerHTML = Object.keys(lists).map(function (id) { return '<option value="' + esc(id) + '">' + esc(names[id] || id) + "（" + lists[id].length + "本）</option>"; }).join("");
      sel.addEventListener("change", function () { country(sel.value, false); });
    }
    cover.addEventListener("click", function () { cover.hidden = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    ol.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (b) load(+b.getAttribute("data-i"), true); });
    v.addEventListener("ended", function () { if (auto.checked && i + 1 < list.length) load(i + 1, true); });
    country(first, false);
    return { country: country };
  }
  /* videos.json から国ごとの並びを作る：国別の概要動画 → 前半 → 後半 */
  function lists(vj) {
    var per = vj["国別"] || {}, pt = vj["組む国"] || {}, out = {};
    Object.keys(pt).forEach(function (id) {
      var o = per[id], l = [];
      if (o && ok(o["動画ファイル"])) l.push({ "タイトル": o["タイトル"], "短い題": "概要（全体の動画）", "動画ファイル": o["動画ファイル"], "サムネイル": o["サムネイル"], "長さ": o["長さ"], "動画の流れ": o["動画の流れ"], "出典": o["出典"] });
      out[id] = l.concat(pt[id]);
    });
    return out;
  }
  return { html: html, start: start, lists: lists };
})();
