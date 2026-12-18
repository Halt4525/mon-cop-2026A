/* 共通の部品：ヘッダー・ナビ・検索・共有・データの読み込み・本文（ブロック）・表・動画
   中身は data/*.json だけを書き換えれば全ページに反映されます。 */
(function () {
  "use strict";

  var PAGES = [
    { href: "index.html", name: "トップ", key: "index", words: "早見表 13か国 4分類 入門動画 COP31" },
    { href: "basics.html", name: "議題の基礎", key: "basics", words: "配布資料 オーバーシュート 1.5℃ CO2除去 気象 科学 COP31 最新" },
    { href: "data.html", name: "データ比較", key: "data", words: "ランキング 累積排出 年間排出 一人あたり 削減 除去 方法" },
    { href: "conflicts.html", name: "対立軸と派閥", key: "conflicts", words: "2軸 交渉グループ 派閥 主戦場 落としどころ" },
    { href: "country.html", name: "13か国", key: "country", words: "国別 基本情報 立場" },
    { href: "videos.html", name: "動画", key: "videos", words: "動画 入門編 解説" },
    { href: "glossary.html", name: "キーワード", key: "glossary", words: "用語 キーワード" },
    { href: "sources.html", name: "出典", key: "sources", words: "出典 参考文献" }
  ];

  /* データの読み込み
     ・サーバー（GitHub Pages など）では data/*.json を読みます。
     ・HTMLをダブルクリックで開いたとき（file://）は、ブラウザがJSONの読み込みを止めるので、
       同じ中身の data/*.js（window.MUN_DATA）を使います。data/*.js は make_data_js で作り直します。 */
  var cache = {};
  var LOCAL = location.protocol === "file:";
  function fromJS(name) {
    var d = window.MUN_DATA && window.MUN_DATA[name];
    if (d === undefined) throw new Error("data/" + name + ".js が見つかりません。make_data_js を実行してください。");
    return d;
  }
  function loadJSON(name) {
    if (!cache[name]) {
      if (LOCAL) {
        cache[name] = new Promise(function (ok) { ok(fromJS(name)); });
      } else {
        cache[name] = fetch("data/" + name + ".json", { cache: "no-cache" }).then(function (r) {
          if (!r.ok) throw new Error(name + ".json を読み込めませんでした（" + r.status + "）");
          return r.json();
        }).catch(function (err) {
          if (window.MUN_DATA && window.MUN_DATA[name] !== undefined) return window.MUN_DATA[name];
          throw err;
        });
      }
    }
    return cache[name];
  }

  /* 文字の扱い */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isEmpty(s) { return s == null || String(s).trim() === ""; }
  function safeURL(u) {
    u = String(u || "").trim();
    return /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : "";
  }
  /* 本文の書き方：**太字**、[文字](https://…)、{{まだ書いていない所}} */
  function md(s) {
    if (s == null) return "";
    var h = esc(s);
    h = h.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, function (m, a, u) {
      u = u.replace(/&amp;/g, "&");
      return safeURL(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + a + "</a>" : a;
    });
    h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/\{\{([^{}]*)\}\}/g, '<span class="ph" title="まだ書いていない所">$1</span>');
    h = h.replace(/^【追加情報】/, '<span class="badge b-add">追加情報</span> ');
    return h;
  }
  function plain(s) { return String(s || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, ""); }

  /* 国の一覧（リンク用） */
  var countryIndex = {};
  function setCountries(list) {
    countryIndex = {};
    (list || []).forEach(function (c) { countryIndex[c.id] = c; countryIndex[c["国名"]] = c; });
  }
  function catClass(cat) { return "cat cat-" + String(cat || "").replace(/[^\w\u3000-\u9fff]/g, ""); }
  function countryLink(nameOrId, suffix) {
    var c = countryIndex[nameOrId];
    if (!c) return esc(nameOrId);
    return '<a class="clink" href="country.html#' + esc(c.id + (suffix || "")) + '">' + esc(c["国名"]) + "</a>";
  }

  /* 表 */
  var tableNo = 0;
  function table(tb, opt) {
    opt = opt || {};
    var cols = tb["列"] || [], id = "tb" + (++tableNo);
    var h = '<div class="tw"><table id="' + id + '"' + (opt.sort ? ' class="sortable"' : "") + ">";
    if (!isEmpty(tb["表題"])) h += "<caption>" + md(tb["表題"]) + "</caption>";
    h += "<thead><tr>" + cols.map(function (c, i) {
      var inner = md(c);
      if (opt.sort) inner = '<button type="button" class="sort" data-col="' + i + '">' + inner + "</button>";
      return '<th scope="col">' + inner + "</th>";
    }).join("") + "</tr></thead><tbody>";
    (tb["行"] || []).forEach(function (row) {
      var hl = row.some(function (c) { return /^\s*\*\*[^*]+\*\*\s*$/.test(c) && countryIndex[plain(c).trim()]; });
      h += "<tr" + (hl ? ' class="hl"' : "") + ">" + row.map(function (cell, i) {
        var txt = plain(cell).trim();
        var v = countryIndex[txt] && /^(\*\*)?[^\[]+(\*\*)?$/.test(cell) ? '<strong>' + countryLink(txt) + "</strong>" : md(cell);
        return '<td data-l="' + esc(plain(cols[i] || "")) + '">' + v + "</td>";
      }).join("") + "</tr>";
    });
    return h + "</tbody></table></div>";
  }
  function sortHandler(e) {
    var b = e.target.closest("button.sort");
    if (!b) return;
    var tbl = b.closest("table"), col = +b.getAttribute("data-col");
    var dir = b.getAttribute("data-dir") === "asc" ? "desc" : "asc";
    tbl.querySelectorAll("button.sort").forEach(function (x) { x.removeAttribute("data-dir"); });
    b.setAttribute("data-dir", dir);
    var body = tbl.tBodies[0], rows = Array.prototype.slice.call(body.rows);
    function num(r) {
      var s = (r.cells[col] ? r.cells[col].textContent : "").replace(/,/g, "");
      var m = s.match(/-?\d+(\.\d+)?/);
      return m ? parseFloat(m[0]) : null;
    }
    rows.sort(function (a, b2) {
      var x = num(a), y = num(b2);
      if (x === null && y === null) return 0;
      if (x === null) return 1;
      if (y === null) return -1;
      return dir === "asc" ? x - y : y - x;
    });
    rows.forEach(function (r) { body.appendChild(r); });
  }

  /* 本文のブロック：文字列＝段落、{"箇条書き"}、{"番号"}、{"表"}、{"見出し"}、{"小見出し"}、{"図"}、{"追加情報"} */
  function blocks(arr, opt) {
    opt = opt || {};
    if (arr == null) return "";
    if (!Array.isArray(arr)) arr = [arr];
    return arr.map(function (b) {
      if (typeof b === "string") return "<p>" + md(b) + "</p>";
      if (!b || typeof b !== "object") return "";
      if (b["箇条書き"]) return "<ul>" + b["箇条書き"].map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ul>";
      if (b["番号"]) return "<ol>" + b["番号"].map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ol>";
      if (b["表"]) return table(b["表"], { sort: !!b["並べ替え"] });
      if (b["見出し"]) return "<h3>" + md(b["見出し"]) + "</h3>";
      if (b["小見出し"]) return "<h4>" + md(b["小見出し"]) + "</h4>";
      if (b["図"]) return '<figure class="slot"><img src="' + esc(b["図"]) + '" alt="' + esc(plain(b["説明"] || "図")) + '" loading="lazy"><figcaption>' + md(b["説明"]) + "</figcaption></figure>";
      if (b["追加情報"]) return addInfo(b["追加情報"], b["題"]);
      return "";
    }).join("");
  }
  function section(sec) {
    return '<section id="' + esc(sec.id) + '"><h2>' + md(sec["見出し"]) + "</h2>" + blocks(sec["内容"]) + "</section>";
  }
  function toc(secs) {
    return '<nav class="box toc" aria-label="このページの目次"><b>このページの目次</b><ol>' +
      secs.map(function (s) { return '<li><a href="#' + esc(s.id) + '">' + md(s["見出し"]) + "</a></li>"; }).join("") + "</ol></nav>";
  }

  /* ガイドの後に調べた情報。出典と年を必ず添える */
  function addInfo(items, title) {
    if (!items || !items.length) return "";
    return '<div class="addinfo"><div class="addinfo-h"><span class="badge b-add">追加情報</span> ' + esc(title || "ガイドの後に調べたこと") + "</div><ul>" +
      items.map(function (x) {
        var u = safeURL(x["URL"]);
        var src = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(x["出典名"]) + "</a>" : esc(x["出典名"] || "出典未記入");
        return "<li>" + md(x["文"]) + '<span class="meta">' + esc(x["年"] || "年未記入") + "　出典：" + src +
          (x["確かさ"] === "報道で確認" ? "（報道）" : "") + "</span></li>";
      }).join("") + "</ul></div>";
  }

  /* 出典の並び（[{名前, URL}]） */
  function sourceList(arr) {
    if (!arr || !arr.length) return '<p class="empty">（出典の記載なし）</p>';
    return "<ul>" + arr.map(function (s) {
      var u = safeURL(s["URL"]);
      return "<li>" + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + md(s["名前"]) + "</a>" : md(s["名前"])) + "</li>";
    }).join("") + "</ul>";
  }

  /* 動画：最初のコマ（サムネイル）に再生マークを重ね、押すと再生 */
  function extEmbed(u) {
    u = safeURL(u);
    if (!u) return "";
    var m;
    if ((m = u.match(/^https:\/\/(?:www\.)?youtube\.com\/watch\?(?:.*&)?v=([\w-]{6,})/i)) || (m = u.match(/^https:\/\/youtu\.be\/([\w-]{6,})/i)) ||
        (m = u.match(/^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/(?:embed|shorts)\/([\w-]{6,})/i)))
      return "https://www.youtube-nocookie.com/embed/" + m[1] + "?autoplay=1&rel=0";
    if ((m = u.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]{10,})/i)) || (m = u.match(/^https:\/\/drive\.google\.com\/open\?id=([\w-]{10,})/i)))
      return "https://drive.google.com/file/d/" + m[1] + "/preview";
    return "";
  }
  function localOK(f) {
    if (isEmpty(f)) return "";
    f = String(f).trim();
    return /^[\w\-./]+\.(mp4|webm|jpg|jpeg|png|webp)$/i.test(f) && f.indexOf("..") < 0 ? f : "";
  }
  var vid = 0;
  function player(v) {
    var uid = "v" + (++vid);
    var ext = extEmbed(v["外部URL"]), file = localOK(v["動画ファイル"]), poster = localOK(v["サムネイル"]);
    var label = esc(v["タイトル"] || "動画");
    var bg = poster ? ' style="background-image:url(\'' + esc(poster) + '\')"' : "";
    var cover = '<button type="button" class="vcover" data-play="' + uid + '" aria-label="' + label + 'を再生"' + bg + '><span class="vplay" aria-hidden="true"></span><span class="vlen">▶ 再生' + (v["長さ"] ? "（" + esc(v["長さ"]) + "）" : "") + "</span></button>";
    if (ext) return '<div class="player" id="' + uid + '" data-embed="' + esc(ext) + '" data-title="' + label + '">' + cover + "</div>";
    if (file) return '<div class="player" id="' + uid + '"><video src="' + esc(file) + '"' + (poster ? ' poster="' + esc(poster) + '"' : "") +
      ' controls preload="none" playsinline></video>' + cover + "</div>";
    return '<div class="player pending" role="img" aria-label="動画は準備中"><b>準備中</b></div>';
  }
  function playHandler(e) {
    var b = e.target.closest("button[data-play]");
    if (!b) return;
    var box = document.getElementById(b.getAttribute("data-play"));
    if (!box) return;
    var emb = box.getAttribute("data-embed");
    if (emb) {
      box.innerHTML = '<iframe src="' + esc(emb) + '" title="' + (box.getAttribute("data-title") || "動画") +
        '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
      return;
    }
    var v = box.querySelector("video");
    b.remove();
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function videoBlock(v, opt) {
    opt = opt || {};
    if (!v) return '<p class="empty">動画のデータがありません。</p>';
    var h = '<div class="video">' + (opt.noTitle ? "" : "<h3>" + md(v["タイトル"]) + "</h3>") + player(v);
    h += '<div class="vmeta"><span>長さ：' + esc(v["長さ"] || "（未記入）") + "</span><span>情報の時点：" + esc(v["情報の時点"] || "（未記入）") + "</span>" +
      (v["字幕のみ"] !== false ? '<span class="badge b-approx">字幕のみ（音声なし）</span>' : "") + "</div>";
    var rest = "";
    if (v["動画の流れ"] && v["動画の流れ"].length) rest += "<h4>動画の流れ</h4><ol class=\"flow\">" + v["動画の流れ"].map(function (s) { return "<li>" + md(s) + "</li>"; }).join("") + "</ol>";
    if (!isEmpty(v["確かめる数字"])) rest += "<h4>動画で使った数字</h4><p class=\"small\">" + md(v["確かめる数字"]) + "</p>";
    if (v["出典"] && v["出典"].length) rest += "<h4>出典</h4>" + sourceList(v["出典"]);
    if (rest) h += opt.collapse ? "<details><summary>動画の流れ・使った数字・出典</summary>" + rest + "</details>" : rest;
    return h + "</div>";
  }

  /* 共有（LINEなど）。パソコンの中のファイルは、そのままでは送れない */
  function shareURL() { return location.href.split("#")[0] + location.hash; }
  function shareHandler(e) {
    var b = e.target.closest("#share");
    if (!b) return;
    var box = document.getElementById("sharebox");
    if (LOCAL) {
      box.innerHTML = "<p><b>このページはパソコンの中のファイルなので、このままではスマホやLINEに送れません。</b></p><p>サイトをネット上に置くと送れるようになります。やり方は README.md の「スマホやLINEで見られるようにする」にあります。</p>";
      box.hidden = !box.hidden;
      return;
    }
    var url = shareURL(), title = document.title;
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
    box.innerHTML = '<p><a class="btn line" href="https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">LINEで送る</a> ' +
      '<button type="button" class="btn" id="copyurl">URLをコピー</button></p><p class="meta">' + esc(url) + "</p>";
    box.hidden = !box.hidden;
  }
  function copyHandler(e) {
    if (!e.target.closest("#copyurl")) return;
    var url = shareURL(), btn = e.target.closest("#copyurl");
    var done = function () { btn.textContent = "コピーしました"; };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () {}); else { window.prompt("このURLをコピーしてください", url); }
  }

  /* ヘッダー・ナビ・フッター */
  function shell(active, site) {
    var head = document.createElement("header");
    head.className = "site-head";
    head.innerHTML = '<div class="wrap"><a class="brand" href="index.html"><span class="dot" aria-hidden="true"></span>' + esc(site["サイト名"]) + "</a>" +
      '<div class="search" role="search"><input type="search" id="q" placeholder="国名・キーワードで検索" aria-label="国名・キーワードで検索" autocomplete="off"><div class="search-res" id="qres" role="listbox"></div></div>' +
      '<button type="button" class="btn share no-print" id="share" aria-controls="sharebox">共有</button></div><div class="wrap"><div id="sharebox" class="sharebox" hidden></div></div>';
    var nav = document.createElement("nav");
    nav.className = "main";
    nav.setAttribute("aria-label", "ページ");
    nav.innerHTML = '<div class="wrap">' + PAGES.map(function (p) {
      return '<a href="' + p.href + '"' + (p.key === active ? ' class="on" aria-current="page"' : "") + ">" + p.name + "</a>";
    }).join("") + "</div>";
    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(head, nav);
    var foot = document.createElement("footer");
    foot.className = "site-foot";
    foot.innerHTML = '<div class="wrap">' + esc(site["サイト名"]) + "　／　議題：" + esc(site["議題"]) + "<br>情報の時点：" + esc(site["情報の時点"]) +
      (LOCAL ? '<p class="meta">パソコン上で開いています（data/*.js から表示）。JSONを書き換えたら make_data_js を実行してください。</p>' : "") +
      "<p>各国の立場は「その国の主張」として紹介しています。特定の政治家や政党を評価するものではありません。数値には年と出典を添えています。ガイドの後に調べたことには「追加情報」の印を付けています。</p></div>";
    document.body.appendChild(foot);
  }

  function initSearch(site, countries, glossary) {
    var q = document.getElementById("q"), res = document.getElementById("qres");
    if (!q) return;
    var idx = [];
    countries.forEach(function (c) {
      idx.push({ label: c["国旗"] + " " + c["国名"], sub: "13か国 ・ " + c["4分類"], href: "country.html#" + c.id,
        text: [c["国名"], c["正式名"], c.id, c["4分類"], c["ひとこと"]].join(" ") });
    });
    (glossary || []).forEach(function (g, i) {
      idx.push({ label: g["用語"], sub: "キーワード", href: "glossary.html#term-" + (i + 1), text: g["用語"] + " " + g["意味"] });
    });
    PAGES.forEach(function (p) { idx.push({ label: p.name, sub: "ページ", href: p.href, text: p.name + " " + p.words }); });
    function secs(list, page, pname) {
      (list || []).forEach(function (s) {
        idx.push({ label: plain(s["見出し"]), sub: pname, href: page + "#" + s.id, text: plain(s["見出し"]) });
        (s["内容"] || []).forEach(function (b) {
          if (b && b["見出し"]) idx.push({ label: plain(b["見出し"]), sub: pname, href: page + "#" + s.id, text: plain(b["見出し"]) });
        });
      });
    }
    secs(site["議題の基礎"], "basics.html", "議題の基礎");
    secs(site["対立軸と派閥"], "conflicts.html", "対立軸と派閥");
    function run() {
      var v = q.value.trim().toLowerCase();
      if (!v) { res.classList.remove("on"); res.innerHTML = ""; return; }
      var hits = idx.filter(function (x) { return x.text.toLowerCase().indexOf(v) >= 0; }).slice(0, 12);
      res.innerHTML = hits.length ? hits.map(function (x) {
        return '<a href="' + esc(x.href) + '" role="option">' + esc(x.label) + "<small>" + esc(x.sub) + "</small></a>";
      }).join("") : '<a aria-disabled="true">見つかりませんでした<small>別のことばで試してください</small></a>';
      res.classList.add("on");
    }
    q.addEventListener("input", run);
    q.addEventListener("focus", run);
    q.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { q.value = ""; run(); }
      if (e.key === "Enter") { var a = res.querySelector("a[href]"); if (a) location.href = a.getAttribute("href"); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".search")) res.classList.remove("on"); });
  }

  function applyCatColors(site) {
    var map = { "先進国": "--c-developed", "新興排出国": "--c-emerging", "化石燃料生産国": "--c-fossil", "脆弱国": "--c-vulnerable" };
    (site["4分類"] || []).forEach(function (k) {
      if (map[k["名前"]] && /^#[0-9a-f]{3,8}$/i.test(k["色"] || "")) document.documentElement.style.setProperty(map[k["名前"]], k["色"]);
    });
  }

  function fail(err) {
    var m = document.getElementById("main") || document.body;
    m.innerHTML = '<div class="box"><b>データを読み込めませんでした。</b><p>' + esc(err.message || err) +
      "</p><p class=\"meta\">パソコンで開いている場合は、mun_site フォルダの make_data_js.bat（Mac は tools/make_data_js.py）を実行してから、もう一度開いてください。</p></div>";
  }

  /* ページの準備：共通データを読んでから、各ページの描画を呼ぶ */
  function boot(active, render) {
    Promise.all([loadJSON("site"), loadJSON("countries"), loadJSON("glossary")]).then(function (r) {
      var site = r[0], countries = r[1], glossary = r[2];
      setCountries(countries);
      applyCatColors(site);
      shell(active, site);
      initSearch(site, countries, glossary);
      document.addEventListener("click", playHandler);
      document.addEventListener("click", sortHandler);
      document.addEventListener("click", shareHandler);
      document.addEventListener("click", copyHandler);
      return render({ site: site, countries: countries, glossary: glossary });
    }).then(function () {
      var id = decodeURIComponent(location.hash.slice(1));
      if (id && active !== "country") { var el = document.getElementById(id); if (el) el.scrollIntoView(); }
    }).catch(fail);
  }

  window.MUN = {
    boot: boot, loadJSON: loadJSON, esc: esc, md: md, plain: plain, isEmpty: isEmpty, safeURL: safeURL,
    table: table, blocks: blocks, section: section, toc: toc, addInfo: addInfo, sourceList: sourceList,
    countryLink: countryLink, catClass: catClass, videoBlock: videoBlock
  };
})();
