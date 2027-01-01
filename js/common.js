/* 共通の部品：ローディング画面・ヘッダー・ナビ・検索・データの読み込み・本文（ブロック）・表・動画
   中身は data/*.json だけを書き換えれば全ページに反映されます。 */
(function () {
  "use strict";

  var PAGES = [
    { href: "index.html", name: "トップ", key: "index", words: "早見表 13か国 国の性格 4分類 入門動画" },
    { href: "index.html#meeting", name: "会議で使う", key: "meeting", words: "会議中 当日に持つ4枚 完成版のスピーチ 早見表 スピーチの下書き（古い版） スピーチ原稿メモ 交渉での立場 担当国 一番強いカード" },
    { href: "basics.html", name: "議題の基礎", key: "basics", words: "配布資料 オーバーシュート 1.5℃ CO2除去 気象 科学" },
    { href: "additional.html", name: "COP28と科学", key: "additional", words: "COP28の結果と科学 2023年時点 COP28 ドバイ UAEコンセンサス グローバル・ストックテイク GST 損失と損害基金 世界の適応目標 科学の数字 追加情報" },
    { href: "data.html", name: "データ比較", key: "data", words: "ランキング 累積排出 年間排出 一人あたり 削減 除去 方法" },
    { href: "conflicts.html", name: "対立軸と派閥", key: "conflicts", words: "2軸 交渉グループ 交渉の派閥 主戦場 落としどころ" },
    { href: "country.html", name: "13か国", key: "country", words: "国別 基本情報 立場 準備シート" },
    { href: "level45.html", name: "専門の深掘り", key: "level45", words: "難易度4 難易度5 レベル4 レベル5 専門 深掘り 根拠 反論 返し 一言 武器" },
    { href: "australia.html", name: "オーストラリア深掘り", key: "australia", words: "担当国 豪州 本冊 50項目 別冊 COP28での動き 20項目 交渉カード 会議カード 当日に持つ4枚 返し 読み替え表 スピーチ 成果文書 対応表 用語 略語" },
    { href: "partners.html", name: "組む国ガイド", key: "partners", words: "組む国 パートナー 協力 二国間 共同提案 想定問答 論点 話し方 オーストラリアと組む" },
    { href: "videos.html", name: "動画", key: "videos", words: "動画 入門編 解説" },
    { href: "glossary.html", name: "キーワード", key: "glossary", words: "用語 キーワード" },
    { href: "sources.html", name: "出典", key: "sources", words: "出典 参考文献" }
  ];

  /* データの読み込み
     ・どのページも data/*.js（window.MUN_DATA）だけを使います（.json は読みません。二重に読まないため）。
       ダブルクリックで開いたとき（file://）も、GitHub Pages でも同じ方法で動きます。
     ・各HTMLには、そのページで使う data/*.js だけを <script> で書いてあります。
       足りないもの（例：検索で使う prep）は、必要になったときにここで後から読み込みます。
     ・data/*.json を直したら、必ず make_data_js（tools/make_data_js.py）で data/*.js を作り直してください。 */
  /* 情報の時点（HALTさんの決定：議論はCOP28までの情報で行う） */
  var ASOF = "2023年12月13日（COP28閉幕日）";
  var cache = {};
  var LOCAL = location.protocol === "file:";
  function loadJSON(name) {
    if (!cache[name]) {
      cache[name] = new Promise(function (ok, ng) {
        var D = window.MUN_DATA;
        if (D && D[name] !== undefined) { ok(D[name]); return; }
        var sc = document.createElement("script");
        sc.src = "data/" + name + ".js";
        sc.onload = function () {
          var d = window.MUN_DATA && window.MUN_DATA[name];
          if (d === undefined) ng(new Error("data/" + name + ".js の中身が読めませんでした。make_data_js を実行してください。"));
          else ok(d);
        };
        sc.onerror = function () { ng(new Error("data/" + name + ".js が見つかりません。make_data_js を実行してください。")); };
        document.head.appendChild(sc);
      });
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
    /* 準備シートの【COP28】（COP28の結果。2023年12月13日まで）も、ほかのページと同じ印にそろえる。
       議論はCOP28までの情報で行うので、COP29以降の印（【COP31】など）は置き換えない（残っていたらデータを直す） */
    h = h.replace(/【COP28】/g, '<span class="badge b-add" title="実際のCOP28の結果（会議では決まったこととして使わない）">COP28の結果</span> ');
    /* 会議ガイドのアウトオブアジェンダ（議論の対象にしない話題）に当たりそうな所の印。
       データには「※アウトオブアジェンダ②」のように書く。押すと議題の基礎の一覧へ */
    h = h.replace(/※アウトオブアジェンダ([①②③④⑤](?:[・、][①②③④⑤])*)/g, '<a class="ooa" href="basics.html#ooa" title="会議では議論の対象にしない話題（会議ガイド）">※アウトオブアジェンダ$1</a>');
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
    tbl.querySelectorAll("button.sort").forEach(function (x) { x.removeAttribute("data-dir"); x.parentNode.removeAttribute("aria-sort"); });
    b.setAttribute("data-dir", dir);
    b.parentNode.setAttribute("aria-sort", dir === "asc" ? "ascending" : "descending");
    var body = tbl.tBodies[0], rows = Array.prototype.slice.call(body.rows);
    function txt(r) { return r.cells[col] ? r.cells[col].textContent.trim() : ""; }
    function num(r) {
      var m = txt(r).replace(/,/g, "").match(/^[^\d\-]{0,3}(-?\d+(\.\d+)?)/);
      return m ? parseFloat(m[1]) : null;
    }
    /* 「世界全体」などの合計の行は並べ替えず、いちばん下に置く */
    function total(r) { return /^(世界全体|世界|合計|世界平均)/.test(r.cells[0] ? r.cells[0].textContent.trim() : ""); }
    var fixed = rows.filter(total), moving = rows.filter(function (r) { return !total(r); });
    var numeric = moving.filter(function (r) { return num(r) !== null; }).length >= moving.length / 2;
    moving.sort(function (a, b2) {
      if (!numeric) {
        var c = txt(a).localeCompare(txt(b2), "ja");
        return dir === "asc" ? c : -c;
      }
      var x = num(a), y = num(b2);
      if (x === null && y === null) return 0;
      if (x === null) return 1;
      if (y === null) return -1;
      return dir === "asc" ? x - y : y - x;
    });
    moving.concat(fixed).forEach(function (r) { body.appendChild(r); });
  }

  /* 本文のブロック：文字列＝段落、{"箇条書き"}、{"番号"}、{"表"}、{"見出し"}、{"小見出し"}、{"図"}、{"追加情報"} */
  function blocks(arr, opt) {
    opt = opt || {};
    if (arr == null) return "";
    if (!Array.isArray(arr)) arr = [arr];
    return arr.map(function (b) {
      if (typeof b === "string") return "<p>" + md(b) + "</p>";
      if (!b || typeof b !== "object") return "";
      if (b["箇条書き"]) return "<ul>" + b["箇条書き"].reduce(function (h, x) {
        /* 入れ子の箇条書き（{"箇条書き": [...]} が項目の中にある）は、直前の項目の下に字下げして出す */
        if (x && typeof x === "object") return /<\/li>$/.test(h) ? h.slice(0, -5) + blocks([x]) + "</li>" : h + "<li>" + blocks([x]) + "</li>";
        return h + "<li>" + md(x) + "</li>";
      }, "") + "</ul>";
      if (b["番号"]) return "<ol>" + b["番号"].map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ol>";
      if (b["表"]) return table(b["表"], { sort: !!b["並べ替え"] });
      if (b["見出し"]) return "<h3" + (b.id ? ' id="' + esc(b.id) + '"' : "") + ">" + md(b["見出し"]) + "</h3>";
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

  /* ガイドに加えて調べた情報（2023年12月13日＝COP28閉幕日までに出たもの）。出典と年を必ず添える */
  function addInfo(items, title) {
    if (!items || !items.length) return "";
    return '<div class="addinfo"><div class="addinfo-h"><span class="badge b-add">追加情報</span> ' + esc(title || "ガイドに加えて調べたこと（2023年12月まで）") + "</div><ul>" +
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
    /* サムネイルは <img loading="lazy">（画面に近づいてから読み込む） */
    var bg = poster ? '<img class="vposter" src="' + esc(poster) + '" alt="" loading="lazy" decoding="async">' : "";
    var cover = '<button type="button" class="vcover" data-play="' + uid + '" aria-label="' + label + 'を再生">' + bg + '<span class="vplay" aria-hidden="true"></span><span class="vlen">▶ 再生' + (v["長さ"] ? "（" + esc(v["長さ"]) + "）" : "") + "</span></button>";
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
  /* 音の表示。videos.json の "音声" に「字幕＋ナレーション」「無音」などの文字があればそれを出す。
     なければ従来どおり "字幕のみ" が false でないとき「字幕のみ（音声なし）」 */
  function audioBadge(v) {
    var a = v["音声"] || v["音声の表示"];
    if (typeof a === "string" && !isEmpty(a)) return '<span class="badge b-approx">' + esc(a) + "</span>";
    return v["字幕のみ"] !== false ? '<span class="badge b-approx">字幕のみ（音声なし）</span>' : "";
  }
  function videoBlock(v, opt) {
    opt = opt || {};
    if (!v) return '<p class="empty">動画のデータがありません。</p>';
    var h = '<div class="video">' + (opt.noTitle ? "" : "<h3>" + md(v["タイトル"]) + "</h3>") + player(v);
    h += '<div class="vmeta"><span>長さ：' + esc(v["長さ"] || "（未記入）") + "</span><span>情報の時点：" + esc(v["情報の時点"] || "（未記入）") + "</span>" +
      audioBadge(v) + "</div>";
    var rest = "";
    if (v["動画の流れ"] && v["動画の流れ"].length) rest += "<h4>動画の流れ</h4><ol class=\"flow\">" + v["動画の流れ"].map(function (s) { return "<li>" + md(s) + "</li>"; }).join("") + "</ol>";
    if (!isEmpty(v["確かめる数字"])) rest += "<h4>動画で使った数字</h4><p class=\"small\">" + md(v["確かめる数字"]) + "</p>";
    if (v["出典"] && v["出典"].length) rest += "<h4>出典</h4>" + sourceList(v["出典"]);
    if (rest) h += opt.collapse ? "<details><summary>動画の流れ・使った数字・出典</summary>" + rest + "</details>" : rest;
    return h + "</div>";
  }

  /* ヘッダー・ナビ・フッター */
  function shell(active, site) {
    var skip = document.createElement("a");
    skip.className = "skip";
    skip.href = "#main";
    skip.textContent = "本文へ移動";
    var head = document.createElement("header");
    head.className = "site-head";
    head.innerHTML = '<div class="wrap"><a class="brand" href="index.html"><span class="dot" aria-hidden="true"></span>' + esc(site["サイト名"]) + "</a>" +
      '<div class="search no-print" role="search"><label class="search-box" for="q"><svg class="search-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>' +
      '<span class="search-lbl">検索</span><input type="search" id="q" placeholder="国名・キーワード・本文" aria-label="サイト内を検索（国名・キーワード・本文）" aria-describedby="qstat" aria-controls="qres" autocomplete="off" enterkeyhint="search"></label>' +
      '<div class="search-res" id="qres" aria-label="検索結果"></div><span class="vh" id="qstat" aria-live="polite"></span></div></div>';
    var nav = document.createElement("nav");
    nav.className = "main";
    nav.setAttribute("aria-label", "ページ");
    nav.innerHTML = '<div class="wrap">' + PAGES.map(function (p) {
      return '<a href="' + p.href + '"' + (p.key === active ? ' class="on" aria-current="page"' : "") + (p.key === "meeting" ? ' class="meet"' : "") + ">" + p.name + "</a>";
    }).join("") + "</div>";
    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(head, nav);
    document.body.insertBefore(skip, head);
    /* 「本文へ移動」で #main にすると、ハッシュで国・タブ・項目を描き分けるページ（国のページ、オーストラリア深掘り）が一覧に戻ってしまう。
       ハッシュは変えずに、本文（main、tabindex=-1）へフォーカスを移す */
    skip.addEventListener("click", function (e) {
      var m = document.getElementById("main");
      if (!m) return;
      e.preventDefault();
      m.focus();
      m.scrollIntoView();
    });
    /* スマホでナビを横にスクロールするとき、今いるページを見える位置に寄せる */
    var on = nav.querySelector("a.on"), box = nav.querySelector(".wrap");
    if (on && box && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2);
    var foot = document.createElement("footer");
    foot.className = "site-foot";
    foot.innerHTML = '<div class="wrap">' + esc(site["サイト名"]) + "　／　議題：" + esc(site["議題"]) + "<br>情報の時点：" + ASOF +
      "<p class=\"foot-note\">このサイトは模擬国連の学習用に、AIを使って作ったものです。どの政府の公式な見解でもありません。</p>" +
      "<p>議論はCOP28（2023年12月13日閉幕）までの情報で行います。2024〜2026年のできごとや数字は、議論の土台にせず「（参考・年：…）」のように（）で閉じて示しています。" +
      "各国の立場は「その国の主張」として紹介しています。特定の政治家や政党を評価するものではありません。数値には年と出典を添えています。ガイドに加えて調べたことには「追加情報」の印を付けています。</p></div>";
    document.body.appendChild(foot);
  }

  /* 検索：国名・キーワード・ページ名・見出しに加えて、本文（議題の基礎・対立軸・COP28の結果と科学・各国のページ・準備シート・データ・深掘り・組む国ガイド）も探す。
     空白で区切った複数の語は「すべて含む」で探す。
     並び順（点が小さいほど上）：0＝名前や読みと同じ、1＝先頭が同じ、2＝途中の語の先頭、3＝名前の途中、4＝見出し、5＝説明、6＝本文。
     1文字のときは0〜1だけ、ひらがな2文字までは0〜2だけを出す（「か」で助詞の「か」を拾わないため）。
     読みがなと別名は data/search_yomi.json。 */
  /* 大文字と小文字、全角と半角、ひらがなとカタカナの違いをなくす。文字数は変えない（色付けの位置を合わせるため） */
  function nz(t) {
    return String(t == null ? "" : t).replace(/[\uff01-\uff5e]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
      .replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); })
      .replace(/[A-Z]/g, function (c) { return c.toLowerCase(); }).replace(/[　\s]/g, " ").replace(/度/g, "℃");
  }
  /* 名前・見出し用：中点・空白・かぎかっこも外す */
  function nzName(t) { return nz(t).replace(/[・･ 「」"'’]/g, ""); }
  /* 語の途中から始まる英字は拾わない（ira が Miralles に当たらないように）。見つからなければ -1 */
  function findAt(t, w, from) {
    var i = t.indexOf(w, from || 0);
    if (!/^[a-z]/.test(w)) return i;
    while (i > 0 && /[a-z]/.test(t.charAt(i - 1))) i = t.indexOf(w, i + 1);
    return i;
  }
  function textOf(b, out) {
    if (b == null) return out;
    if (typeof b === "string") { out.push(plain(b)); return out; }
    if (Array.isArray(b)) { b.forEach(function (x) { textOf(x, out); }); return out; }
    if (typeof b === "object") {
      ["箇条書き", "番号"].forEach(function (k) { if (b[k]) textOf(b[k], out); });
      if (b["表"]) {
        var t = b["表"];
        if (t["表題"]) out.push(plain(t["表題"]));
        (t["行"] || []).forEach(function (r) { out.push(r.map(plain).join(" ／ ")); });
      }
      if (b["文"]) out.push(plain(b["文"]));
      if (b["説明"] && typeof b["説明"] === "string") out.push(plain(b["説明"]));
    }
    return out;
  }
  function initSearch(site, countries, glossary) {
    var q = document.getElementById("q"), res = document.getElementById("qres"), stat = document.getElementById("qstat");
    if (!q) return;
    var idx = [], extraLoaded = false, bodyLoaded = false, ptList = [], yomi = null;
    /* kind: 0=国・ページ・用語（名前と読みで当たる）、1=見出し、2=本文。text は説明や本文（名前とは分けて持つ） */
    function add(label, sub, href, text, kind) { idx.push({ label: label, sub: sub, href: href, text: text || "", low: nz(text), head: kind ? nzName(label) : "", kind: kind, at: idx.length }); }
    /* names＝名前の一覧、key＝[読みがなの種類, キー]、ord＝同じ点のときの並び（小さいほど上） */
    function addName(label, sub, href, names, text, key, ord) {
      add(label, sub, href, text, 0);
      var x = idx[idx.length - 1];
      x.key = key;
      x.ord = ord;
      x.names = names;
      setYomi(x);
    }
    /* 名前と読みを、語の切れ目ごとに探せる形にする：full＝つなげた形、part＝途中の語の先頭からの形 */
    function setYomi(x) {
      var all = x.names.concat(yomi && yomi[x.key[0]] && yomi[x.key[0]][x.key[1]] || []);
      x.full = [];
      x.orig = [];
      x.part = [];
      all.forEach(function (n, k) {
        /* 「CDR（CO2除去）」は、かっこの前と中を別の名前としても数える */
        [n].concat(/[（(／\/]/.test(n) ? n.split(/[（）()／\/]/) : []).forEach(function (m) {
          var f = nzName(m);
          if (f && x.full.indexOf(f) < 0) { x.full.push(f); x.orig.push([m.trim(), k < x.names.length || /^[\u3041-\u3096ー ]+$/.test(m)]); }
        });
        var w = nz(n).split(/[・･ 「」]+/).filter(Boolean);
        for (var i = 1; i < w.length; i++) x.part.push(w.slice(i).join(""));
      });
    }
    countries.forEach(function (c) {
      addName(c["国旗"] + " " + c["国名"], "13か国 ・ " + c["4分類"], "country.html#" + c.id, [c["国名"], c["正式名"], c.id], c["4分類"] + " " + plain(c["ひとこと"]), ["国", c.id], 0);
    });
    PAGES.forEach(function (p) { addName(p.name, "ページ", p.href, [p.name], p.words, ["ページ", p.name], 1); });
    (glossary || []).forEach(function (g, i) {
      addName(g["用語"], "キーワード", "glossary.html#term-" + (i + 1), [g["用語"]], plain(g["意味"]), ["語", g["用語"]], 2);
    });
    function body(label, sub, href, blocksArr) {
      textOf(blocksArr, []).forEach(function (t) { if (t && t.trim()) add(label, sub, href, t, 2); });
    }
    function secs(list, page, pname) {
      (list || []).forEach(function (s) {
        add(plain(s["見出し"]), pname, page + "#" + s.id, plain(s["見出し"]), 1);
        (s["内容"] || []).forEach(function (b) {
          if (b && (b["見出し"] || b["小見出し"])) add(plain(b["見出し"] || b["小見出し"]), pname, page + "#" + (b["見出し"] && b.id ? b.id : s.id), plain(b["見出し"] || b["小見出し"]), 1);
        });
        body(plain(s["見出し"]), pname, page + "#" + s.id, s["内容"]);
      });
    }
    /* 会議ガイド（basics.html#guide）も、basics.js と同じ形にして探す */
    var gd = site["会議ガイド"];
    if (gd) secs([{ id: "guide", "見出し": gd["見出し"], "内容": [gd["説明"]].concat(gd["内容"] || []) }], "basics.html", "議題の基礎");
    secs(site["議題の基礎"], "basics.html", "議題の基礎");
    secs(site["対立軸と派閥"], "conflicts.html", "対立軸と派閥");
    [["COP28", "cop28"], ["最新の科学", "latest"]].forEach(function (k) {
      var x = site[k[0]];
      if (!x) return;
      add(plain(x["見出し"]), "COP28の結果と科学", "additional.html#" + k[1], plain(x["見出し"]), 1);
      body(plain(x["見出し"]), "COP28の結果と科学", "additional.html#" + k[1], [x["説明"] || ""].concat(x["内容"] || [], x["追加情報"] || []));
    });
    body("トップ（結論）", "トップ", "index.html", (site["トップ"] || {})["リード"]);
    countries.forEach(function (c) {
      var nm = c["国旗"] + " " + c["国名"];
      body(nm + "：交渉での立場", "13か国", "country.html#" + c.id, c["交渉での立場"]);
      if (c["科学の武器"]) body(nm + "：科学の武器", "13か国", "country.html#" + c.id, c["科学の武器"]["内容"]);
      body(nm + "：追加情報", "13か国", "country.html#" + c.id, c["追加情報"] || []);
      var bi = c["基本情報"] || {};
      (bi["基本データ"] || []).forEach(function (r) { add(nm + "：基本データ", "13か国", "country.html#" + c.id + "-info", plain(r["項目"]) + " " + plain(r["値"]), 2); });
      (bi["セクション"] || []).forEach(function (s) { body(nm + "：" + plain(s["見出し"]), "13か国・基本情報", "country.html#" + c.id + "-info", s["内容"]); });
      if (c["深掘り"]) (c["深掘り"]["セクション"] || []).forEach(function (s) {
        add(nm + "：" + plain(s["見出し"]), "13か国・深掘り", "country.html#" + c.id + "-deep", plain(s["見出し"]), 1);
        body(nm + "：" + plain(s["見出し"]), "13か国・深掘り", "country.html#" + c.id + "-deep", s["内容"]);
      });
    });
    function strip(h) { return String(h || "").replace(/<sup[\s\S]*?<\/sup>/g, "").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " "); }
    /* 組む国ガイドの本文：1か国ずつ順に読む */
    function loadBody() {
      if (bodyLoaded || !ptList.length) return;
      bodyLoaded = true;
      ptList.reduce(function (p, c) {
        return p.then(function () { return loadJSON("partner_" + c.id); }).then(function (d) {
          d.items.forEach(function (x) {
            var nm = c.name + " " + x.no + ". " + x.t, u = "partners.html#" + c.id + "-" + x.no;
            add(nm + "：会議でどう使うか", "組む国ガイド", u, strip(x.use), 2);
            x.s.forEach(function (s) { add(nm + (s.t ? "：" + s.t : ""), "組む国ガイド", u, strip(s.h), 2); });
            if (x.note) add(nm + "：その後の動き（参考）", "組む国ガイド", u, strip(x.note), 2);
          });
          if (q.value.trim()) run();
        }).catch(function () {});
      }, Promise.resolve());
    }
    /* 準備シートとデータ比較は、検索欄を使い始めたときに読み込む（ふだんのページを軽くするため） */
    function loadExtra() {
      if (extraLoaded) return;
      extraLoaded = true;
      loadJSON("search_yomi").then(function (y) {
        yomi = y;
        idx.forEach(function (x) { if (x.names) setYomi(x); });
        if (q.value.trim()) run();
      }).catch(function () {});
      loadJSON("prep").then(function (p) {
        var byId = {};
        countries.forEach(function (c) { byId[c.id] = c; });
        Object.keys(p["国別"] || {}).forEach(function (id) {
          var c = byId[id];
          if (!c) return;
          var nm = c["国旗"] + " " + c["国名"] + "：準備シート", cur = nm;
          (p["国別"][id] || []).forEach(function (b) {
            if (b && (b["見出し"] || b["小見出し"])) {
              cur = c["国旗"] + " " + c["国名"] + "：" + plain(b["見出し"] || b["小見出し"]);
              add(cur, "13か国・準備シート", "country.html#" + id + "-prep", cur, 1);
            } else body(cur, "13か国・準備シート", "country.html#" + id + "-prep", b);
          });
        });
        if (q.value.trim()) run();
      }).catch(function () {});
      loadJSON("rankings").then(function (r) {
        (r["セクション"] || []).forEach(function (s) {
          add(plain(s["見出し"]), "データ比較", "data.html#" + s.id, plain(s["見出し"]), 1);
          body(plain(s["見出し"]), "データ比較", "data.html#" + s.id, s["内容"]);
        });
        if (q.value.trim()) run();
      }).catch(function () {});
      loadJSON("terms20").then(function (t) {
        (t["グループ"] || []).forEach(function (g) {
          (g["用語"] || []).forEach(function (x) {
            addName(x["用語"] + "（専門用語20）", "キーワード", "glossary.html#t20-" + x.id, [x["用語"]].concat(x["正式"].split(/[（）／]/)), plain(x["一言"]), ["語", x["用語"]], 3);
            body(x["用語"] + "（専門用語20）", "キーワード", "glossary.html#t20-" + x.id, [x["仕組み"], x["重要"]]);
          });
        });
        if (q.value.trim()) run();
      }).catch(function () {});
      /* 専門の深掘り（難易度4〜5）：トピックの見出しと本文（要点・レベル4・レベル5・武器・一言・反論と返し） */
      loadJSON("level45").then(function (lv) {
        (lv["部"] || []).forEach(function (bu) {
          (bu["トピック"] || []).forEach(function (t) {
            var h = plain(t["見出し"]), u = "level45.html#" + t.id, k = "専門の深掘り・" + (bu["名前"] || "");
            add(h, k, u, h, 1);
            body(h, k, u, [t["要点"], t["レベル4"], t["レベル5"], t["武器"]].concat(t["一言"] || [], (t["反論"] || []).map(function (x) { return (x["反論"] || "") + " " + (x["返し"] || ""); })));
          });
        });
        if (q.value.trim()) run();
      }).catch(function () {});
      /* 組む国ガイド：公開済みの国の、項目の題と一言。本文は量が多いので、2文字以上打ったときに読む（loadBody） */
      loadJSON("partner_index").then(function (list) {
        list.forEach(function (c) {
          if (!c.items) return;
          ptList.push(c);
          add(c.name + "と組むには（組む国ガイド）", "組む国ガイド", "partners.html#" + c.id, "パートナー 協力 共同提案 論点 想定問答", 1);
          c.items.forEach(function (x) { add(c.name + " " + x.no + ". " + x.t, "組む国ガイド", "partners.html#" + c.id + "-" + x.no, x.lead, 1); });
        });
        if (q.value.trim()) run();
      }).catch(function () {});
      loadJSON("aus_index").then(function (ix) {
        var cs = [];
        ["本冊", "別冊"].forEach(function (b) {
          (ix[b] || []).forEach(function (c) {
            cs.push(c.id);
            c.items.forEach(function (x) { add(x.no + ". " + x.t, "オーストラリア深掘り・" + c.cn, "australia.html#" + x.id, x.no + " " + x.t + " " + x.lead, 1); });
          });
        });
        /* 本文は量が多いので、検索欄を使い始めてから章ごとに読む */
        cs.forEach(function (id) {
          loadJSON("aus_" + id).then(function (d) {
            d.items.forEach(function (x) {
              var nm = x.no + ". " + x.t, u = "australia.html#" + x.id, k = "オーストラリア深掘り";
              add(nm + "：会議でどう使うか", k, u, strip(x.use), 2);
              x.s.forEach(function (s) { add(nm + (s.t ? "：" + s.t : ""), k, u, strip(s.h), 2); });
            });
            if (q.value.trim()) run();
          }).catch(function () {});
        });
        loadJSON("aus_terms").then(function (d) {
          d.terms.forEach(function (t) { addName(t.n, "オーストラリア深掘り・用語", "australia.html#t-" + t.id, [t.n].concat(t.f, t.en), strip([t.m, t.w].join(" ")), ["語", t.n], 4); });
          if (q.value.trim()) run();
        }).catch(function () {});
        loadJSON("aus_pages").then(function (p) {
          p.abbr.forEach(function (a, i) { var n = strip(a[0]); addName(n, "オーストラリア深掘り・略語", "australia.html#a-" + (i + 1), [n].concat(a.slice(1).map(strip)), "", ["語", n], 5); });
          [["交渉カード", "cards", p.cards.h], ["COP28での動きの総括", "summary", p.summary2[0].h]].forEach(function (x) { addName(x[0], "オーストラリア深掘り", "australia.html#" + x[1], [x[0]], strip(x[2]), ["語", x[0]], 1); });
          if (q.value.trim()) run();
        }).catch(function () {});
        loadJSON("aus_speech").then(function (d) {
          [["speech", "2分スピーチ"], ["draft", "成果文書の案"], ["nego", "国ごとの対応表"]].forEach(function (x) { addName(x[1], "オーストラリア深掘り・会議カード", "australia.html#" + x[0], [x[1]], strip(x[0] === "nego" ? d.nego.h.split('<section id="n-')[0] : d[x[0]].h), ["語", x[1]], 1); });
          if (d.sheets) {
            addName("当日に持つ4枚", "オーストラリア深掘り・会議カード", "australia.html#sheets", ["当日に持つ4枚", "当日の4枚", "4枚の紙", "読み替え表"], strip(d.sheets.h), ["語", "当日に持つ4枚"], 1);
            addName("聞かれたときの返し（輸出・ガス火力・補助金など）", "オーストラリア深掘り・当日に持つ4枚", "australia.html#sheets", ["返し", "輸出しているのに", "矛盾", "脆弱", "ガス火力", "石油火力", "火力発電", "補助金", "いちばん痛い質問", "短い答え"], "", ["語", "返し"], 1);
          }
          d.nego.h.split('<section id="n-').slice(1).forEach(function (h, i) { add("対応表" + (i + 1) + "：" + d.nego.items[i].t, "オーストラリア深掘り・会議カード", "australia.html#n-" + (i + 1), strip(h.replace(/^[^>]*>/, "").split("<h2>")[0]), 1); });
          if (q.value.trim()) run();
        }).catch(function () {});
      }).catch(function () {});
    }
    function terms() { return nz(q.value).trim().split(/ +/).filter(Boolean); }
    /* 1語と1件の合い方を点にする。合わなければ 9 */
    function score(x, w, solo, kana) {
      var n = nzName(w) || w, i, few = w.length < 2, best = 9;
      if (x.names) {
        for (i = 0; i < x.full.length; i++) {
          if (x.full[i] === n) { x.via = x.orig[i][0]; return 0; }
          /* 別名（炭素予算の「カーボンバジェット」など）の先頭は、名前と読みの先頭の次 */
          if (x.full[i].indexOf(n) === 0) { var b = x.orig[i][1] ? 1 : 1.5; if (b < best) { best = b; x.via = x.orig[i][0]; } }
        }
        if (best < 9) return best;
        if (few && solo) return 9;
        for (i = 0; i < x.part.length; i++) if (x.part[i].indexOf(n) === 0) return 2;
      }
      if (few && solo) return 9;
      if (kana && w.length < 3) return 9;
      if (x.names) for (i = 0; i < x.full.length; i++) if (findAt(x.full[i], n) >= 0) return 3;
      if (x.kind === 1 && findAt(x.head, n) >= 0) return 4;
      if (findAt(x.low, w) >= 0) return x.kind === 2 ? 6 : 5;
      return x.kind === 2 && findAt(x.head, n) >= 0 ? 7 : 9; /* 本文の件で、見出しにだけある語 */
    }
    function snippet(t, ws) {
      var low = nz(t), i = -1;
      ws.forEach(function (w) { if (i < 0) i = findAt(low, w); });
      var a = Math.max(0, i - 24), z = Math.min(t.length, a + 80), h = "", p = a;
      while (p < z) {
        var hit = -1, len = 0;
        ws.forEach(function (w) { var k = findAt(low, w, p); if (k >= 0 && (hit < 0 || k < hit || (k === hit && w.length > len))) { hit = k; len = w.length; } });
        if (hit < 0 || hit >= z) break;
        h += esc(t.slice(p, hit)) + "<mark>" + esc(t.slice(hit, hit + len)) + "</mark>";
        p = hit + len;
      }
      return (a > 0 ? "…" : "") + h + esc(t.slice(p, Math.max(p, z))) + (z < t.length ? "…" : "");
    }
    var last = [], LIM = 20;
    function run() {
      var ws = terms();
      if (!ws.length) { res.classList.remove("on"); res.innerHTML = ""; stat.textContent = ""; q.setAttribute("aria-expanded", "false"); return; }
      var solo = ws.every(function (w) { return w.length < 2; });
      /* ひらがなで打った語（「ガス」のようにカタカナで打った語は、短くても本文まで探す） */
      var kana = q.value.trim().split(/[\s　]+/).map(function (w) { return /^[\u3041-\u3096ー]+$/.test(w); });
      if (!solo) loadBody();
      var hits = [];
      idx.forEach(function (x) {
        var sum = 0, top = 0, low = 9;
        x.via = "";
        for (var i = 0; i < ws.length; i++) {
          var p = score(x, ws[i], solo, kana[i]);
          if (p === 9) return;
          sum += p;
          top = Math.max(top, p);
          low = Math.min(low, p);
        }
        if (low === 7) return; /* 本文には1語も入っていない（同じ見出しの件が別にある） */
        hits.push({ x: x, p: top, s: sum });
      });
      function ord(x) { return x.ord === undefined ? 9 : x.ord; }
      hits.sort(function (a, b) { return a.p - b.p || a.s - b.s || ord(a.x) - ord(b.x) || a.x.kind - b.x.kind || a.x.at - b.x.at; });
      /* 同じ行き先・同じ見出しは1件にまとめる */
      var seen = {}, names = {}, out = [];
      hits.forEach(function (o) {
        var k = o.x.href + "|" + o.x.label;
        /* 略語の一覧は、同じ語の説明がほかに出ているときは省く */
        if (seen[k] || (o.x.ord === 5 && names[nzName(o.x.label)])) return;
        seen[k] = 1;
        if (o.x.names) o.x.full.forEach(function (f) { names[f] = 1; });
        out.push(o);
      });
      var total = out.length;
      out = out.slice(0, LIM);
      last = out;
      res.scrollTop = 0;
      res.innerHTML = (out.length ? out.map(function (o, i) {
        var x = o.x;
        return '<a href="' + esc(x.href) + '" data-i="' + i + '">' + esc(x.label) + "<small>" + esc(x.sub) + (o.p < 2 && x.via && nzName(x.label).indexOf(nzName(x.via)) < 0 ? " ・ " + esc(x.via.replace(/([\u3041-\u3096ー]) +/g, "$1")) : "") + "</small>" +
          (o.p >= 5 ? '<span class="snip">' + snippet(x.text, ws) + "</span>" : "") + "</a>";
      }).join("") + (total > out.length ? '<p class="more">ほかに' + (total - out.length) + "件。語を足すとしぼり込めます（空白で区切る）。</p>" : "")
        : '<p class="none">見つかりませんでした<small>別のことばで試してください（空白で区切ると「すべて含む」で探します）</small></p>') +
        (solo ? '<p class="more">1文字のときは、国名・ページ・キーワードの先頭だけを探します。2文字目を打つと広がります。</p>' : "");
      stat.textContent = total ? total + "件見つかりました。下矢印キーで結果に移れます。" : "見つかりませんでした。";
      res.classList.add("on");
      q.setAttribute("aria-expanded", "true");
    }
    function go(a, e) {
      var o = last[+a.getAttribute("data-i")], x = o && o.x;
      if (!x) return;
      /* 見出しにだけある語（「日本 石炭」の「日本」など）は、移った先の本文で探さない */
      var ws = o.p >= 5 ? terms().filter(function (w) { return findAt(x.low, w) >= 0; }) : [];
      try { sessionStorage.setItem("mun_find", JSON.stringify({ w: ws, t: Date.now() })); } catch (err) {}
      var href = x.href, page = href.split("#")[0], here = location.pathname.split("/").pop() || "index.html";
      if (page === here) {
        if (e) e.preventDefault();
        res.classList.remove("on");
        var hash = href.indexOf("#") >= 0 ? href.slice(href.indexOf("#")) : "";
        var moved = hash && hash !== location.hash;
        if (moved) location.hash = hash;
        /* オーストラリア深掘りと組む国ガイドは本文を後から読むので、読み終わってからページ側で語を探す */
        if (!(moved && (page === "australia.html" || page === "partners.html"))) setTimeout(findTerm, 150);
      }
    }
    q.addEventListener("input", run);
    q.addEventListener("focus", function () { loadExtra(); run(); });
    q.addEventListener("keydown", function (e) {
      if (e.isComposing || e.keyCode === 229) return; /* かな漢字変換の確定や候補選びのキーでは動かさない */
      if (e.key === "Escape") { q.value = ""; run(); }
      if (e.key === "ArrowDown") { var f = res.querySelector("a[href]"); if (f) { e.preventDefault(); f.focus(); } }
      if (e.key === "Enter") { var a = res.querySelector("a[href]"); if (a) { e.preventDefault(); go(a, null); if (res.classList.contains("on")) location.href = a.getAttribute("href"); } }
    });
    res.addEventListener("keydown", function (e) {
      var list = Array.prototype.slice.call(res.querySelectorAll("a[href]")), i = list.indexOf(document.activeElement);
      if (e.key === "ArrowDown" && i < list.length - 1) { e.preventDefault(); list[i + 1].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); if (i > 0) list[i - 1].focus(); else q.focus(); }
      if (e.key === "Escape") { q.focus(); res.classList.remove("on"); }
    });
    res.addEventListener("click", function (e) { var a = e.target.closest("a[href]"); if (a) go(a, e); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".search")) res.classList.remove("on"); });
  }

  /* 検索の結果から来たとき：探した語がある所までスクロールして、少しの間色を付ける */
  function findTerm() {
    var f;
    try { f = JSON.parse(sessionStorage.getItem("mun_find") || "null"); sessionStorage.removeItem("mun_find"); } catch (err) { return; }
    if (!f || !f.w || !f.w.length || Date.now() - f.t > 15000) return;
    var main = document.getElementById("main");
    if (!main) return;
    var scope = main;
    var id = decodeURIComponent(location.hash.slice(1));
    var sec = id && document.getElementById(id);
    if (sec && main.contains(sec) && (sec.tagName === "SECTION" || sec.tagName === "ARTICLE")) scope = sec;
    var els = Array.prototype.filter.call(scope.querySelectorAll("p, li, td, th, h2, h3, h4, dd, figcaption, summary"), function (el) { return !el.closest("[hidden]") && !el.closest(".intoc"); });
    function hit(all) {
      for (var i = 0; i < els.length; i++) {
        var t = nz(els[i].textContent), ok = all ? f.w.every(function (w) { return findAt(t, w) >= 0; }) : findAt(t, f.w[0]) >= 0;
        if (ok) return els[i];
      }
      return null;
    }
    /* 全部の語が入っている所、なければ最初の語がある所 */
    var el = hit(true) || hit(false);
    if (!el) return;
    var dt = el.closest("details");
    if (dt) dt.open = true;
    el.classList.add("found");
    el.scrollIntoView({ block: "center" });
    setTimeout(function () { el.classList.remove("found"); }, 3000);
  }

  /* 4分類の色：site.json の「色」で上書きできるが、白い文字との差が 4.5:1 に届かない色は使わない（読みにくくなるため） */
  function lum(hex) {
    hex = hex.replace("#", "");
    if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
    var c = [0, 2, 4].map(function (i) {
      var v = parseInt(hex.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function applyCatColors(site) {
    var map = { "先進国": "--c-developed", "新興排出国": "--c-emerging", "化石燃料生産国": "--c-fossil", "脆弱国": "--c-vulnerable" };
    (site["4分類"] || []).forEach(function (k) {
      var col = k["色"] || "";
      if (map[k["名前"]] && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(col) && 1.05 / (lum(col) + 0.05) >= 4.5) document.documentElement.style.setProperty(map[k["名前"]], col);
    });
  }

  /* 13か国の切り替え帯（トップの最初の画面と、国のページの上） */
  function countryStrip(countries, active) {
    var cur = active === "country" ? decodeURIComponent(location.hash.slice(1)).replace(/-(stance|info|prep|deep|video|sources)$/, "") : "";
    return '<nav class="cstrip" aria-label="13か国へ移動"><div class="cstrip-in">' + countries.map(function (c) {
      return '<a class="' + catClass(c["4分類"]) + '" href="country.html#' + esc(c.id) + '" data-cid="' + esc(c.id) + '"' + (c.id === cur ? ' aria-current="page"' : "") +
        '><span class="fl" aria-hidden="true">' + esc(c["国旗"]) + "</span>" + esc(c["国名"]) + "</a>";
    }).join("") + "</div></nav>";
  }
  function markStrip() {
    var cur = decodeURIComponent(location.hash.slice(1)).replace(/-(stance|info|prep|deep|video|sources)$/, "");
    document.querySelectorAll(".cstrip a").forEach(function (a) {
      if (a.getAttribute("data-cid") === cur) {
        a.setAttribute("aria-current", "page");
        var box = a.parentNode;
        if (box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2);
      } else a.removeAttribute("aria-current");
    });
  }
  /* 会議で使う入口（トップ）：担当国を選ぶと、オーストラリアなら「当日に持つ4枚」「2分スピーチ（完成版）」「成果文書の案」を先頭に、ほかの国は「交渉での立場」などに1回で飛べる。選んだ国はこの端末に覚える */
  function meetingBox(countries) {
    var my = "";
    try { my = localStorage.getItem("mun_my_country") || ""; } catch (err) {}
    return '<section class="meeting" id="meeting" aria-labelledby="meeting-h"><h2 id="meeting-h">会議で使う</h2>' +
      '<div class="meet-row"><label for="mycountry" class="meet-lbl">担当国</label><select id="mycountry"><option value="">選んでください</option>' +
      countries.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === my ? " selected" : "") + ">" + esc(c["国旗"] + " " + c["国名"]) + "</option>"; }).join("") +
      '</select></div><div class="meet-btns" id="meetbtns"></div>' +
      '<p class="meet-links"><a class="btn" href="australia.html#sheets">当日に持つ4枚（オーストラリア）</a><a class="btn" href="index.html#quick">13か国の早見表</a><a class="btn" href="glossary.html">キーワード</a><a class="btn" href="conflicts.html">対立軸と派閥</a></p></section>';
  }
  function meetingButtons() {
    var sel = document.getElementById("mycountry"), box = document.getElementById("meetbtns");
    if (!sel || !box) return;
    var id = sel.value;
    try { if (id) localStorage.setItem("mun_my_country", id); } catch (err) {}
    box.innerHTML = id ? (id === "australia" ? '<a class="btn primary" href="australia.html#sheets">当日に持つ4枚</a>' +
      '<a class="btn primary" href="australia.html#speech">2分スピーチ（完成版）</a>' +
      '<a class="btn primary" href="australia.html#draft">成果文書の案</a>' : "") +
      '<a class="btn' + (id === "australia" ? "" : " primary") + '" href="country.html#' + esc(id) + '">交渉での立場</a>' +
      '<a class="btn" href="country.html?to=speech#' + esc(id) + '-prep">スピーチの下書き（古い版）</a>' +
      '<a class="btn" href="country.html#' + esc(id) + '-prep">準備シート</a>' : '<span class="meta">担当国を選ぶと、その国のページへのボタンが出ます。オーストラリアなら、当日に持つ4枚と完成版のスピーチが先頭です。</span>';
  }

  /* 描画のあとの仕上げ（各ページのJSが中身を書きかえるたびに呼ぶ）
     ・表：スマホで右の列が隠れないように、並べ替えのない表は縦に積む（.stack）。並べ替えの表は1列目を固定して横スクロール。
     ・数字だけのセルは右寄せ。
     ・国のページ：各タブの頭に「このタブの目次」、準備シートの「スピーチの下書き（古い版）」へのボタン。 */
  var NUMRE = /^[\s約]*[-−+]?[\d,]+(\.\d+)?\s*(%|％|倍|t|トン|億t|万t)?\s*$/;
  function enhanceTables(root) {
    root.querySelectorAll("table").forEach(function (t) {
      if (t.getAttribute("data-enh")) return;
      t.setAttribute("data-enh", "1");
      var heads = t.tHead ? Array.prototype.map.call(t.tHead.rows[0].cells, function (c) { return c.textContent.replace(/[⇅▲▼]/g, "").trim(); }) : [];
      Array.prototype.forEach.call(t.tBodies, function (tb) {
        Array.prototype.forEach.call(tb.rows, function (r) {
          Array.prototype.forEach.call(r.cells, function (c, i) {
            if (!c.hasAttribute("data-l") && heads[i]) c.setAttribute("data-l", heads[i]);
            if (NUMRE.test(c.textContent)) c.classList.add("num");
          });
        });
      });
      var w = t.closest(".tw");
      if (t.classList.contains("sortable")) {
        if (w) w.classList.add("scrollx");
        /* 1列目が国名・方法の名前のときは、横にスクロールしても1列目を固定して見せる */
        if (/^(国|国名|方法|項目|手段|名前)/.test(heads[0] || "")) t.classList.add("stick1");
      }
      else if (heads.length >= 2 && !t.classList.contains("nostack")) t.classList.add("stack");
    });
    hintScroll(root);
  }
  function hintScroll(root) {
    root.querySelectorAll(".tw.scrollx").forEach(function (w) {
      var over = w.scrollWidth > w.clientWidth + 4, hint = w.previousElementSibling;
      var has = hint && hint.classList.contains("tw-hint");
      if (over && !has) { var p = document.createElement("p"); p.className = "tw-hint"; p.setAttribute("aria-hidden", "true"); p.textContent = "表は横にスクロールできます →"; w.parentNode.insertBefore(p, w); }
      if (!over && has) hint.parentNode.removeChild(hint);
    });
  }
  var hcount = 0;
  function jumpTo(el) {
    if (!el) return;
    el.scrollIntoView({ block: "start" });
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
  function enhanceCountry(main) {
    main.querySelectorAll(".tabpanel").forEach(function (pn) {
      if (pn.getAttribute("data-enh")) return;
      pn.setAttribute("data-enh", "1");
      var hs = Array.prototype.filter.call(pn.querySelectorAll("h2, h3, h4"), function (h) { return !h.closest(".video") && !h.closest(".addinfo"); });
      hs.forEach(function (h) { if (!h.id) h.id = "h" + (++hcount); });
      /* 深掘りの見出し一覧（ul.deep-toc）を押せるようにする */
      pn.querySelectorAll("ul.deep-toc li").forEach(function (li) {
        var txt = li.textContent.trim(), tgt = null;
        hs.forEach(function (h) { if (!tgt && h.textContent.trim() === txt) tgt = h; });
        if (tgt) li.innerHTML = '<button type="button" class="jump" data-jump="' + tgt.id + '">' + esc(txt) + "</button>";
      });
      var hasDeepToc = !!pn.querySelector("ul.deep-toc");
      var major = hs.filter(function (h) { return h.tagName !== "H4" || /^[0-9０-９]/.test(h.textContent.trim()); });
      if (major.length < 3) major = hs;
      /* 「交渉での立場」の「1. 基本スタンス…」は段落の頭の太字（見出しではない）なので、目次が「2.」から始まらないよう頭に加える */
      var s1 = pn.querySelector(":scope > p > strong:first-child");
      if (s1 && s1.parentNode.firstChild === s1 && /^1[.．]/.test(s1.textContent.trim()) && major.length && /^2[.．]/.test(major[0].textContent.trim())) {
        if (!s1.parentNode.id) s1.parentNode.id = "h" + (++hcount);
        s1.parentNode.setAttribute("data-toc", s1.textContent.trim().split("：")[0]);
        major.unshift(s1.parentNode);
      }
      if (!hasDeepToc && major.length >= 3) {
        var nav = document.createElement("nav");
        nav.className = "intoc";
        nav.setAttribute("aria-label", "このタブの目次");
        nav.innerHTML = "<b>このタブの目次</b>" + major.map(function (h) {
          var sp = /スピーチの下書き|スピーチ原稿/.test(h.textContent);
          return '<button type="button" class="jump' + (sp ? " speech" : "") + '" data-jump="' + h.id + '">' + esc(h.getAttribute("data-toc") || h.textContent.trim()) + "</button>";
        }).join("");
        pn.insertBefore(nav, pn.firstChild);
      }
      /* どのタブにも「このタブを印刷する」（交渉での立場のタブには country.js が付けている） */
      if (!pn.querySelector("#printbtn, [data-print]")) {
        var pp = document.createElement("p");
        pp.className = "no-print";
        pp.innerHTML = '<button type="button" class="btn" data-print="1">このタブを印刷する</button>';
        pn.appendChild(pp);
      }
    });
    /* 国の見出しの下に「スピーチの下書き（古い版）へ」 */
    var tabs = main.querySelector(".tabs");
    if (tabs && !main.querySelector(".quickjump") && main.querySelector("#t-prep")) {
      var qj = document.createElement("p");
      qj.className = "quickjump no-print";
      qj.innerHTML = '<button type="button" class="btn primary" data-speech="1">スピーチの下書き（古い版）へ</button><button type="button" class="btn" data-goto="stance">交渉での立場</button>';
      tabs.parentNode.insertBefore(qj, tabs);
    }
  }
  function speechTarget() {
    var pn = document.getElementById("p-prep");
    if (!pn) return null;
    var hs = pn.querySelectorAll("h2, h3, h4"), t = null;
    Array.prototype.forEach.call(hs, function (h) { if (!t && /スピーチの下書き|スピーチ原稿/.test(h.textContent)) t = h; });
    return t;
  }
  function openTab(key) {
    var b = document.getElementById("t-" + key);
    if (b && b.getAttribute("aria-selected") !== "true") b.click();
  }
  function enhanceClicks(e) {
    if (e.target.closest("[data-print]")) { try { window.print(); } catch (err) {} return; }
    var j = e.target.closest("[data-jump]");
    if (j) { e.preventDefault(); jumpTo(document.getElementById(j.getAttribute("data-jump"))); return; }
    var sp = e.target.closest("[data-speech]");
    if (sp) { openTab("prep"); setTimeout(function () { jumpTo(speechTarget()); }, 30); return; }
    var g = e.target.closest("[data-goto]");
    if (g) { openTab(g.getAttribute("data-goto")); setTimeout(function () { jumpTo(document.querySelector(".tabs")); }, 30); return; }
    var cs = e.target.closest(".cstrip a[data-cid]");
    if (cs && document.body.classList.contains("country")) {
      /* 国を切り替えても、開いているタブはそのまま */
      var m = decodeURIComponent(location.hash.slice(1)).match(/-(info|prep|deep|video|sources)$/);
      if (m) { e.preventDefault(); location.hash = cs.getAttribute("data-cid") + "-" + m[1]; }
    }
  }
  /* タブは左右の矢印キーでも切り替えられるようにする */
  function tabKeys(e) {
    var t = e.target.closest && e.target.closest("[role=tab]");
    if (!t || ["ArrowRight", "ArrowLeft", "Home", "End"].indexOf(e.key) < 0) return;
    var list = Array.prototype.slice.call(t.parentNode.querySelectorAll("[role=tab]")), i = list.indexOf(t);
    /* Home で最初のタブ、End で最後のタブ（WAI-ARIA のタブの操作） */
    var n = e.key === "Home" ? list[0] : e.key === "End" ? list[list.length - 1] : list[(i + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length];
    e.preventDefault();
    n.click();
    n.focus();
  }
  var speechDone = false;
  function enhance(active) {
    var main = document.getElementById("main");
    if (!main) return;
    enhanceTables(main);
    if (active === "country") {
      enhanceCountry(main);
      markStrip();
      if (!speechDone && /[?&]to=speech/.test(location.search) && document.getElementById("p-prep")) {
        speechDone = true;
        setTimeout(function () {
          jumpTo(speechTarget());
          if (history.replaceState) history.replaceState(null, "", location.pathname + location.hash);
        }, 60);
      }
    }
  }

  /* 組む国ガイド（partners.html）への入口。公開済みの国だけを国旗つきで並べる。1か国もなければ空 */
  function partnerLinks(list, title) {
    var on = (list || []).filter(function (c) { return c.items; });
    return on.length ? '<div class="box pt-in no-print"><b>' + esc(title) + '</b><div class="pt-chips">' + on.map(function (c) {
      return '<a class="btn" href="partners.html#' + esc(c.id) + '"><img src="images/flags/' + esc(c.flag) + '.svg" width="24" height="18" alt="">' + esc(c.name) + "</a>";
    }).join("") + "</div></div>" : "";
  }

  function fail(err) {
    var m = document.getElementById("main") || document.body;
    m.innerHTML = '<div class="box"><b>データを読み込めませんでした。</b><p>' + esc(err.message || err) +
      "</p><p class=\"meta\">data フォルダの .json を直したときは、mun_site フォルダの make_data_js.bat（Mac は tools/make_data_js.py）を実行して data/*.js を作り直してから、もう一度開いてください。</p></div>";
  }

  /* ページの準備：共通データを読んでから、各ページの描画を呼ぶ */
  function boot(active, render) {
    Promise.all([loadJSON("site"), loadJSON("countries"), loadJSON("glossary")]).then(function (r) {
      var site = r[0], countries = r[1], glossary = r[2];
      /* 情報の時点はCOP28閉幕日（2023年12月13日）に固定（HALTさんの決定）。データ側がまだ古い日付のときも、画面には古い日付を出さない */
      if (!/2023年12月13日/.test(site["情報の時点"] || "")) site["情報の時点"] = ASOF;
      setCountries(countries);
      applyCatColors(site);
      shell(active, site);
      var pt = document.getElementById("pagetop");
      if (pt) {
        pt.innerHTML = (active === "index" ? '<div class="wrap">' + meetingBox(countries) + "</div>" : "") +
          '<div class="wrap">' + countryStrip(countries, active) + "</div>";
        var sel = document.getElementById("mycountry");
        if (sel) { sel.addEventListener("change", meetingButtons); meetingButtons(); }
      }
      initSearch(site, countries, glossary);
      document.addEventListener("click", playHandler);
      document.addEventListener("click", sortHandler);
      document.addEventListener("click", enhanceClicks);
      document.addEventListener("keydown", tabKeys);
      var main = document.getElementById("main");
      if (main && window.MutationObserver) {
        var pend = false;
        new MutationObserver(function () {
          if (pend) return;
          pend = true;
          (window.requestAnimationFrame || setTimeout)(function () { pend = false; enhance(active); });
        }).observe(main, { childList: true, subtree: true });
      }
      window.addEventListener("resize", function () { var m = document.getElementById("main"); if (m) hintScroll(m); });
      if (active === "country") window.addEventListener("hashchange", function () { setTimeout(findTerm, 120); });
      return render({ site: site, countries: countries, glossary: glossary });
    }).then(function () {
      enhance(active);
      hideLoader();
      var id = decodeURIComponent(location.hash.slice(1));
      if (id && active !== "country") { var el = document.getElementById(id); if (el) el.scrollIntoView(); }
      setTimeout(findTerm, 120);
    }).catch(function (err) { hideLoader(); fail(err); });
  }

  /* ローディング画面：1日の最初の1回だけ見せる（判定はHTMLの<head>の小さなスクリプト）。
     見せるときは一瞬で消えないよう最低1.8秒（国旗が回るのが見える長さ）、2回目以降と「動きを減らす」設定のときはすぐ消す。 */
  var T0 = Date.now();
  function hideLoader() {
    var el = document.getElementById("loader");
    if (!el) return;
    var quick = /\bno-loader\b/.test(document.documentElement.className);
    setTimeout(function () {
      el.classList.add("done");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, quick ? 0 : 350);
    }, quick ? 0 : Math.max(0, 1800 - (Date.now() - T0)));
  }

  window.MUN = {
    boot: boot, loadJSON: loadJSON, esc: esc, md: md, plain: plain, isEmpty: isEmpty, safeURL: safeURL,
    table: table, blocks: blocks, section: section, toc: toc, addInfo: addInfo, sourceList: sourceList,
    countryLink: countryLink, catClass: catClass, videoBlock: videoBlock, partnerLinks: partnerLinks, findTerm: findTerm, ASOF: ASOF, enhance: function () { enhance(document.body.className.split(" ")[0]); }
  };
})();
