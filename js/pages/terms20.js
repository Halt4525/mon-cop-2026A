/* 専門用語20：カード＋図解（キーワードのページで使う） */
(function () {
  var B = "#009edb", D = "#0b6fa4", S = "#dcf0fb", L = "#cfe5f3", H = "#e07b39", K = "#14324a", G = "#5a7287";
  /* 図の文字は、線や図形と同じ色のままだと背景との差が足りない（4.5:1 未満）ので、文字だけ濃い色にする（線・図形の色は変えない） */
  var TX = {}; TX[H] = "#a84f16"; TX[B] = D; TX[G] = "#4f6478"; TX["#c49a2a"] = "#7a6110";
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.fs || 12) + '" fill="' + (TX[o.c] || o.c || K) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.b ? ' font-weight="700"' : "") + ">" + s + "</text>"; }
  var AR = '<defs><marker id="ARW" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>';
  function ar(x1, y1, x2, y2, c, w) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || D) + '" stroke-width="' + (w || 2.5) + '" marker-end="url(#ARW)"/>'; }
  var F = {
    ecs: function () {
      return t(10, 16, "気温の上がり幅", { fs: 11, c: G }) +
        '<line x1="30" y1="130" x2="310" y2="130" stroke="' + G + '"/><line x1="30" y1="130" x2="30" y2="24" stroke="' + G + '"/>' +
        '<path d="M30 128 C90 118 120 92 150 78 C190 60 230 42 300 36" fill="none" stroke="' + B + '" stroke-width="3"/>' +
        '<line x1="150" y1="78" x2="150" y2="130" stroke="' + D + '" stroke-dasharray="4 3"/><circle cx="150" cy="78" r="5" fill="' + H + '"/>' +
        t(156, 96, "TCR 約1.8℃", { b: 1, c: H }) + t(150, 145, "CO2が2倍（約70年後）", { a: "middle", fs: 11, c: G }) +
        '<line x1="30" y1="34" x2="310" y2="34" stroke="' + D + '" stroke-dasharray="2 3"/>' + t(304, 28, "ECS 約3℃（数百年後に落ち着く）", { a: "end", b: 1, c: D });
    },
    zec: function () {
      return AR + t(10, 18, "CO2の排出", { fs: 11, c: G }) + '<path d="M20 30 L120 30 L150 62 L300 62" fill="none" stroke="' + H + '" stroke-width="3"/>' + t(160, 56, "ゼロにする", { fs: 11, c: H, b: 1 }) +
        '<line x1="20" y1="62" x2="300" y2="62" stroke="' + L + '"/>' +
        t(10, 88, "世界の気温", { fs: 11, c: G }) + '<path d="M20 140 C70 130 120 110 150 104 L300 103" fill="none" stroke="' + B + '" stroke-width="3"/>' +
        '<line x1="150" y1="30" x2="150" y2="145" stroke="' + D + '" stroke-dasharray="4 3"/>' + t(225, 124, "ほぼ横ばい（変化0.3℃未満）", { a: "middle", fs: 11, b: 1, c: D });
    },
    forcing: function () {
      return AR + '<circle cx="160" cy="105" r="38" fill="' + S + '" stroke="' + B + '" stroke-width="2"/>' + t(160, 110, "地球", { a: "middle", b: 1 }) +
        '<circle cx="40" cy="30" r="14" fill="#ffd27a"/>' + ar(56, 38, 124, 80, "#d89a1a", 3) + t(60, 22, "太陽の光が入る", { fs: 11, c: G }) +
        ar(196, 80, 262, 32, H, 3) + ar(200, 98, 250, 70, H, 1.5) + t(312, 20, "熱が宇宙へ出る", { a: "end", fs: 11, c: G }) +
        '<rect x="214" y="104" width="100" height="40" rx="8" fill="#fff" stroke="' + L + '"/>' + t(264, 120, "温室効果ガスで", { a: "middle", fs: 11 }) + t(264, 136, "出る熱が減る", { a: "middle", fs: 11, b: 1, c: H }) +
        t(10, 152, "差 ＝ 放射強制力（W/m²）", { fs: 12, b: 1, c: D });
    },
    feedback: function () {
      var p = [["気温が上がる", 160, 26], ["雪や氷がとける", 266, 82], ["暗い地面や海が出る", 160, 138], ["光をより多く吸う", 54, 82]];
      var s = AR + '<ellipse cx="160" cy="82" rx="108" ry="54" fill="none" stroke="' + L + '" stroke-width="10"/>' +
        ar(212, 36, 248, 58, H) + ar(250, 110, 214, 130, H) + ar(106, 130, 70, 108, H) + ar(70, 56, 108, 36, H);
      p.forEach(function (q) { s += '<rect x="' + (q[1] - 52) + '" y="' + (q[2] - 13) + '" width="104" height="24" rx="12" fill="#fff" stroke="' + B + '"/>' + t(q[1], q[2] + 4, q[0], { a: "middle", fs: 11, b: 1 }); });
      return s + t(160, 86, "正のフィードバック", { a: "middle", fs: 10, c: H, b: 1 });
    },
    budget: function () {
      return t(10, 20, "1.5℃（確率50%）までに出せるCO2", { fs: 12, b: 1 }) +
        '<rect x="10" y="34" width="300" height="34" rx="6" fill="' + S + '" stroke="' + B + '"/><rect x="10" y="34" width="262" height="34" rx="6" fill="' + D + '"/>' +
        t(140, 56, "すでに出した分", { a: "middle", c: "#fff", b: 1 }) + t(292, 56, "残り", { a: "middle", fs: 11, b: 1, c: D }) +
        '<rect x="150" y="84" width="160" height="56" rx="10" fill="#fff" stroke="' + H + '" stroke-width="2"/>' +
        t(230, 106, "残り約2750億トン", { a: "middle", b: 1, c: H }) + t(230, 126, "今のペースで約7年", { a: "middle", fs: 12, b: 1 }) +
        t(10, 104, "2024年初めの時点", { fs: 11, c: G }) + t(10, 122, "（GCB2023）", { fs: 11, c: G }) +
        '<line x1="272" y1="70" x2="272" y2="84" stroke="' + H + '" stroke-width="2"/>';
    },
    neutral: function () {
      return '<path d="M160 40 L160 132 M120 132 L200 132" stroke="' + G + '" stroke-width="3"/><path d="M60 54 L260 54" stroke="' + D + '" stroke-width="4"/><circle cx="160" cy="54" r="6" fill="' + D + '"/>' +
        '<rect x="20" y="62" width="90" height="56" rx="8" fill="#fff4ec" stroke="' + H + '"/>' + t(65, 86, "出す", { a: "middle", b: 1, c: H }) + t(65, 104, "排出を最小に", { a: "middle", fs: 11 }) +
        '<rect x="210" y="62" width="90" height="56" rx="8" fill="' + S + '" stroke="' + B + '"/>' + t(255, 86, "取り除く", { a: "middle", b: 1, c: D }) + t(255, 104, "森林・CDR", { a: "middle", fs: 11 }) +
        t(160, 24, "差し引き ＝ ゼロ", { a: "middle", b: 1, fs: 13 });
    },
    sink: function () {
      return t(10, 20, "人間が出したCO2はどこへ行く？", { fs: 12, b: 1 }) +
        '<rect x="10" y="34" width="132" height="44" fill="#fff4ec" stroke="' + H + '"/><rect x="142" y="34" width="168" height="44" fill="' + S + '" stroke="' + B + '"/>' +
        t(76, 54, "大気にたまる", { a: "middle", b: 1, c: H }) + t(76, 70, "約44%", { a: "middle", fs: 12 }) +
        t(226, 54, "海と陸が吸う", { a: "middle", b: 1, c: D }) + t(226, 70, "約56%", { a: "middle", fs: 12 }) +
        '<path d="M160 112 q10 -10 20 0 t20 0 t20 0 t20 0" fill="none" stroke="' + B + '" stroke-width="3"/>' + t(200, 136, "海（溶けこむ）", { a: "middle", fs: 11, c: G }) +
        '<path d="M270 128 l12 -30 l12 30 z" fill="#a6e3bd" stroke="#4f9b6c"/><rect x="279" y="128" width="6" height="8" fill="#7a5a3a"/>' + t(282, 148, "陸（森林）", { a: "middle", fs: 11, c: G }) +
        t(10, 112, "温暖化が進むと", { fs: 11, c: G }) + t(10, 128, "吸う割合が", { fs: 11, c: G }) + t(10, 144, "下がる見込み", { fs: 11, c: H, b: 1 });
    },
    cdr: function () {
      return AR + t(10, 20, "大気から取り除く方法", { fs: 12, b: 1 }) +
        '<rect x="10" y="36" width="140" height="60" rx="10" fill="#eefaf2" stroke="#4f9b6c"/>' + t(80, 58, "従来の方法", { a: "middle", b: 1, c: "#15683f" }) + t(80, 76, "植林・森林の回復", { a: "middle", fs: 11 }) + t(80, 90, "ほぼ全部（年約20億トン）", { a: "middle", fs: 10, c: G }) +
        '<rect x="170" y="36" width="140" height="60" rx="10" fill="' + S + '" stroke="' + B + '"/>' + t(240, 58, "新しい方法", { a: "middle", b: 1, c: D }) + t(240, 76, "DACCS・BECCSなど", { a: "middle", fs: 11 }) + t(240, 90, "まだごく少ない", { a: "middle", fs: 10, c: G }) +
        ar(160, 104, 160, 128, D) + t(160, 146, "オーバーシュートした気温を下げるのに必要", { a: "middle", fs: 11, b: 1, c: H });
    },
    ccs: function () {
      return AR + '<rect x="20" y="40" width="40" height="50" fill="' + L + '"/><rect x="34" y="18" width="12" height="24" fill="' + G + '"/>' + t(40, 106, "工場・発電所", { a: "middle", fs: 11 }) +
        ar(64, 60, 118, 60) + '<rect x="122" y="44" width="76" height="32" rx="8" fill="' + S + '" stroke="' + B + '"/>' + t(160, 64, "CO2を集める", { a: "middle", fs: 11, b: 1 }) +
        ar(202, 54, 246, 34) + t(276, 30, "使う（U）", { a: "middle", fs: 11, b: 1, c: D }) +
        ar(160, 80, 160, 112) + '<rect x="20" y="118" width="290" height="28" fill="#efe6d8"/>' + t(160, 137, "地下深くの地層に閉じ込める（S）", { a: "middle", fs: 11, b: 1 }) +
        t(250, 72, "出るCO2をとらえる", { fs: 10, c: G }) + t(250, 86, "（CDRとは別）", { fs: 10, c: G });
    },
    tipping: function () {
      return '<path d="M10 130 C60 130 90 60 150 50 C210 60 240 130 310 132" fill="none" stroke="' + B + '" stroke-width="3"/>' +
        '<circle cx="118" cy="62" r="10" fill="' + H + '"/>' + t(70, 40, "まだ戻れる", { fs: 11, c: G }) +
        '<line x1="150" y1="28" x2="150" y2="140" stroke="' + D + '" stroke-dasharray="4 3"/>' + t(150, 22, "境目", { a: "middle", b: 1, c: D }) +
        t(230, 78, "越えると", { fs: 11, c: H, b: 1 }) + t(230, 94, "自分で進む", { fs: 11, c: H, b: 1 }) + t(14, 148, "例：氷床の崩壊、サンゴ礁の大量死", { fs: 11 });
    },
    amoc: function () {
      return AR + '<path d="M40 30 L280 30 L280 140 L40 140 Z" fill="' + S + '" stroke="' + L + '"/>' + t(48, 46, "南（赤道側）", { fs: 11, c: G }) + t(272, 46, "北（グリーンランド付近）", { a: "end", fs: 11, c: G }) +
        '<path d="M60 62 L240 62" stroke="' + H + '" stroke-width="5" marker-end="url(#ARW)"/>' + t(150, 80, "暖かい表面の水が北へ", { a: "middle", fs: 11, b: 1, c: H }) +
        '<path d="M256 70 L256 112" stroke="' + D + '" stroke-width="5" marker-end="url(#ARW)"/>' + t(236, 98, "冷えて沈む", { a: "end", fs: 10, b: 1 }) +
        '<path d="M240 118 L70 118" stroke="' + D + '" stroke-width="5" marker-end="url(#ARW)"/>' + t(176, 136, "冷たい深層の水が南へ", { a: "middle", fs: 11, b: 1, c: D }) +
        t(160, 20, "とけた真水が増えると沈みにくくなる→弱まる", { a: "middle", fs: 11, b: 1 });
    },
    extreme: function () {
      return t(10, 18, "気温の分布が右へずれると…", { fs: 12, b: 1 }) +
        '<line x1="10" y1="130" x2="310" y2="130" stroke="' + G + '"/>' +
        '<path d="M20 130 C80 128 100 40 140 40 C180 40 200 128 260 130" fill="none" stroke="' + G + '" stroke-width="2" stroke-dasharray="5 4"/>' +
        '<path d="M60 130 C120 128 140 40 180 40 C220 40 240 128 300 130" fill="' + S + '" fill-opacity=".6" stroke="' + B + '" stroke-width="3"/>' +
        '<path d="M238 130 C244 116 250 104 256 96 C270 112 286 126 300 130 Z" fill="' + H + '"/>' +
        t(120, 34, "今まで", { a: "middle", fs: 11, c: G }) + t(196, 34, "温暖化後", { a: "middle", fs: 11, c: D, b: 1 }) +
        t(310, 70, "まれな暑さが", { a: "end", fs: 11, c: H, b: 1 }) + t(300, 146, "大きく増える", { a: "end", fs: 11, c: H, b: 1 }) + t(10, 146, "1℃で水蒸気 約7%増 → 大雨も強まる", { fs: 11 });
    },
    acid: function () {
      return AR + t(30, 30, "CO2", { b: 1, fs: 14, c: G }) + ar(48, 38, 80, 70, G) +
        '<rect x="10" y="74" width="300" height="70" fill="' + S + '"/><path d="M10 74 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke="' + B + '" stroke-width="2"/>' +
        t(90, 104, "溶けて炭酸になる", { fs: 12, b: 1, c: D }) + t(90, 124, "→ 貝やサンゴが殻を作りにくい", { fs: 11 }) +
        '<rect x="200" y="14" width="110" height="50" rx="8" fill="#fff" stroke="' + H + '"/>' + t(255, 34, "pH 約0.1低下", { a: "middle", b: 1, c: H }) + t(255, 52, "今は約8.1", { a: "middle", fs: 11 });
    },
    albedo: function () {
      return AR + '<circle cx="160" cy="20" r="12" fill="#ffd27a"/>' +
        ar(146, 30, 80, 84, "#d89a1a") + ar(80, 92, 40, 40, B, 3) + ar(174, 30, 240, 84, "#d89a1a") + ar(240, 92, 268, 70, B, 1.2) +
        '<rect x="20" y="96" width="130" height="36" fill="#fff" stroke="' + L + '"/>' + t(85, 119, "雪・氷", { a: "middle", b: 1 }) + t(85, 148, "ほとんどはね返す", { a: "middle", fs: 11, c: D, b: 1 }) +
        '<rect x="170" y="96" width="130" height="36" fill="#1f5f86"/>' + t(235, 119, "海・地面", { a: "middle", b: 1, c: "#fff" }) + t(235, 148, "多く吸って温まる", { a: "middle", fs: 11, c: H, b: 1 }) +
        t(310, 30, "地球全体 約0.30", { a: "end", fs: 11, c: G });
    },
    ipcc: function () {
      var b = [["世界の論文", 8], ["IPCCが評価", 88], ["要約を各国が承認", 168], ["COPの交渉", 248]], s = AR;
      b.forEach(function (q, i) { s += '<rect x="' + q[1] + '" y="56" width="64" height="44" rx="8" fill="' + (i === 3 ? "#fff4ec" : S) + '" stroke="' + (i === 3 ? H : B) + '"/>'; var w = q[0].length > 6 ? [q[0].slice(0, 5), q[0].slice(5)] : [q[0]]; w.forEach(function (x, j) { s += t(q[1] + 32, (w.length > 1 ? 74 : 82) + j * 15, x, { a: "middle", fs: 11, b: 1 }); }); if (i < 3) s += ar(q[1] + 65, 78, q[1] + 79, 78); });
      return s + t(160, 30, "IPCCは自分で研究せず、評価してまとめる", { a: "middle", fs: 12, b: 1 }) + t(160, 130, "第6次評価報告書：2021〜2023年", { a: "middle", fs: 11, c: G });
    },
    ssp: function () {
      return t(10, 16, "2081〜2100年の気温上昇（産業革命前比）", { fs: 11, c: G }) +
        '<line x1="30" y1="140" x2="300" y2="140" stroke="' + G + '"/><line x1="30" y1="140" x2="30" y2="24" stroke="' + G + '"/>' +
        '<path d="M30 112 C90 102 140 98 200 99" fill="none" stroke="' + B + '" stroke-width="3"/>' + t(206, 103, "SSP1-1.9 約1.4℃", { fs: 11, b: 1, c: D }) +
        '<path d="M30 112 C90 96 140 64 200 36" fill="none" stroke="' + H + '" stroke-width="3"/>' + t(206, 40, "SSP5-8.5", { fs: 11, b: 1, c: H }) + t(206, 54, "約4.4℃", { fs: 11, b: 1, c: H }) +
        t(36, 134, "今", { fs: 11, c: G }) + t(40, 40, "社会の選び方で", { fs: 11 }) + t(40, 54, "大きく分かれる", { fs: 11, b: 1 });
    },
    rcp: function () {
      var r = [["RCP8.5", 34, H], ["RCP6.0", 66, "#c49a2a"], ["RCP4.5", 88, B], ["RCP2.6", 112, D]], s = '<line x1="30" y1="140" x2="250" y2="140" stroke="' + G + '"/><line x1="30" y1="140" x2="30" y2="20" stroke="' + G + '"/>';
      r.forEach(function (q) { s += '<path d="M30 124 C110 120 170 ' + (q[1] + 14) + " 240 " + q[1] + '" fill="none" stroke="' + q[2] + '" stroke-width="3"/>' + t(246, q[1] + 4, q[0], { fs: 11, b: 1, c: q[2] }); });
      return t(10, 14, "2100年の放射強制力（W/m²）が名前の数字", { fs: 11, c: G }) + s + t(34, 154, "第5次評価報告書で使われた", { fs: 10, c: G });
    },
    ndc: function () {
      var s = AR + '<line x1="20" y1="132" x2="300" y2="132" stroke="' + G + '"/>';
      [[30, 104, "1回目"], [110, 84, "2回目"], [190, 64, "3回目"]].forEach(function (q) { s += '<rect x="' + q[0] + '" y="' + q[1] + '" width="70" height="' + (132 - q[1]) + '" fill="' + S + '" stroke="' + B + '"/>' + t(q[0] + 35, q[1] + 20, q[2], { a: "middle", fs: 11, b: 1 }); });
      return s + ar(58, 92, 124, 72, H) + ar(138, 72, 204, 52, H) + '<rect x="270" y="30" width="40" height="102" fill="none" stroke="' + H + '" stroke-dasharray="4 3"/>' + t(290, 24, "1.5℃に必要", { a: "middle", fs: 10, b: 1, c: H }) +
        t(20, 24, "5年ごとに、前より高い目標へ", { fs: 12, b: 1 }) + t(20, 148, "次は2025年提出（COP28で要請）", { fs: 11, c: G });
    },
    mitadapt: function () {
      return '<rect x="10" y="20" width="145" height="124" rx="10" fill="' + S + '" stroke="' + B + '"/>' + t(82, 42, "緩和策", { a: "middle", b: 1, fs: 14, c: D }) + t(82, 60, "原因を減らす", { a: "middle", fs: 11 }) +
        t(22, 86, "・再生可能エネルギー", { fs: 11 }) + t(22, 104, "・省エネ", { fs: 11 }) + t(22, 122, "・森林を守る", { fs: 11 }) +
        '<rect x="165" y="20" width="145" height="124" rx="10" fill="#eefaf2" stroke="#4f9b6c"/>' + t(237, 42, "適応策", { a: "middle", b: 1, fs: 14, c: "#15683f" }) + t(237, 60, "影響に備える", { a: "middle", fs: 11 }) +
        t(177, 86, "・堤防や排水", { fs: 11 }) + t(177, 104, "・暑さに強い作物", { fs: 11 }) + t(177, 122, "・早期警報", { fs: 11 });
    }
  };
  var LABEL = { ecs: "ECSとTCRの違いを示す気温のグラフ", zec: "排出ゼロ後に気温がほぼ横ばいになる図", forcing: "地球に入る光と出る熱の差を示す図", feedback: "氷がとけて温暖化が強まる連鎖の図", budget: "1.5℃までの炭素予算の残りを示す帯グラフ", neutral: "排出と除去がつり合う天びんの図", sink: "出したCO2の行き先を示す図", cdr: "CO2を取り除く方法を比べた図", ccs: "CO2の回収・利用・貯留の流れ", tipping: "境目を越えると戻れないことを示す図", amoc: "大西洋の海の循環の図", extreme: "気温の分布がずれて極端な暑さが増える図", acid: "CO2が海に溶けて酸性化する図", albedo: "雪と海の光のはね返し方の違い", ipcc: "IPCCの報告書がCOPに届くまでの流れ", ssp: "SSPシナリオごとの気温の違い", rcp: "4つのRCPの道筋", ndc: "NDCを5年ごとに引き上げる図", mitadapt: "緩和策と適応策の比較" };
  MUN.terms20 = function (d) {
    var M = MUN;
    if (!d || !d["グループ"]) return "";
    var h = '<section class="t20" id="t20" aria-labelledby="t20h"><h2 id="t20h">' + M.esc(d["見出し"]) + "</h2><p>" + M.md(d["説明"]) + "</p>" +
      '<p class="t20-ooa">' + M.md("専門的な数字（ECS・TCR・ZECなど）は、会議で深く議論しすぎると「気候変動に関する過度に専門的な議論」にあたるおそれがあります。※アウトオブアジェンダ⑤ のついた言葉は、数字を出典つきで短く引用する程度にしましょう。") + "</p>" +
      '<nav class="t20-nav" aria-label="グループへ移動">' + d["グループ"].map(function (g) { return '<a href="#' + g.id + '">' + M.esc(g["見出し"]) + "</a>"; }).join("") + "</nav>";
    d["グループ"].forEach(function (g) {
      h += '<section class="t20-g" id="' + g.id + '"><h3>' + M.esc(g["見出し"]) + '</h3><p class="muted">' + M.md(g["説明"]) + '</p><div class="t20-list">';
      g["用語"].forEach(function (x) {
        var fig = F[x["図"]] ? '<figure class="t20-fig"><svg viewBox="0 0 320 156" role="img" aria-label="' + M.esc(LABEL[x["図"]] || x["用語"]) + '">' + F[x["図"]]() + "</svg></figure>" : "";
        h += '<article class="t20-card" id="t20-' + x.id + '"><header><h4>' + M.esc(x["用語"]) + (x.ooa ? ' <span class="t20-tag">深入り注意</span>' : "") + '</h4><p class="t20-full">' + M.esc(x["正式"]) + "</p></header>" +
          '<p class="t20-one"><span class="t20-lbl">一言で</span>' + M.esc(x["一言"]) + "</p>" + fig +
          '<dl><dt>仕組み・背景</dt><dd>' + M.md(x["仕組み"]) + "</dd><dt>なぜ重要か</dt><dd>" + M.md(x["重要"]) + "</dd></dl>" +
          '<p class="t20-src">出典：' + M.md(x["出典"]) + "</p></article>";
      });
      h += "</div></section>";
    });
    return h + "</section>";
  };
})();
