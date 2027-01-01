/* 図解（第8章の設計図）をまとめた部品。担当C。
   ・各ページの js/pages/*.js が、このファイルを読み込んでから図を差し込みます（HTMLは書き換えません）。
   ・図の文字はHTMLの文字なので、スマホ（幅390）でも13px以上で読めます。線や曲線だけSVGで描きます。
   ・数字は data/*.json から取ります。データから決まらない所は「（HALTさんが確定）」「（要確認）」と書き、推測で埋めません。
   ・動きは「線を描く」「棒が伸びる」の2種類だけ。画面に入ったとき1回。動きを減らす設定では動かしません。 */
(function () {
  "use strict";
  var M = window.MUN;
  function esc(s) { return M ? M.esc(s) : String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function md(s) { return M ? M.md(s) : esc(s); }
  function plain(s) { return M ? M.plain(s) : String(s || ""); }

  /* ---------- 見た目（css/ は担当Aの持ち分なので、図の分だけここで差し込む） ---------- */
  var CSS = [
    ".dg{margin:18px 0 22px;border:1px solid var(--line,#cfe5f3);border-radius:14px;background:var(--bg,#fff);padding:14px 14px 10px}",
    ".dg>.dg-cap{display:block;font-weight:800;color:var(--un-dk,#0b6fa4);font-size:16px;line-height:1.45;margin:0 0 10px}",
    ".dg>.dg-cap small{display:block;font-weight:500;color:var(--muted,#5a7287);font-size:13.5px}",
    ".dg .dg-tag{display:inline-block;font-size:12.5px;font-weight:700;border-radius:999px;padding:1px 9px;margin-left:6px;vertical-align:2px;background:var(--bg2,#f1f8fd);color:var(--un-dk,#0b6fa4);border:1px solid var(--line,#cfe5f3)}",
    ".dg .dg-tag.wait{background:#fff6e5;border-color:#f0d49a;color:#7a5410}",
    ".dg .dg-note{font-size:13.5px;color:var(--muted,#5a7287);margin:8px 0 0;line-height:1.6}",
    ".dg .dg-note b{color:var(--ink,#14324a)}",
    ".dg .dg-hold{background:#fff8ea;border:1px dashed #e5b75a;border-radius:10px;padding:8px 12px;font-size:13.5px;margin:10px 0 0;line-height:1.6}",
    ".dg details.dg-read{margin-top:10px;font-size:14.5px}",
    ".dg details.dg-read>summary{cursor:pointer;color:var(--un-dk,#0b6fa4);font-weight:700;min-height:40px;display:flex;align-items:center}",
    ".dg details>summary{list-style:none}",
    ".dg details>summary::-webkit-details-marker{display:none}",
    ".dg details>summary::before{content:'▶';font-size:.75em;margin-right:6px;flex:none}",
    ".dg details[open]>summary::before{content:'▼'}",
    ".dg details.dg-read ol,.dg details.dg-read ul{margin:6px 0;padding-left:1.4em}",
    ".dg a{color:inherit}",
    /* 箱と矢印（フローチャート） */
    ".dg-node{display:block;border:2px solid var(--un,#009edb);border-radius:10px;background:var(--bg,#fff);padding:8px 10px;text-decoration:none;color:var(--ink,#14324a);font-size:14.5px;line-height:1.5}",
    "a.dg-node:hover,a.dg-node:focus{background:var(--bg2,#f1f8fd)}",
    ".dg-node b{display:block;font-size:15px}",
    ".dg-node small{display:block;color:var(--muted,#5a7287);font-size:13.5px}",
    ".dg-start{display:table;margin:0 auto;background:var(--un-dk,#0b6fa4);color:#fff;border-color:var(--un-dk,#0b6fa4);border-radius:999px;font-weight:800;padding:6px 18px}",
    ".dg-q{position:relative;margin:0 auto;max-width:330px;text-align:center;font-weight:800;color:#6b4a00;background:#fff3d6;border:2px solid #e0a526;border-radius:12px;padding:10px 14px;font-size:15px}",
    ".dg-q:before{content:'◆ ';color:#e0a526}",
    ".dg-down{display:block;text-align:center;color:var(--un,#009edb);font-size:18px;line-height:1;margin:4px 0}",
    ".dg-down:before{content:'';display:block;width:2px;height:12px;background:var(--un,#009edb);margin:0 auto}",
    ".dg-down:after{content:'▼'}",
    ".dg-yes,.dg-no{font-size:13px;font-weight:800;border-radius:6px;padding:0 6px;white-space:nowrap}",
    ".dg-yes{color:#0e6b45;background:#e4f6ec}.dg-no{color:#8a3b12;background:#fdece3}",
    /* 図8-1 */
    ".dg-flow1 .cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:10px}",
    ".dg-flow1 .col{background:var(--bg2,#f1f8fd);border-radius:12px;padding:10px}",
    ".dg-flow1 .col>h4{margin:0 0 4px;font-size:15px;color:var(--un-dk,#0b6fa4)}",
    ".dg-flow1 .col>p.when{margin:0 0 8px;font-size:13.5px;color:var(--muted,#5a7287)}",
    ".dg-flow1 .col .dg-node{margin:0}",
    ".dg-flow1 .col .dg-down{margin:2px 0}",
    ".dg-flow1 .col.c3 .dg-node{border-color:#1d9a8a}",
    ".dg-flow1 .tabs1{display:none}",
    ".dg-flow1 .branch{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:8px 0 0;font-size:14px}",
    ".dg-flow1 .branch span{background:var(--bg2,#f1f8fd);border-radius:8px;padding:2px 10px}",
    "@media(max-width:760px){.dg-flow1 .cols{grid-template-columns:1fr}.dg-flow1 .tabs1{display:flex;gap:6px;margin:10px 0 0}.dg-flow1 .tabs1 button{flex:1;font:inherit;font-size:14.5px;font-weight:800;min-height:44px;border:2px solid var(--un,#009edb);background:var(--bg,#fff);color:var(--un-dk,#0b6fa4);border-radius:10px;padding:4px}.dg-flow1 .tabs1 button[aria-selected=true]{background:var(--un-dk,#0b6fa4);color:#fff;border-color:var(--un-dk,#0b6fa4)}.dg-flow1 .col:not(.on){display:none}.dg-flow1 .branch{display:none}}",
    /* 図8-2 路線図 */
    ".dg-road ol.line{list-style:none;margin:6px 0 0;padding:0;display:grid;grid-template-columns:repeat(var(--n,6),minmax(0,1fr));gap:0;position:relative}",
    ".dg-road ol.line:before{content:'';position:absolute;left:4%;right:4%;top:21px;height:6px;border-radius:3px;background:var(--sky,#dcf0fb)}",
    ".dg-road li{position:relative;text-align:center;padding:0 4px}",
    ".dg-road .stn{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:50%;background:var(--bg,#fff);border:4px solid var(--un,#009edb);font-weight:800;color:var(--un-dk,#0b6fa4);text-decoration:none;font-size:15px}",
    ".dg-road li.extra .stn{border-color:#1d9a8a;color:#13685d}",
    ".dg-road li.guide .stn{border-color:#e0a526;color:#6b4a00;background:#fff3d6}",
    ".dg-road .ttl{display:block;font-size:14px;line-height:1.45;margin-top:6px;font-weight:700}",
    ".dg-road .fig{display:block;font-size:13px;color:var(--muted,#5a7287);margin-top:2px}",
    ".dg-road .sub{margin:14px 0 0;padding:10px 12px;background:var(--bg2,#f1f8fd);border-radius:10px;font-size:14px}",
    ".dg-road .sub ol.line:before{background:#cdeee8}",
    "@media(max-width:760px){.dg-road ol.line{grid-template-columns:1fr;gap:0}.dg-road ol.line:before{left:21px;right:auto;top:6px;bottom:6px;width:6px;height:auto}.dg-road li{display:grid;grid-template-columns:46px 1fr;gap:10px;text-align:left;align-items:center;padding:4px 0}.dg-road .ttl{margin-top:0}}",
    /* 図8-3 ピラミッド */
    ".dg-pyr .wrap3{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:14px;align-items:start}",
    ".dg-pyr .tiers{display:flex;flex-direction:column;align-items:center;gap:3px}",
    ".dg-pyr .tier{font:inherit;display:block;border:0;cursor:pointer;color:#fff;font-weight:800;font-size:15px;min-height:46px;padding:6px 4px;clip-path:polygon(var(--i,10%) 0,calc(100% - var(--i,10%)) 0,calc(100% - var(--o,0%)) 100%,var(--o,0%) 100%);width:100%}",
    ".dg-pyr .tier[aria-pressed=true]{outline:3px solid #e0a526;outline-offset:-3px}",
    ".dg-pyr .tier .now{display:block;font-size:12.5px;font-weight:700}",
    ".dg-pyr .cards{display:flex;flex-direction:column;gap:6px}",
    ".dg-pyr .card3{border:1px solid var(--line,#cfe5f3);border-left:6px solid var(--c);border-radius:10px;padding:6px 10px;font-size:14px;line-height:1.55}",
    ".dg-pyr .card3 b{display:block;font-size:14.5px}",
    ".dg-pyr .card3.dim{opacity:.45}",
    ".dg-pyr .side{font-size:13px;color:var(--muted,#5a7287);text-align:center;margin:4px 0 0}",
    "@media(max-width:760px){.dg-pyr .wrap3{grid-template-columns:1fr}.dg-pyr .tiers{max-width:330px;margin:0 auto;width:100%}.dg-pyr .card3:not(.sel){display:none}.dg-pyr .cards.all .card3{display:block}}",
    /* 図8-4 オーバーシュート */
    ".dg-os .plot{position:relative;max-width:760px;margin:0 auto}",
    ".dg-os svg{display:block;width:100%;height:auto;overflow:visible}",
    ".dg-os .lab{position:absolute;transform:translate(-50%,-50%);font-size:13.5px;font-weight:800;color:var(--un-dk,#0b6fa4);background:var(--bg,#fff);border:2px solid var(--un,#009edb);border-radius:999px;padding:1px 9px;white-space:nowrap;line-height:1.5}",
    ".dg-os .lab.red{color:#a5281b;border-color:#d9776b}",
    ".dg-os .ax{position:absolute;font-size:13px;color:var(--muted,#5a7287);white-space:nowrap}",
    ".dg-os .ax2{max-width:760px;margin:2px auto 0;text-align:right;font-size:13px;color:var(--muted,#5a7287)}",
    ".dg-os .key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13.5px;margin:6px 0 0}",
    ".dg-os .key i{display:inline-block;width:22px;height:0;border-top:3px solid var(--un,#009edb);vertical-align:middle;margin-right:5px}",
    ".dg-os .key i.r{height:12px;border:0;background:#f3c9c3}",
    ".dg-os .key i.d{border-top:2px dashed #8a99a6}",
    ".dg-os .key i.l{border-top:2px dashed #d0574a}",
    ".dg-os ol.steps{margin:10px 0 0;padding-left:1.6em;font-size:14.5px}",
    ".dg-os ol.steps li{margin:2px 0}",
    ".dg-os path.draw{stroke-dasharray:1;stroke-dashoffset:0}",
    ".dg-anim .dg-os path.draw{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .8s ease-out}",
    ".dg-anim .dg-os .area{opacity:0;transition:opacity .4s ease-out .8s}",
    ".dg-anim.dg-in .dg-os path.draw{stroke-dashoffset:0}",
    ".dg-anim.dg-in .dg-os .area{opacity:1}",
    "@media(max-width:600px){.dg-os .lab.hm,.dg-os .ax .hm{display:none}.dg-os .lab{font-size:13px;padding:0 7px}}",
    /* 図8-5 タイムライン */
    ".dg-tl ol.tl{list-style:none;margin:6px 0 0;padding:0 0 0 22px;position:relative}",
    ".dg-tl ol.tl:before{content:'';position:absolute;left:7px;top:6px;bottom:6px;width:4px;border-radius:2px;background:var(--sky,#dcf0fb)}",
    ".dg-tl li{position:relative;margin:0 0 10px;padding:6px 10px;border:1px solid var(--line,#cfe5f3);border-radius:10px;font-size:14.5px;line-height:1.55}",
    ".dg-tl li:before{content:'';position:absolute;left:-21px;top:12px;width:12px;height:12px;border-radius:50%;background:var(--bg,#fff);border:3px solid var(--un,#009edb)}",
    ".dg-tl li.now{border:2px solid #d0574a;background:#fff4f2}",
    ".dg-tl li.now:before{border-color:#d0574a;background:#d0574a}",
    ".dg-tl li.future{border-style:dashed}",
    ".dg-tl li small{font-size:13px}",
    ".dg-tl li .when{display:block;font-weight:800;color:var(--un-dk,#0b6fa4);font-size:14px}",
    ".dg-tl li.now .when{color:#a5281b}",
    ".dg-tl .band{margin:8px 0 2px}",
    ".dg-tl details.dg-refs{margin:4px 0 0;font-size:14.5px}",
    ".dg-tl details.dg-refs>summary{cursor:pointer;color:var(--muted,#5a7287);font-weight:700;min-height:40px;display:flex;align-items:center}",
    ".dg-tl details.dg-refs li{color:var(--muted,#5a7287)}",
    ".dg-tl .band .bar{display:flex;height:26px;border-radius:6px;overflow:hidden;font-size:13px;font-weight:700;line-height:26px;color:#fff}",
    ".dg-tl .band .bar span{padding:0 6px;white-space:nowrap;overflow:hidden}",
    ".dg-tl .band .ticks{display:flex;gap:0;font-size:13px;color:var(--muted,#5a7287);margin-top:2px}",
    /* 図8-6 判定フロー */
    ".dg-cat .rows{display:flex;flex-direction:column;gap:0}",
    ".dg-cat .rowq{display:grid;grid-template-columns:minmax(0,5fr) auto minmax(0,7fr);gap:8px;align-items:center}",
    ".dg-cat .rowq .dg-q{max-width:none;margin:0;text-align:left}",
    ".dg-cat .res{border:2px solid var(--c);border-radius:10px;padding:6px 10px;font-size:14px;line-height:1.55;background:var(--bg,#fff)}",
    ".dg-cat .res>b{display:inline-block;background:var(--c);color:#fff;border-radius:6px;padding:0 8px;margin-bottom:2px}",
    ".dg-cat .res ul{margin:2px 0 0;padding-left:1.2em}",
    ".dg-cat .res .chk{color:#7a5410;font-weight:700}",
    ".dg-cat .no{padding:2px 0 2px 24px}",
    ".dg-cat .ar-d{display:none}",
    ".dg-cat .stepper{display:none}",
    "@media(max-width:760px){.dg-cat .rowq{grid-template-columns:1fr;gap:4px}.dg-cat .rowq .arrow{justify-self:center}.dg-cat .ar-r{display:none}.dg-cat .ar-d{display:inline}.dg-cat.stepmode .rows{display:none}.dg-cat.stepmode .stepper{display:block}}",
    ".dg-cat .stepper .card{border:2px solid #e0a526;border-radius:12px;padding:10px;background:#fffaf0}",
    ".dg-cat .stepper .card p{margin:0 0 8px;font-weight:800;font-size:15.5px}",
    ".dg-cat .stepper .btns{display:flex;gap:8px}",
    ".dg-cat .stepper button{flex:1;font:inherit;font-weight:800;min-height:44px;border-radius:10px;border:2px solid var(--un,#009edb);background:var(--bg,#fff);color:var(--un-dk,#0b6fa4)}",
    ".dg-cat .stepper .restart{margin-top:8px;width:100%}",
    ".dg-cat .modebtn{font:inherit;font-size:14px;font-weight:700;min-height:40px;border:1px solid var(--line,#cfe5f3);background:var(--bg2,#f1f8fd);border-radius:999px;padding:2px 12px;color:var(--un-dk,#0b6fa4);margin:0 0 8px;display:none}",
    "@media(max-width:760px){.dg-cat .modebtn{display:inline-block}}",
    /* 図8-7 マトリクス */
    ".dg-mx table{border-collapse:separate;border-spacing:3px;width:100%;table-layout:fixed;font-size:14px}",
    ".dg-mx th,.dg-mx td{border-radius:8px;padding:6px;vertical-align:middle;text-align:center}",
    ".dg-mx thead th{background:var(--bg2,#f1f8fd);color:var(--ink,#14324a);font-size:14px;line-height:1.4}",
    ".dg-mx thead th small{display:block;font-weight:500;color:var(--muted,#5a7287);font-size:12.5px}",
    ".dg-mx tbody th{color:#fff;background:var(--c);font-size:14.5px}",
    ".dg-mx tbody td{background:#f7fbfe;border:1px solid var(--line2,#e7f2f9)}",
    ".dg-mx .corner{font-size:12.5px!important;text-align:left!important;line-height:1.4}",
    ".dg-chip{display:inline-block;margin:2px;border:2px solid var(--c);border-radius:999px;padding:0 9px;font-weight:700;font-size:14px;text-decoration:none;color:var(--ink,#14324a);background:var(--bg,#fff);line-height:1.6;white-space:nowrap}",
    "a.dg-chip:hover{background:var(--bg2,#f1f8fd)}",
    ".dg-mx .mcards{display:none}",
    ".dg-mx .mcard{border:1px solid var(--line,#cfe5f3);border-left:8px solid var(--c);border-radius:10px;padding:8px 10px;margin:0 0 8px}",
    ".dg-mx .mcard h4{margin:0 0 4px;font-size:15px}",
    ".dg-mx .mcard ul{list-style:none;margin:0;padding:0;font-size:14.5px}",
    ".dg-mx .mcard li{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:3px 0;border-top:1px dashed var(--line2,#e7f2f9)}",
    ".dg-mx .mcard li .to{color:var(--muted,#5a7287)}",
    "@media(max-width:760px){.dg-mx .mtable{display:none}.dg-mx .mcards{display:block}}",
    /* 図8-9 横棒グラフ */
    ".dg-bars .btabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}",
    ".dg-bars .btabs button{font:inherit;font-size:14.5px;font-weight:800;min-height:44px;border:2px solid var(--un,#009edb);background:var(--bg,#fff);color:var(--un-dk,#0b6fa4);border-radius:999px;padding:2px 14px}",
    ".dg-bars .btabs button[aria-selected=true]{background:var(--un-dk,#0b6fa4);border-color:var(--un-dk,#0b6fa4);color:#fff}",
    ".dg-legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13.5px;margin:0 0 8px}",
    ".dg-legend span:before{content:'';display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--c);margin-right:5px;vertical-align:-1px}",
    ".dg-bars .chart{position:relative}",
    ".dg-bars .brow{display:grid;grid-template-columns:10.5em 1fr;gap:8px;align-items:center;min-height:28px;font-size:14.5px}",
    ".dg-bars .brow .nm{text-align:right;line-height:1.3}",
    ".dg-bars .brow .nm small{display:block;font-size:12.5px;color:var(--muted,#5a7287)}",
    ".dg-bars .brow.other .nm{color:var(--muted,#5a7287)}",
    ".dg-bars .track{position:relative;display:flex;align-items:center;gap:6px;min-height:22px}",
    ".dg-bar{display:block;height:18px;border-radius:0 4px 4px 0;background:var(--c);flex:none}",
    ".dg-bars .val{font-weight:800;font-size:14px;white-space:nowrap}",
    ".dg-bars .ref{position:absolute;top:0;bottom:0;border-left:2px dashed #d0574a;pointer-events:none}",
    ".dg-bars .ref span{position:absolute;top:-1.6em;left:4px;font-size:13px;color:#a5281b;font-weight:800;white-space:nowrap}",
    ".dg-bars .plot{position:relative;padding-top:1.6em}",
    ".dg-bars .reflay{position:absolute;top:0;bottom:0;right:0;pointer-events:none}",
    "@media(max-width:600px){.dg-bars .brow{grid-template-columns:1fr;gap:0;margin-bottom:4px}.dg-bars .brow .nm{text-align:left;font-weight:700}.dg-bars .brow .nm small{display:inline;margin-left:6px}.dg-bars .reflay{left:0!important}.dg-bars .brow .nm{position:relative;z-index:1;background:var(--bg,#fff)}.dg-bars .dg-legend{margin-bottom:12px}}",
    ".dg-anim .dg-bar{transform-origin:left center;transform:scaleX(0);transition:transform .6s ease-out}",
    ".dg-anim.dg-in .dg-bar{transform:scaleX(1)}",
    /* 図8-10 ミニダッシュボード */
    ".dg-dash .grid4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
    ".dg-dash .pane{background:var(--bg2,#f1f8fd);border-radius:12px;padding:10px 12px;font-size:14.5px}",
    ".dg-dash .pane h4{margin:0 0 6px;font-size:15px;color:var(--un-dk,#0b6fa4)}",
    ".dg-dash .mrow{display:grid;grid-template-columns:9em 1fr;gap:8px;align-items:center;margin:4px 0}",
    ".dg-dash .mrow .t{display:flex;align-items:center;gap:6px;min-width:0}",
    ".dg-dash .mrow .dg-bar+b{flex:none;white-space:nowrap}",
    ".dg-dash .mrow .dg-bar{height:16px}",
    ".dg-dash .axis5{position:relative;display:grid;grid-template-columns:repeat(5,1fr);margin:16px 0 4px;font-size:13px;text-align:center}",
    ".dg-dash .axis5:before{content:'';position:absolute;left:10%;right:10%;top:-7px;height:3px;background:var(--line,#cfe5f3)}",
    ".dg-dash .axis5 span{position:relative;line-height:1.3}",
    ".dg-dash .axis5 span:before{content:'';position:absolute;left:50%;top:-12px;width:2px;height:12px;background:var(--line,#cfe5f3)}",
    ".dg-dash .axis5 span.on{font-weight:800;color:var(--un-dk,#0b6fa4)}",
    ".dg-dash .axis5 span.on:after{content:'';position:absolute;left:50%;top:-15px;width:14px;height:14px;margin-left:-6px;border-radius:50%;background:var(--un-dk,#0b6fa4)}",
    ".dg-dash .muted2{color:var(--muted,#5a7287);font-size:13.5px}",
    "@media(max-width:760px){.dg-dash .grid4{grid-template-columns:1fr}}",
    /* 図8-8 会議の流れ */
    ".dg-meet ol.steps{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;counter-reset:s}",
    ".dg-meet ol.steps>li{position:relative;border:2px solid var(--un,#009edb);border-radius:10px;padding:8px;font-size:14px;line-height:1.5;background:var(--bg,#fff)}",
    ".dg-meet ol.steps>li>b{display:block;font-size:15px;color:var(--un-dk,#0b6fa4)}",
    ".dg-meet ol.steps>li>b:before{counter-increment:s;content:counter(s) '. '}",
    ".dg-meet ol.steps>li details{margin-top:4px;font-size:13.5px}",
    ".dg-meet ol.steps>li details summary{cursor:pointer;color:var(--un-dk,#0b6fa4);font-weight:700}",
    ".dg-meet ol.steps>li details ul{margin:4px 0 0;padding-left:1.1em}",
    ".dg-meet ol.steps>li.loop{border-color:#e0a526}",
    ".dg-meet .loopbar{margin:6px 0 0;font-size:14px;font-weight:800;color:#7a5410;background:#fff3d6;border:1px dashed #e0a526;border-radius:8px;padding:4px 10px}",
    "@media(max-width:900px){.dg-meet ol.steps{grid-template-columns:1fr}.dg-meet ol.steps>li:not(:last-child):after{content:'▼';position:absolute;left:50%;bottom:-17px;color:var(--un,#009edb);font-size:13px}}",
    /* 図8-11 ゲージ */
    ".dg-gauge .g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;text-align:center}",
    ".dg-gauge .g{border-radius:12px;background:var(--bg2,#f1f8fd);padding:8px}",
    ".dg-gauge svg{display:block;width:100%;max-width:220px;margin:0 auto;height:auto}",
    ".dg-gauge .t{font-size:22px;font-weight:800;line-height:1.2}",
    ".dg-gauge .y{font-size:17px;font-weight:800}",
    ".dg-gauge .s{font-size:13.5px;color:var(--muted,#5a7287)}",
    "@media(max-width:600px){.dg-gauge .g3{grid-template-columns:1fr}.dg-gauge .g{display:grid;grid-template-columns:120px 1fr;align-items:center;text-align:left;gap:8px}.dg-gauge .g.first{grid-template-columns:1fr;text-align:center}.dg-gauge .g.first svg{max-width:240px}}",
    /* 図8-13 動画の構成 */
    ".dg-vr .chips{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:thin}",
    ".dg-vr .chips>*{flex:none;font:inherit;font-size:14px;border:2px solid var(--un,#009edb);border-radius:8px;background:var(--bg,#fff);color:var(--ink,#14324a);padding:4px 10px;min-height:40px;display:flex;align-items:center;text-decoration:none}",
    ".dg-vr .chips>button{cursor:pointer}",
    ".dg-vr .chips>.add{border-style:dashed;color:#13685d;border-color:#1d9a8a}",
    ".dg-vr .chips>.src{border-color:var(--line,#cfe5f3);color:var(--muted,#5a7287)}",
    ".dg-vr .chips>.sep{border:0;padding:0 1px;min-height:0;color:var(--un-dk,#0b6fa4)}",
    /* 古い図（d2〜d4）のスマホ版 */
    "figure.slot .dg-zoom{display:none}",
    "@media(max-width:600px){figure.slot.dg-wide .dg-zoom{display:inline-block;font:inherit;font-size:14px;font-weight:700;min-height:40px;margin:6px 0 0;border:1px solid var(--line,#cfe5f3);border-radius:999px;background:var(--bg2,#f1f8fd);color:var(--un-dk,#0b6fa4);padding:2px 12px}figure.slot.dg-wide.open .dg-scroll{overflow-x:auto}figure.slot.dg-wide.open .dg-scroll img{width:760px;max-width:none}}",
    /* 動きを減らす設定では動かさない */
    "@media (prefers-reduced-motion:reduce){.dg-anim .dg-bar{transform:none!important;transition:none!important}.dg-anim .dg-os path.draw{stroke-dashoffset:0!important;transition:none!important}.dg-anim .dg-os .area{opacity:1!important;transition:none!important}}",
    "@media print{.dg{break-inside:avoid}.dg details.dg-read{display:none}.dg-flow1 .col{display:block!important}.dg-flow1 .tabs1{display:none!important}}"
  ].join("\n");
  function injectCSS() {
    if (document.getElementById("dg-style")) return;
    var st = document.createElement("style");
    st.id = "dg-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- 共通 ---------- */
  var CATVAR = { "先進国": "var(--c-developed,#1f6fb2)", "新興排出国": "var(--c-emerging,#e08a1e)", "化石燃料生産国": "var(--c-fossil,#6b5b95)", "脆弱国": "var(--c-vulnerable,#1d9a8a)" };
  function catColor(k) { return CATVAR[k] || "#9aa9b5"; }
  var uid = 0;
  function fig(cls, no, title, sub, body, read, opt) {
    opt = opt || {};
    var id = opt.id || "dg" + (++uid);
    return '<figure class="dg ' + cls + (opt.anim ? " dg-anim" : "") + '" id="' + id + '" aria-labelledby="' + id + '-c">' +
      '<figcaption class="dg-cap" id="' + id + '-c">図' + esc(no) + "　" + title + (sub ? "<small>" + sub + "</small>" : "") + "</figcaption>" +
      body + (read ? '<details class="dg-read"><summary>図の内容を文で読む</summary>' + read + "</details>" : "") + "</figure>";
  }
  function byName(cs) { var o = {}; (cs || []).forEach(function (c) { o[c["国名"]] = c; }); return o; }
  function chip(name, cs, opt) {
    opt = opt || {};
    var c = byName(cs)[name];
    var col = c ? catColor(c["4分類"]) : "#9aa9b5";
    var label = esc(name) + (opt.extra ? "<small>" + esc(opt.extra) + "</small>" : "");
    return c ? '<a class="dg-chip" style="--c:' + col + '" href="country.html#' + esc(c.id) + '" title="' + esc(c["4分類"]) + '">' + label + "</a>"
      : '<span class="dg-chip" style="--c:' + col + '">' + label + "</span>";
  }
  function findTable(blocksArr, test) {
    var hit = null;
    (blocksArr || []).forEach(function (b) { if (!hit && b && b["表"] && test(b["表"]["列"] || [], b["表"])) hit = b["表"]; });
    return hit;
  }
  function num(s) { var m = String(plain(s) || "").replace(/,/g, "").match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; }

  /* ---------- 図8-1 サイトの使い方フローチャート（トップ） ---------- */
  function siteFlow(d, videos) {
    var len = videos && videos["全体の動画"] && videos["全体の動画"]["長さ"] ? "（" + videos["全体の動画"]["長さ"] + "）" : "";
    function node(href, t, s) { return '<a class="dg-node" href="' + href + '"><b>' + t + "</b><small>" + s + "</small></a>"; }
    var DN = '<span class="dg-down" aria-hidden="true"></span>';
    var c1 = '<div class="col c1 on" id="dgf-c1" role="tabpanel" aria-label="まだ：担当国を選ぶ"><h4>まだ → 担当国を選ぶ</h4><p class="when">担当国が決まっていないとき</p>' +
      node("videos.html#overview", "① 全体の動画" + esc(len), "議題とキーワードをつかむ") + DN +
      node("index.html#quick", "② 早見表と国の性格（4分類）のカード", "13か国を見比べる") + DN +
      node("conflicts.html", "③ 対立軸と派閥（図d2〜d4）", "味方と相手の組み方を見る") + DN +
      node("index.html#quick", "④ 担当国を決める", "早見表の「担当の難しさ」が目安") + "</div>";
    var c2 = '<div class="col c2" id="dgf-c2" role="tabpanel" aria-label="決まった：準備する"><h4>決まった → 準備する</h4><p class="when">担当国が決まったら</p>' +
      node("country.html", "⑤ 13か国のページ「交渉での立場」", "基本スタンス・主な主張・反論への備え") + DN +
      node("country.html", "⑥「基本情報」「深掘り」（ドイツ）", "数字と背景を押さえる") + DN +
      node("country.html", "⑦「準備シート」を書く", "2 現状 → 3 思惑 → 4 関与 → 5 戦略") + DN +
      node("basics.html", "⑧ 議題の基礎で科学の根拠を確かめる", "7%の関係・炭素予算・戻らない被害") + DN +
      node("videos.html", "⑨ 国の動画と「出典」", "使う数字を確かめる") + "</div>";
    var c3 = '<div class="col c3" id="dgf-c3" role="tabpanel" aria-label="会議中：すぐ確かめる"><h4>会議中 → すぐ確かめる</h4><p class="when">何を確かめたい？</p>' +
      node("index.html#quick", "国の立場", "早見表／国ページ「交渉での立場」") + '<span style="display:block;height:6px"></span>' +
      node("glossary.html", "言葉の意味", "キーワード（用語集）") + '<span style="display:block;height:6px"></span>' +
      node("data.html", "数字・順位", "データ比較／出典") + '<span style="display:block;height:6px"></span>' +
      '<div class="dg-node"><b>思い出せない</b><small>ページ上の検索（国名・キーワード）</small></div></div>';
    var body = '<span class="dg-node dg-start">トップを開く</span>' + DN +
      '<div class="dg-q">担当国は決まった？</div>' +
      '<div class="branch" aria-hidden="true"><span><span class="dg-no">いいえ</span> → 左の列</span><span><span class="dg-yes">はい</span> → 真ん中の列</span><span><b>会議の日</b> → 右の列</span></div>' +
      '<div class="tabs1" role="tablist" aria-label="今の段階">' +
      '<button type="button" role="tab" aria-selected="true" aria-controls="dgf-c1" data-c="c1">まだ</button>' +
      '<button type="button" role="tab" aria-selected="false" aria-controls="dgf-c2" data-c="c2">決まった</button>' +
      '<button type="button" role="tab" aria-selected="false" aria-controls="dgf-c3" data-c="c3">会議中</button></div>' +
      '<div class="cols">' + c1 + c2 + c3 + "</div>";
    var read = "<p>担当国がまだ決まっていないときは、①全体の動画" + esc(len) + "→②早見表と国の性格のカード→③対立軸と派閥→④担当国を決める、の順に見ます。</p>" +
      "<p>決まったら、⑤13か国のページの「交渉での立場」→⑥「基本情報」「深掘り」→⑦「準備シート」→⑧議題の基礎で科学の根拠→⑨国の動画と出典、の順に準備します。</p>" +
      "<p>会議中は、国の立場なら早見表か国ページ、言葉の意味ならキーワード、数字や順位ならデータ比較か出典、思い出せないときは上の検索を使います。</p>";
    return fig("dg-flow1", "8-1", "このサイトの使い方", "今の自分の段階から、次に開くページが1つに決まります。箱を押すとそのページへ。", body, read, { id: "dg-howto" });
  }

  /* ---------- 図8-2 議題の基礎のロードマップ ---------- */
  var BASICS_FIG = { guide: "最優先・アウトオブアジェンダ①〜⑤", b1: "年表は「COP28と科学」の図8-5", b2: "図8-4 気温カーブ", b3: "表：2℃から1.5℃へ", b4: "表：戻らない5つの仕組み", b5: "表：7%の関係" };
  function basicsRoadmap(site, opt) {
    opt = opt || {};
    var secs = site["議題の基礎"] || [];
    /* 12/23 D：ページの先頭にある「会議ガイド」（最優先）も最初の駅にする */
    var gd = site["会議ガイド"];
    if (gd) secs = [{ id: "guide", "見出し": gd["見出し"] || "会議ガイド" }].concat(secs);
    var stations = secs.map(function (s, i) {
      return '<li' + (s.id === "guide" ? ' class="guide"' : "") + '><a class="stn" href="#' + esc(s.id) + '" aria-label="' + esc(plain(s["見出し"])) + 'へ">' + esc(s.id === "guide" ? "G" : s.id) + '</a><span><span class="ttl">' + md(s["見出し"]) + "</span>" +
        (BASICS_FIG[s.id] ? '<span class="fig">' + esc(BASICS_FIG[s.id]) + "</span>" : "") + "</span></li>";
    }).join("");
    var cop = site["COP28"] || {}, lat = site["最新の科学"] || {};
    function notRef(x) { return !/^（参考/.test(String((x && x["文"]) || "")); }
    var nC = (cop["追加情報"] || []).filter(notRef).length, nS = (lat["追加情報"] || []).filter(notRef).length;
    var addHref = opt.addPage || "additional.html";
    var sub = '<div class="sub"><b>COP28の結果と2023年時点の科学 → 「COP28と科学」ページ</b>' +
      '<ol class="line" style="--n:2"><li class="extra"><a class="stn" href="' + addHref + '#cop28" aria-label="COP28で決まったことへ">C</a><span><span class="ttl">COP28で決まったこと</span><span class="fig">' + nC + "件・図8-5の★</span></span></li>" +
      '<li class="extra"><a class="stn" href="' + addHref + '#latest" aria-label="2023年12月までの科学の数字へ">S</a><span><span class="ttl">2023年12月までの科学の数字</span><span class="fig">' + nS + "件</span></span></li></ol></div>";
    var body = '<ol class="line" style="--n:' + secs.length + '">' + stations + "</ol>" + sub +
      '<p class="dg-note">急ぐ人は b2「オーバーシュートとは何か」から読んでもかまいません。丸を押すとその章へ飛びます。</p>';
    var read = "<p>このページは " + secs.map(function (s) { return s.id + "「" + plain(s["見出し"]) + "」"; }).join("、") + " の順に並んでいます。" +
      "COP28で決まったこと（" + nC + "件）と2023年12月までの科学の数字（" + nS + "件）は「COP28と科学」ページにあります。</p>";
    return fig("dg-road", "8-2", "議題の基礎のロードマップ", "章を駅に見立てた路線図です。", body, read, { id: "dg-roadmap" });
  }

  /* ---------- 図8-3 5段階レベルのピラミッド ---------- */
  var LEVELS = [
    { n: 5, name: "さらに専門", who: "条文・数値モデル・論文を読む人", how: "条文の文言、計算式（TCREなど）、モデルの前提と不確かさ、論文の引用", c: "#0b3d63", i: "38%", o: "30%" },
    { n: 4, name: "専門", who: "IPCC報告書・交渉の決定文書を読む人", how: "IPCC・UNFCCCの用語（C1/C2の分類、CMA、6条2項など）。決定文書の段落番号や採択の経緯", c: "#0b5f91", i: "30%", o: "22%" },
    { n: 3, name: "難しい", who: "ニュースを深く読める高校生、模擬国連の本番", how: "交渉グループ名、NDC、GSTなどを使う。出典名を本文で言う。国どうしの対立を書く", c: "#0a6fa3", i: "22%", o: "14%", now: true },
    { n: 2, name: "普通", who: "高校の教科書レベル（地理総合・公共）", how: "1文40字前後。専門用語は1文に1つまで、必ず言い換え。数字は年付きで2〜3個", c: "#9fd3ee", ink: "#0b2f4a", i: "14%", o: "6%" },
    { n: 1, name: "簡単", who: "小学校高学年〜中1、初めて聞く人", how: "1文30字以内。専門用語は使わず、身近な例え。数字は1つまで", c: "#cfe9f7", ink: "#0b2f4a", i: "6%", o: "0%" }
  ];
  function pyramid() {
    var tiers = LEVELS.map(function (l) {
      return '<button type="button" class="tier" style="background:' + l.c + (l.ink ? ";color:" + l.ink : "") + ";--i:" + l.i + ";--o:" + l.o + '" data-lv="' + l.n + '" aria-pressed="' + (l.now ? "true" : "false") + '">' + l.n + " " + esc(l.name) + (l.now ? '<span class="now">今の本文</span>' : "") + "</button>";
    }).join("");
    var cards = LEVELS.map(function (l) {
      return '<div class="card3' + (l.now ? " sel" : "") + '" data-lv="' + l.n + '" style="--c:' + (l.ink ? "#3fa6d8" : l.c) + '"><b>レベル' + l.n + "　" + esc(l.name) + (l.now ? '<span class="dg-tag">今の本文</span>' : "") + "</b>読み手：" + esc(l.who) + "<br>書き方：" + esc(l.how) + "</div>";
    }).join("");
    var body = '<div class="wrap3"><div><div class="tiers">' + tiers + '</div><p class="side">上ほど専門用語と数字が増え、読む人は少なくなる</p></div><div class="cards">' + cards + "</div></div>" +
      '<p class="dg-note">層を押すと、その層の説明が出ます（スマホ）。今の本文はレベル3です。ほかのレベルの文章は書き足している途中です。</p>';
    var read = "<ol>" + LEVELS.slice().reverse().map(function (l) { return "<li>レベル" + l.n + "「" + esc(l.name) + "」：読み手は" + esc(l.who) + "。" + esc(l.how) + "。" + (l.now ? "（今の本文）" : "") + "</li>"; }).join("") + "</ol>";
    return fig("dg-pyr", "8-3", "説明の5段階（レベルとは？）", "下から上へ難しくなります。", body, read, { id: "dg-levels" });
  }

  /* ---------- 図8-4 オーバーシュートの気温カーブ（概念図） ---------- */
  function overshoot() {
    // 横600×縦260の座標。1.5℃の線は y=150。曲線は上がって山になり、下がって戻る。
    var W = 600, H = 260, Y15 = 150;
    var curve = "M10,236 C110,214 170,182 236,150 C276,128 300,88 340,84 C384,80 410,118 450,150 C486,176 540,186 590,190";
    var area = "M236,150 C276,128 300,88 340,84 C384,80 410,118 450,150 Z";
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" aria-hidden="true" focusable="false">' +
      '<defs><marker id="dgArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#8a99a6"/></marker></defs>' +
      '<line x1="10" y1="250" x2="595" y2="250" stroke="#8a99a6" stroke-width="2" marker-end="url(#dgArr)"/>' +
      '<line x1="10" y1="250" x2="10" y2="12" stroke="#8a99a6" stroke-width="2" marker-end="url(#dgArr)"/>' +
      '<path class="area" d="' + area + '" fill="#f3c9c3" opacity=".95"/>' +
      '<line x1="10" y1="' + Y15 + '" x2="590" y2="' + Y15 + '" stroke="#d0574a" stroke-width="2" stroke-dasharray="7 6"/>' +
      '<line class="area" x1="340" y1="86" x2="340" y2="148" stroke="#a5281b" stroke-width="2"/>' +
      '<line class="area" x1="240" y1="162" x2="446" y2="162" stroke="#a5281b" stroke-width="2"/>' +
      '<path d="M10,240 C180,226 330,206 590,200" fill="none" stroke="#8a99a6" stroke-width="2.2" stroke-dasharray="5 5"/>' +
      '<path class="draw" pathLength="1" d="' + curve + '" fill="none" stroke="#0b6fa4" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="236" cy="150" r="6" fill="#fff" stroke="#0b6fa4" stroke-width="3"/><circle cx="340" cy="84" r="6" fill="#fff" stroke="#0b6fa4" stroke-width="3"/>' +
      '<circle cx="410" cy="120" r="6" fill="#fff" stroke="#0b6fa4" stroke-width="3"/><circle cx="450" cy="150" r="6" fill="#fff" stroke="#0b6fa4" stroke-width="3"/></svg>';
    function lab(x, y, t, cls) { return '<span class="lab ' + (cls || "") + '" style="left:' + (x / W * 100).toFixed(1) + "%;top:" + (y / H * 100).toFixed(1) + '%">' + t + "</span>"; }
    var labels = lab(200, 118, "①") + lab(340, 52, "②") + lab(432, 100, "③") + lab(504, 126, "④") +
      lab(356, 128, "高さ＝規模", "red hm") + lab(300, 186, "幅＝期間", "red hm") +
      '<span class="ax" style="left:2.5%;top:0">↑ <span class="hm">世界の平均</span>気温の上昇<span class="hm">（目盛りなし）</span></span>' +
      '<span class="ax" style="left:2.5%;top:' + ((Y15 - 3) / H * 100).toFixed(1) + '%;transform:translateY(-100%);color:#a5281b;font-weight:800">1.5℃</span>';
    /* 12/23 D：図の見た目（.dg-os …）が効くように、中身を .dg-os で包む（figure の class は dg-osfig のため、そのままだと CSS が当たらなかった） */
    var body = '<div class="dg-os"><div class="plot">' + svg + labels + '</div><p class="ax2">時間 →（目盛りなし）</p>' +
      '<div class="key"><span><i></i>気温（実線）</span><span><i class="r"></i>1.5℃を超えている規模と期間</span><span><i class="l"></i>1.5℃の線</span><span><i class="d"></i>海面・氷床など（気温が下がっても上がり続ける。イメージ）</span></div>' +
      '<ol class="steps"><li><b>超える</b>：世界の平均気温が1.5℃を超える。</li><li><b>ピーク</b>：一番高くなる所。赤い面の「高さ」が超過の規模です。</li>' +
      "<li><b>下げる</b>：排出を減らし、CO2除去でネット・マイナス排出にして気温を下げる。</li><li><b>戻る</b>：1.5℃以下に戻る。赤い面の「幅」が超過の期間です。</li></ol>" +
      '<p class="dg-note"><b>概念図です（数字の目盛りはありません）。</b>赤い面を小さくする（高さを低く、幅を短く）ほど被害は小さくなります。ただし点線のように、海面や氷床など気温が下がっても元に戻らないものがあります（b4「安全なオーバーシュート」は存在しない）。<br>' +
      "数字はサイトの文から：IPCCの非常に低い排出のシナリオでも1.5℃を最大0.1℃ほど超え、正味マイナス排出で2100年に約1.4℃まで下げる道筋です（IPCC統合報告書2023、b2）。" +
      "（参考・2025〜2026年：UNEP 排出ギャップ報告書2025は最善のシナリオでも超過は約0.3℃とし、2026年版はピークを今世紀半ばに1.7〜1.8℃でおさえ2100年までに1.5℃以下に戻す道筋を示した。）</p></div>";
    var read = "<p>気温の線は左から上がり、①で1.5℃の点線を超え、②でピークになり、③でCO2除去などにより下がり、④で1.5℃以下に戻ります。1.5℃を超えている部分（赤い面）の高さが超過の規模、幅が超過の期間で、これを小さくするほど被害は小さくなります。下の点線は、海面や氷床のように気温が下がっても戻らないもののイメージです。</p>";
    return fig("dg-osfig", "8-4", "オーバーシュートの気温カーブ（概念図）", "1.5℃を一度超え、ピークを越えてから戻す道筋", body, read, { anim: true, id: "dg-overshoot" });
  }

  /* ---------- 図8-5 COPの流れのタイムライン ---------- */
  function ymKey(s) {
    var m = String(s).match(/(\d{4})年(?:(\d{1,2})月)?/);
    return m ? (+m[1]) * 100 + (+(m[2] || 0)) : 0;
  }
  function copTimeline(site, opt) {
    opt = opt || {};
    var b1 = (site["議題の基礎"] || []).filter(function (s) { return s.id === "b1"; })[0] || {};
    var cont = b1["内容"] || [], items = [];
    // b1 の「COP28の結果」の表（本文）と「（参考）2024〜2026年」の表から並べる
    cont.forEach(function (b, i) {
      if (!(b && b["見出し"])) return;
      var isRef = /参考/.test(b["見出し"]), isCop = /COP28/.test(b["見出し"]);
      if (!isRef && !isCop) return;
      for (var j = i + 1; j < cont.length; j++) {
        if (cont[j] && cont[j]["見出し"]) break;
        if (cont[j] && cont[j]["表"]) {
          (cont[j]["表"]["行"] || []).forEach(function (r) {
            items.push({ k: ymKey(r[0]), when: plain(r[0]), what: r[1] || "", rel: r[2] || "", ref: isRef, now: !isRef && /12月13日/.test(r[0] || "") });
          });
          break;
        }
      }
    });
    /* 12/23 D：COP28の前の流れ（b3の表「2℃から1.5℃へ」の2009〜2022年）も並べ、会議の時点がどこかを見せる */
    var b3 = (site["議題の基礎"] || []).filter(function (s) { return s.id === "b3"; })[0] || {};
    var t3 = findTable(b3["内容"], function (cols) { return cols[0] === "年"; });
    if (t3) (t3["行"] || []).forEach(function (r) {
      var k = ymKey(r[0]);
      if (k >= 200900 && k < 202300 && !/参考/.test(r[0] + r[1])) items.push({ k: k, when: plain(r[0]), what: r[1] || "", rel: "", ref: false, now: false, past: true });
    });
    items = items.filter(function (x) { return x.k; });
    items.sort(function (a, b) { return a.k - b.k; });
    var band = '<div class="band" aria-hidden="true"><div class="bar"><span style="flex:12;background:#0b6fa4">会期 11/30〜12/12</span><span style="flex:2;background:#b23b2e">延長</span></div>' +
      '<div class="ticks"><span style="flex:12;display:flex;justify-content:space-between"><span>11月30日</span><span>12月12日</span></span><span style="flex:2;text-align:right">13日 閉会</span></div></div>';
    function li(x) {
      var y = String(x.k).slice(0, 4);
      return '<li class="' + (x.now ? "now" : "") + (x.ref ? " future" : "") + '"><span class="when">' + esc(x.when) + (x.now ? "　★ COP28（ドバイ）" : "") + (x.ref ? "　（参考・" + y + "年）" : "") + "</span>" +
        md(x.what) + (x.rel ? '<br><small class="muted">会議の論点との関係：' + md(x.rel) + "</small>" : "") +
        (x.now ? '<div class="dg-note"><b>会期：</b>11月30日に開幕、予定の最終日は12月12日。交渉が延びて、閉会は12月13日（予定の約23時間後）。※実際のCOP28の結果：GST決定は反対なく採択されました（Carbon Brief、2023年12月。会議では決まったこととして使わない）。</div>' + band : "") + "</li>";
    }
    var main = items.filter(function (x) { return !x.ref; }), refs = items.filter(function (x) { return x.ref; });
    var body = '<ol class="tl">' + main.map(li).join("") + "</ol>" +
      (refs.length ? '<details class="dg-refs"><summary>（参考）2024〜2026年に起きたこと（議論の土台にしない）</summary><ol class="tl">' + refs.map(li).join("") + "</ol></details>" : "") +
      '<p class="dg-note">出来事は議題の基礎 b3 の表「2℃から1.5℃へ」（2009〜2022年）と、b1 の表「資料が書かれた後のCOP28の結果」「（参考）2024〜2026年に起きたこと」から並べました（上が古い）。会議はCOP28（2023年12月13日閉幕）までの情報で行い、（参考）は議論の土台にしません。</p>';
    var read = "<ol>" + main.map(function (x) { return "<li>" + esc(x.when) + "：" + esc(plain(x.what)) + "</li>"; }).join("") + "</ol>";
    return fig("dg-tl", "8-5", "COPの流れのタイムライン", "会議の設定はCOP28の会期中（2023年11月30日〜12月12日予定）で、成果文書はまだ採択されていません。11月30日と12月13日の行は実際のCOP28の結果です（会議では決まったこととして使わない）。", body, read, { id: opt.id || "dg-timeline" });
  }

  /* ---------- 図8-6 国の性格（4分類）を判定するフローチャート ---------- */
  var QS = [
    { q: "交渉で「資金を出す側（先進国）」に入る？", cat: "先進国", note: "" },
    { q: "国の収入を石油・ガスに頼る？", cat: "化石燃料生産国", note: "インドネシア（石炭の輸出国）とブラジル（石油は増産）は、サイトの分類ではどちらも新興排出国としています。" },
    { q: "排出はごくわずかなのに、被害を最も受ける？", cat: "脆弱国", note: "パキスタンは2022年の年間排出の世界シェアが約1.0%（データ比較の表）です。サイトの分類では脆弱国としています。" },
    { q: null, cat: "新興排出国", note: "" }
  ];
  function catFlow(site, cs) {
    var cats = {}; (site["4分類"] || []).forEach(function (k) { cats[k["名前"]] = k; });
    function resBox(cat, note) {
      var members = (cs || []).filter(function (c) { return c["4分類"] === cat; });
      return '<div class="res" style="--c:' + catColor(cat) + '"><b>' + esc(cat) + "</b><ul>" + members.map(function (c) {
        var q = c["早見表"] || {};
        return '<li><a href="country.html#' + esc(c.id) + '">' + esc(c["国名"]) + "</a>：" + md(q["1.5℃・化石燃料フェーズアウトへの姿勢"] || "記載なし") + "</li>";
      }).join("") + "</ul>" + (note ? '<div class="chk">補足：' + esc(note) + "</div>" : "") + "</div>";
    }
    var rows = "";
    QS.forEach(function (x, i) {
      if (x.q) {
        rows += '<div class="rowq"><div class="dg-q">Q' + (i + 1) + "　" + esc(x.q) + '</div><span class="arrow"><span class="dg-yes">はい <span class="ar-r">→</span><span class="ar-d">↓</span></span></span>' + resBox(x.cat, x.note) + "</div>" +
          '<div class="no"><span class="dg-no">いいえ ↓</span></div>';
      } else {
        rows += '<div class="rowq"><div class="dg-q" style="background:#f1f8fd;border-color:#9cc9e3;color:#14324a">どれにも当てはまらない</div><span class="arrow"><span class="dg-yes"><span class="ar-r">→</span><span class="ar-d">↓</span></span></span>' + resBox(x.cat, "") + "</div>";
      }
    });
    var stepper = '<div class="stepper" aria-live="polite"></div>';
    var body = '<button type="button" class="modebtn" aria-pressed="false">質問に1つずつ答える</button><div class="rows">' + rows + "</div>" + stepper +
      '<div class="dg-hold"><b>この図の注意</b>：質問の順番で答えが変わる国があります（オーストラリアは化石燃料の大輸出国なので、Q1とQ2の順番で答えが変わる）。この図では、13か国のページのバッジ（国の性格）に合わせて置いています。</div>' +
      '<p class="dg-note">国の性格（4分類）は国そのものの性格で、変わりません。論点ごとに組む相手が変わる「交渉の派閥」とは別です（図8-7）。質問の言葉はトップの「国の性格」の説明と、対立軸と派閥 c1（交渉グループ）の文から取りました。右の文は早見表「1.5℃・化石燃料フェーズアウトへの姿勢」（その国の主張）です。</p>';
    var read = "<p>Q1 交渉で資金を出す側（先進国）に入るなら「先進国」（アメリカ・日本・ドイツ・オーストラリア）。いいえなら Q2 国の収入を石油・ガスに頼るなら「化石燃料生産国」（サウジアラビア・ナイジェリア）。いいえなら Q3 排出はごくわずかなのに被害を最も受けるなら「脆弱国」（ツバル・パキスタン・ケニア）。どれでもなければ「新興排出国」（中国・インド・ブラジル・インドネシア）。</p>";
    return fig("dg-cat", "8-6", "国の性格（4分類）を判定するフローチャート", "はい／いいえの質問3つで、4つの性格のどれかにたどり着きます。", body, read, { id: "dg-catflow" });
  }
  function initCatFlow(root) {
    root.querySelectorAll(".dg-cat").forEach(function (f) {
      var st = f.querySelector(".stepper"), mb = f.querySelector(".modebtn"), res = f.querySelectorAll(".rowq .res");
      function show(i) {
        if (i >= QS.length - 1 || !QS[i].q) {
          st.innerHTML = res[QS.length - 1].outerHTML + '<button type="button" class="restart" data-i="0">最初から</button>';
          return;
        }
        st.innerHTML = '<div class="card"><p>Q' + (i + 1) + "　" + esc(QS[i].q) + '</p><div class="btns"><button type="button" data-ans="y" data-i="' + i + '">はい</button><button type="button" data-ans="n" data-i="' + i + '">いいえ</button></div></div>';
      }
      st.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        var i = +b.getAttribute("data-i");
        if (b.classList.contains("restart")) { show(0); return; }
        if (b.getAttribute("data-ans") === "y") st.innerHTML = res[i].outerHTML + '<button type="button" class="restart" data-i="0">最初から</button>';
        else show(i + 1);
      });
      mb.addEventListener("click", function () {
        var on = !f.classList.contains("stepmode");
        f.classList.toggle("stepmode", on);
        mb.setAttribute("aria-pressed", String(on));
        mb.textContent = on ? "図をまとめて見る" : "質問に1つずつ答える";
        if (on) show(0);
      });
    });
  }

  /* ---------- 図8-7 国の性格（4分類）× 交渉の派閥のマトリクス ---------- */
  // 派閥と国の置き方は、対立軸と派閥 c2 の図d3 のとおり（images/diagrams/d3.svg）。
  var FACTIONS = [
    { name: "野心派連合", sub: "1.5℃堅持・化石燃料から移行", members: ["ドイツ", "ツバル", "ケニア"] },
    { name: "慎重な先進国", sub: "拠出国の拡大・各国に合った道筋", members: ["日本", "オーストラリア", "アメリカ"] },
    { name: "揺れる国・仲介役", sub: "野心派と途上国をつなぐ", members: ["ブラジル", "インドネシア"] },
    { name: "途上国の公平派", sub: "先進国の歴史的責任（CBDR）", members: ["中国", "インド", "パキスタン"] },
    { name: "化石燃料守り派", sub: "燃料ではなく排出を減らせ", members: ["サウジアラビア", "ナイジェリア"] }
  ];
  /* 12/23 D：図d3（画像）はアメリカを「離脱・交渉に不在」としているが、これは2025年以降の情勢。
     会議の時点（2023年12月13日）では米国はパリ協定に復帰しており（2021年2月）、アンブレラ・グループで交渉していた（c1の表、国ページ）。
     資金では「基金の拠出国を広げる」が一番強いカード（早見表）なので「慎重な先進国」に置く。化石燃料では段階的廃止を支持した（国ページ）。 */
  function factionOf(name) { var f = null; FACTIONS.forEach(function (x) { if (x.members.indexOf(name) >= 0) f = x; }); return f; }
  function matrix(site, cs, opt) {
    opt = opt || {};
    var cats = (site["4分類"] || []).map(function (k) { return k["名前"]; });
    var head = '<th scope="col" class="corner">行＝国の性格（4分類）<br>列＝交渉の派閥（図d3）</th>' + FACTIONS.map(function (f) { return '<th scope="col">' + esc(f.name) + "<small>" + esc(f.sub) + "</small></th>"; }).join("");
    var body = cats.map(function (k) {
      return '<tr><th scope="row" style="--c:' + catColor(k) + '">' + esc(k) + "</th>" + FACTIONS.map(function (f) {
        var inCell = (cs || []).filter(function (c) { return c["4分類"] === k && f.members.indexOf(c["国名"]) >= 0; });
        return "<td>" + inCell.map(function (c) { return chip(c["国名"], cs); }).join("") + "</td>";
      }).join("") + "</tr>";
    }).join("");
    var cards = cats.map(function (k) {
      var list = (cs || []).filter(function (c) { return c["4分類"] === k; });
      return '<div class="mcard" style="--c:' + catColor(k) + '"><h4>' + esc(k) + '</h4><ul>' + list.map(function (c) {
        var f = factionOf(c["国名"]);
        return "<li>" + chip(c["国名"], cs) + '<span class="to">→</span><b>' + esc(f ? f.name : "（図d3になし）") + "</b></li>";
      }).join("") + "</ul></div>";
    }).join("");
    var html = '<div class="mtable tw"><table class="nostack"><thead><tr>' + head + "</tr></thead><tbody>" + body + "</tbody></table></div>" +
      '<div class="mcards">' + cards + "</div>" +
      '<p class="dg-note"><b>読み方</b>：同じ行（同じ国の性格）の国が、別々の派閥に分かれています。<b>国の性格</b>（バッジの色）は変わりませんが、<b>交渉の派閥</b>は論点（主戦場）ごとに組み方が変わります（c4「主戦場によって変わる3つの派閥パターン」）。</p>' +
      (opt.compact ? "" : '<p class="dg-note">派閥を越える「被害国の連携」：ツバル・パキスタン・ケニア・ナイジェリア・インドネシアは、ロス＆ダメージと適応では派閥を越えて組めます（図d3の注記）。トップの結論の4つ（慎重な先進国／野心派の先進国／化石燃料を守る途上国／脆弱国）は、この表の派閥の呼び方の一部です。</p>') +
      '<p class="dg-note"><b>アメリカの位置</b>：会議の時点（2023年12月）では、米国はパリ協定に復帰していて（2021年2月）、日本・オーストラリアと同じアンブレラ・グループで交渉していました（c1の表）。資金では「基金の拠出国を広げる」を求めるので「慎重な先進国」に置きました。化石燃料では「排出削減対策のない化石燃料の段階的廃止」を支持し、野心派に近い動きもしました（アメリカのページ）。（参考・2025〜2026年：トランプ政権がパリ協定から再び離脱し、2026年1月27日に発効。）</p>' +
      '<p class="dg-note">ブラジルは図d3では「揺れる国・仲介役」に置いていますが、c3の化石燃料の軸では「移行を名指しで進める」側にも名前があります。</p>';
    var read = "<ul>" + cats.map(function (k) {
      return "<li>" + esc(k) + "：" + (cs || []).filter(function (c) { return c["4分類"] === k; }).map(function (c) { var f = factionOf(c["国名"]); return esc(c["国名"]) + "は" + esc(f ? f.name : "図d3になし"); }).join("、") + "</li>";
    }).join("") + "</ul>";
    return fig("dg-mx", "8-7", "国の性格（4分類）と交渉の派閥の対応", "分け方の名前が2つある理由を1枚で整理します。", html, read, { id: opt.id || "dg-matrix" });
  }

  /* ---------- 図8-9 データ比較の横棒グラフ ---------- */
  function rankData(rankings, cs) {
    var r1 = (rankings["セクション"] || []).filter(function (s) { return s.id === "r1"; })[0] || (rankings["セクション"] || [])[0] || {};
    var cont = r1["内容"] || [];
    var names = byName(cs);
    function rowsOf(t, iName, iVal, iShare) {
      return (t["行"] || []).map(function (r) {
        var nm = plain(r[iName]).trim();
        return { name: nm, v: num(r[iVal]), raw: plain(r[iVal]), share: iShare != null ? plain(r[iShare]) : "", c: names[nm] };
      }).filter(function (x) { return x.name && !/^世界/.test(x.name); });
    }
    var out = [];
    var tC = findTable(cont, function (cols) { return cols.some(function (c) { return /累積CO2/.test(c); }); });
    if (tC) { var iV = tC["列"].findIndex(function (c) { return /累積CO2/.test(c); }); out.push({ key: "cum", tab: "歴史的な累積", unit: "億トン", title: tC["列"][iV], rows: rowsOf(tC, tC["列"].indexOf("国"), iV, iV + 1), note: "1850年以降の累積CO2（上位10か国の表）。表にない国は上位10か国に入らない国です。" }); }
    var tA = findTable(cont, function (cols) { return cols.some(function (c) { return /排出量（百万トン/.test(c); }); });
    if (tA) { var iA = tA["列"].findIndex(function (c) { return /排出量（百万トン/.test(c); }); out.push({ key: "year", tab: "2022年の年間", unit: "百万トン", title: tA["列"][iA], rows: rowsOf(tA, tA["列"].indexOf("国"), iA, iA + 1), note: "2022年の温室効果ガス全体（CO2換算、EDGAR 2023年報告）。ツバルは表の書き方のまま。" }); }
    var tP = findTable(cont, function (cols) { return /一人あたり/.test(cols[2] || "") && cols.length <= 4; });
    if (tP) {
      var avg = null, hm = String(tP["列"][3] || "").match(/(\d+(\.\d+)?)トン/); if (hm) avg = parseFloat(hm[1]);
      out.push({ key: "pc", tab: "一人あたり", unit: "トン", title: tP["列"][2], rows: rowsOf(tP, 1, 2, 3), ref: avg, refLabel: avg != null ? "世界平均 " + avg + "トン" : "", note: "2022年、13か国。" + (avg != null ? "赤い点線は世界平均（" + avg + "トン）。" : "") });
    }
    return out;
  }
  function barsHTML(set) {
    var max = 0; set.rows.forEach(function (x) { if (x.v != null && x.v > max) max = x.v; });
    if (set.ref && set.ref > max) max = set.ref;
    max = max * 1.12 || 1;
    var rows = set.rows.map(function (x) {
      var cat = x.c ? x.c["4分類"] : "";
      var w = x.v != null ? (x.v / max * 100) : 0;
      var label = x.c ? '<a href="country.html#' + esc(x.c.id) + '">' + esc(x.name) + "</a>" : esc(x.name);
      var val = x.v != null ? esc(x.raw) + esc(set.unit === "トン" ? "t" : "") : esc(x.raw);
      return '<div class="brow' + (x.c ? "" : " other") + '"><div class="nm">' + label + "<small>" + esc(cat || "13か国の外") + "</small></div>" +
        '<div class="track"><i class="dg-bar" style="--c:' + (x.c ? catColor(cat) : "#b9c4cc") + ";width:" + w.toFixed(2) + '%"></i><span class="val">' + val + (set.key !== "pc" && x.share ? '<small class="muted">（' + esc(x.share) + "）</small>" : "") + "</span></div></div>";
    }).join("");
    var ref = set.ref ? '<div class="reflay" style="left:calc(10.5em + 8px)"><div class="ref" style="left:' + (set.ref / max * 100).toFixed(2) + '%"><span>' + esc(set.refLabel) + "</span></div></div>" : "";
    return '<div class="plot">' + ref + rows + "</div>";
  }
  function rankBars(rankings, cs, site) {
    var sets = rankData(rankings, cs);
    if (!sets.length) return "";
    var cats = (site && site["4分類"] || []).map(function (k) { return k["名前"]; });
    var tabs = '<div class="btabs" role="tablist" aria-label="物差しを選ぶ">' + sets.map(function (s, i) {
      return '<button type="button" role="tab" aria-selected="' + (i === sets.length - 1) + '" data-k="' + s.key + '">' + esc(s.tab) + "</button>";
    }).join("") + "</div>";
    var legend = '<div class="dg-legend">' + cats.map(function (k) { return '<span style="--c:' + catColor(k) + '">' + esc(k) + "</span>"; }).join("") + '<span style="--c:#b9c4cc">13か国の外（参考）</span></div>';
    var last = sets[sets.length - 1];
    var body = tabs + legend + '<div class="chart" aria-live="polite">' + barsHTML(last) + '</div><p class="dg-note bnote">' + esc(last.note) + "</p>" +
      '<p class="dg-note">数字はこのページ r1 の3つの表の値のままです（表は下に「表で見る」として残しています）。国名を押すとその国のページへ。</p>';
    var read = sets.map(function (s) {
      return "<p><b>" + esc(s.tab) + "</b>（" + esc(plain(s.title)) + "）：" + s.rows.map(function (x) { return esc(x.name) + " " + esc(x.raw); }).join("、") + "</p>";
    }).join("");
    var h = fig("dg-bars", "8-9", "物差しを変えると順位が入れ替わる", "歴史的な累積／2022年の年間／一人あたり をボタンで切り替え", body, read, { anim: true, id: "dg-rankbars" });
    return { html: h, sets: sets };
  }
  function initBars(root, sets) {
    root.querySelectorAll(".dg-bars").forEach(function (f) {
      f.querySelector(".btabs").addEventListener("click", function (e) {
        var b = e.target.closest("button[data-k]"); if (!b) return;
        var s = sets.filter(function (x) { return x.key === b.getAttribute("data-k"); })[0]; if (!s) return;
        f.querySelectorAll(".btabs button").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
        f.querySelector(".chart").innerHTML = barsHTML(s);
        f.querySelector(".bnote").textContent = s.note;
        replay(f);
      });
    });
  }

  /* ---------- 図8-10 国ページのミニダッシュボード ---------- */
  var AXIS5 = ["反対", "慎重", "中間", "賛成寄り", "賛成"];
  function groupsOf(site, c, cs) {
    var c1 = (site["対立軸と派閥"] || []).filter(function (s) { return s.id === "c1"; })[0];
    var t = c1 ? findTable(c1["内容"], function (cols) { return cols.length >= 2; }) : null;
    if (!t) return [];
    var out = [];
    (t["行"] || []).forEach(function (r) {
      var cell = plain(r[1] || ""), names = [];
      var all9 = /先進国4か国以外の9か国すべて/.test(cell);
      if (all9) { if (c["4分類"] !== "先進国") names = cs.filter(function (x) { return x["4分類"] !== "先進国"; }).map(function (x) { return x["国名"]; }); }
      else {
        var main = cell.replace(/（[^）]*）/g, "");
        cs.forEach(function (x) { if (main.indexOf(x["国名"]) >= 0) names.push(x["国名"]); });
      }
      if (names.indexOf(c["国名"]) >= 0) out.push({ g: plain(r[0]), others: names.filter(function (n) { return n !== c["国名"]; }) });
    });
    return out;
  }
  function dashboard(c, rankings, site, cs) {
    var sets = rankData(rankings, cs), get = function (k) { return sets.filter(function (s) { return s.key === k; })[0]; };
    var pc = get("pc"), cum = get("cum"), yr = get("year");
    function rowOf(set) { return set ? set.rows.filter(function (x) { return x.name === c["国名"]; })[0] : null; }
    var col = catColor(c["4分類"]);
    // ① 一人あたり
    var p = rowOf(pc), p1 = "";
    if (pc) {
      var mx = Math.max(p && p.v || 0, pc.ref || 0) * 1.15 || 1;
      p1 = '<div class="mrow"><span>' + esc(c["国名"]) + '</span><span class="t">' + (p && p.v != null ? '<i class="dg-bar" style="--c:' + col + ";width:calc((100% - 3.8em) * " + Math.min(1, p.v / mx).toFixed(3) + ')"></i><b>' + esc(p.raw) + "t</b>" : "<b>" + esc(p ? p.raw : "表になし") + "</b>") + "</span></div>" +
        (pc.ref ? '<div class="mrow"><span>世界平均</span><span class="t"><i class="dg-bar" style="--c:#9aa9b5;width:calc((100% - 3.8em) * ' + Math.min(1, pc.ref / mx).toFixed(3) + ')"></i><b>' + pc.ref + "t</b></span></div>" : "") +
        (p && p.share ? '<p class="muted2">世界平均との比較：' + esc(p.share) + "（データ比較の一人あたりの表、2022年）</p>" : "");
    }
    // ② 累積と年間の割合
    var a = rowOf(cum), y = rowOf(yr), smax = 30;
    function shareRow(label, x, missing) {
      var v = x ? num(x.share) : null;
      return '<div class="mrow"><span>' + label + '</span><span class="t">' + (v != null ? '<i class="dg-bar" style="--c:' + col + ";width:calc((100% - 3.8em) * " + Math.min(1, Math.max(0.01, v / smax)).toFixed(3) + ')"></i><b>' + esc(x.share) + "</b>" : '<b class="muted2">' + esc(x ? x.share || x.raw : missing) + "</b>") + "</span></div>";
    }
    var p2 = shareRow("1850年以降の累積", a, "上位10か国に入らない（表にない）") + shareRow("2022年の年間", y, "表にない") +
      '<p class="muted2">世界全体に占める割合（データ比較の累積の表と年間の表。棒の目盛りは0〜30%）</p>';
    // ③ 姿勢のものさし
    var q = c["早見表"] || {}, lv = c["姿勢の段階"];
    var lvNum = lv && typeof lv === "object" ? lv["1.5℃・化石燃料"] || lv["値"] : (typeof lv === "number" ? lv : null);
    var fixed = lv && typeof lv === "object" && lv["確定"] === true;
    var p3 = '<div class="axis5" aria-hidden="true">' + AXIS5.map(function (t, i) { return "<span" + (lvNum === i + 1 ? ' class="on"' : "") + ">" + t + "</span>"; }).join("") + "</div>" +
      "<p>早見表：「" + md(q["1.5℃・化石燃料フェーズアウトへの姿勢"] || "記載なし") + "」</p>" +
      (lvNum && fixed ? "" : '<p class="dg-tag wait">' + (lvNum ? "点の位置はサイトの案です。" : "点の位置（段階1〜5）はまだ付けていません。") + "</p>");
    // ④ 同じ交渉グループ
    var gs = groupsOf(site, c, cs);
    var p4 = gs.length ? "<ul style=\"margin:0;padding-left:1.1em\">" + gs.map(function (g) {
      return "<li><b>" + esc(g.g) + "</b>：" + (g.others.length ? g.others.map(function (n) { return chip(n, cs); }).join("") : '<span class="muted2">13か国の中ではこの国だけ</span>') + "</li>";
    }).join("") + "</ul>" : '<p class="muted2">対立軸と派閥 c1 の表に、この国の交渉グループの記載がありません。</p>';
    p4 += '<p class="muted2">対立軸と派閥 c1 の表から。「組みやすい／対立しやすい」相手の候補は、表の文に書かれた国だけを出しています。</p>';
    var body = '<div class="grid4"><div class="pane"><h4>① 一人あたりの排出</h4>' + p1 + '</div><div class="pane"><h4>② 累積と年間の割合</h4>' + p2 +
      '</div><div class="pane"><h4>③ 姿勢のものさし</h4>' + p3 + '</div><div class="pane"><h4>④ 同じ交渉グループの国</h4>' + p4 + "</div></div>";
    var read = "<p>" + esc(c["国名"]) + "の一人あたり排出は" + esc(p ? p.raw : "表になし") + (p && p.v != null ? "トン" : "") + (pc && pc.ref ? "（世界平均" + pc.ref + "トン）" : "") +
      "。1850年以降の累積の世界シェアは" + esc(a ? a.share : "上位10か国の表になし") + "、2022年の年間のシェアは" + esc(y ? y.share : "表になし") + "。" +
      "早見表の姿勢は「" + esc(plain(q["1.5℃・化石燃料フェーズアウトへの姿勢"] || "記載なし")) + "」。" +
      (gs.length ? "同じ交渉グループ：" + gs.map(function (g) { return g.g + "（" + (g.others.join("・") || "13か国ではこの国だけ") + "）"; }).join("、") + "。" : "") + "</p>";
    return fig("dg-dash", "8-10", esc(c["国名"]) + "のミニダッシュボード", "排出の大きさ・責任の重さ・姿勢・同じグループの国を一目で", body, read, { anim: true, id: "dg-dash" });
  }

  /* ---------- 図8-8 会議での交渉の進み方 ---------- */
  function meetingFlow(opt) {
    opt = opt || {};
    var S = [
      { t: "開会・議題の確認", d: "議題とアウトオブアジェンダを確かめる", use: [["basics.html#guide", "議題の基礎の先頭：会議ガイドの論点とアウトオブアジェンダ①〜⑤"]] },
      { t: "公式討議（一般演説・スピーカーズリスト）", d: "自国の立場を短く言う", use: [["country.html", "準備シート「5③ スピーチの下書き（古い版）」"], ["country.html", "国ページ「交渉での立場」の発言例"]] },
      { t: "非公式討議（着席・離席の討議）", d: "味方を集め、相手と話す", use: [["country.html", "準備シート「5① 各国のグループ分け」「3④ 協力関係」"], ["conflicts.html#c4", "対立軸と派閥 c4（主戦場別の派閥パターン）"]] },
      { t: "作業文書→成果文書案を出す", d: "提出国・賛同国を集める", use: [["country.html", "準備シート「3③ 成果文書案に盛り込みたい条件」"], ["basics.html#b4", "議題の基礎 b4「成果文書に入れる文言の例」"]] },
      { t: "修正案を出し合う", d: "文言を少しずつ直す", loop: true, use: [["country.html", "国ページ「交渉での立場」（反論への備え）と「科学の武器」"]] },
      { t: "コンセンサスで採択", d: "投票ではなく、正式な反対がないことで成果文書を採択する（会議ガイド）", use: [["conflicts.html#c5", "対立軸と派閥 c5「落としどころの典型パターン」"]] }
    ];
    var lis = S.map(function (s) {
      return "<li" + (s.loop ? ' class="loop"' : "") + "><b>" + esc(s.t) + "</b>" + esc(s.d) +
        "<details><summary>サイトで使う所</summary><ul>" + s.use.map(function (u) { return '<li><a href="' + u[0] + '">' + esc(u[1]) + "</a></li>"; }).join("") + "</ul></details></li>";
    }).join("");
    var body = '<ol class="steps">' + lis + "</ol>" +
      '<p class="loopbar">↺ まとまらなければ、3（非公式討議）に戻って協議する（成果文書案と修正案の間を行き来する）</p>' +
      '<div class="dg-hold"><b>模擬国連の一般的な流れです（サイトのデータではありません）。</b>呼び方・順番は、大会のルールに合わせて読みかえてください。会議ガイドでも成果文書はコンセンサスで採択します。実際のCOP28では、GST決定が最終案の数時間後に反対なく採択されました（「COP28と科学」）。</div>';
    var read = "<ol>" + S.map(function (s) { return "<li>" + esc(s.t) + "：" + esc(s.d) + "。サイトで使う所は" + s.use.map(function (u) { return esc(u[1]); }).join("、") + "。</li>"; }).join("") + "</ol><p>まとまらなければ非公式討議に戻ります。</p>";
    return fig("dg-meet", "8-8", "会議での交渉の進み方", "どの段階で、サイトのどこを開けばよいか（各段階の「サイトで使う所」を開く）", body, read, { id: opt.id || "dg-meeting" });
  }

  /* ---------- 図8-11 炭素予算のゲージ ---------- */
  /* 12/23 D：会議の時点（2023年12月）に出ていた Global Carbon Budget 2023 の値に固定する。
     （Friedlingstein ほか, Earth System Science Data 15, 5301, 2023年12月：2024年初めから、確率50%。
      1.5℃ 275 GtCO2＝2023年の排出の約7年分、1.7℃ 625 GtCO2＝約15年分、2℃ 1150 GtCO2＝約28年分）
     site.json「最新の科学」には2026年版（参考）しかないため、データからは取らない。 */
  var GCB2023 = {
    list: [{ t: "1.5℃", gt: 275, yrs: "約7年分" }, { t: "1.7℃", gt: 625, yrs: "約15年分" }, { t: "2℃", gt: 1150, yrs: "約28年分" }],
    src: { "出典名": "Global Carbon Budget 2023（Friedlingstein ほか、Earth System Science Data）", "年": "2023年12月", "URL": "https://essd.copernicus.org/articles/15/5301/2023/" }
  };
  function budget() { return GCB2023; }
  function gaugeSVG(frac, color) {
    var r = 80, cx = 100, cy = 96;
    function pt(f) { var a = Math.PI * (1 - f); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
    var s = pt(0), e = pt(1), v = pt(Math.max(0.005, Math.min(1, frac)));
    var big = 0;
    return '<svg viewBox="0 0 200 110" aria-hidden="true" focusable="false"><path d="M' + s[0] + "," + s[1] + " A" + r + "," + r + " 0 " + big + " 1 " + e[0] + "," + e[1] + '" fill="none" stroke="#dcecf6" stroke-width="20"/>' +
      '<path d="M' + s[0] + "," + s[1] + " A" + r + "," + r + " 0 0 1 " + v[0].toFixed(1) + "," + v[1].toFixed(1) + '" fill="none" stroke="' + color + '" stroke-width="20"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + v[0].toFixed(1) + '" y2="' + v[1].toFixed(1) + '" stroke="#14324a" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#14324a"/></svg>';
  }
  function budgetGauge(site) {
    var b = budget(site);
    if (!b) return "";
    var maxGt = 0; b.list.forEach(function (x) { if (x.gt > maxGt) maxGt = x.gt; });
    var colors = ["#c0392b", "#b7791f", "#0b6fa4"];
    var gs = b.list.map(function (x, i) {
      return '<div class="g' + (i === 0 ? " first" : "") + '">' + gaugeSVG(x.gt / maxGt, colors[i] || "#0b6fa4") + '<div><div class="t" style="color:' + (colors[i] || "#0b6fa4") + '">' + esc(x.t) + '</div><div class="y">' + esc(x.yrs) + '</div><div class="s">残り ' + x.gt + " GtCO2（" + (x.gt * 10) + "億トン）</div></div></div>";
    }).join("");
    var u = M && M.safeURL ? M.safeURL(b.src["URL"]) : "";
    var src = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(b.src["出典名"]) + "</a>" : esc(b.src["出典名"] || "");
    var body = '<p class="dg-note" style="margin-top:0">2023年の排出のペースで、あと何年分？（2024年初めから・確率50%。メーターの長さは残りの量の比）</p><div class="g3">' + gs + "</div>" +
      '<p class="dg-note">出典：' + src + "（" + esc(b.src["年"] || "") + "）。2023年の排出は土地利用を含めて約409億トン（40.9 GtCO2、同じ報告書。下の出典つきのメモ）。</p>" +
      '<p class="dg-note"><b>別の系統の値</b>：リーズ大学などの「Indicators of Global Climate Change 2022」（2023年6月）は、1.5℃（確率50%）までの残りを「2023年初めから約2500億トン（250 GtCO2）」としています（下の出典つきのメモ、議題の基礎 b5 の表）。基準の年と計算の方法が違うので数字は少し違いますが、「今のペースで約7年」という結論は同じです。</p>' +
      '<p class="dg-note">（参考・2026年：Global Carbon Budget 2026は、2027年初めからの残りを1.5℃が150 GtCO2（4年弱分）、1.7℃が510 GtCO2、2℃が1035 GtCO2とした。議論の土台にはしない。）</p>';
    var read = "<ul>" + b.list.map(function (x) { return "<li>" + esc(x.t) + "まで：残り" + x.gt + " GtCO2（" + (x.gt * 10) + "億トン）、" + esc(x.yrs) + "</li>"; }).join("") + "</ul><p>Global Carbon Budget 2023による、2024年初めからの値（確率50%）です。別の系統（Indicators of Global Climate Change 2022）では、1.5℃までの残りは2023年初めから約2500億トンです。</p>";
    return fig("dg-gauge", "8-11", "残りの炭素予算（カーボンバジェット）", "1.5℃までの残りは、1.7℃・2℃と比べて大きく少ない（2023年12月時点）", body, read, { id: "dg-budget" });
  }

  /* ---------- 図8-13 動画の構成ロードマップ ---------- */
  function timeOf(s) { var m = String(s).match(/^\s*(\d{1,2}):(\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function videoRoadmap(v, uidv) {
    if (!v) return "";
    var flow = v["動画の流れ"] || [];
    if (!flow.length) return "";
    var chips = flow.map(function (s, i) {
      var name = typeof s === "string" ? s : (s["名前"] || ""), t = typeof s === "object" && s["秒"] != null ? +s["秒"] : timeOf(name);
      var label = esc(String(name).replace(/^\s*\d{1,2}:\d{2}\s*/, ""));
      var sep = i ? '<span class="sep" aria-hidden="true">›</span>' : "";
      return sep + (t != null && uidv ? '<button type="button" data-seek="' + t + '" data-vid="' + esc(uidv) + '">' + label + "</button>" : "<span>" + label + "</span>");
    }).join("");
    var lastName = flow.length ? String(typeof flow[flow.length - 1] === "string" ? flow[flow.length - 1] : flow[flow.length - 1]["名前"] || "") : "";
    if (!/出典/.test(lastName)) chips += '<span class="sep" aria-hidden="true">›</span><span class="src">出典</span>';
    return '<div class="dg dg-vr" style="padding:8px 10px;margin:8px 0"><div class="dg-cap" style="font-size:14.5px;margin:0 0 4px">この動画の構成<small>場面を押すと、その時刻から再生します</small></div><div class="chips">' + chips + "</div></div>";
  }

  /* ---------- 古い図（d2〜d4）：スマホでは横にスクロールして読めるようにする（D-18） ---------- */
  function fixWideSlots(root) {
    root.querySelectorAll("figure.slot img").forEach(function (img) {
      var f = img.closest("figure");
      if (f.classList.contains("dg-wide")) return;
      if (!/diagrams\/d[2-4]\.svg/.test(img.getAttribute("src") || "")) return;
      f.classList.add("dg-wide");
      var sc = document.createElement("div"); sc.className = "dg-scroll";
      img.parentNode.insertBefore(sc, img); sc.appendChild(img);
      var b = document.createElement("button"); b.type = "button"; b.className = "dg-zoom"; b.textContent = "図を大きくして横に動かす";
      b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function () {
        var on = !f.classList.contains("open");
        f.classList.toggle("open", on); b.setAttribute("aria-expanded", String(on));
        b.textContent = on ? "図を画面の幅に戻す" : "図を大きくして横に動かす";
      });
      sc.parentNode.insertBefore(b, sc.nextSibling);
    });
  }

  /* ---------- 動き（画面に入ったとき1回） ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function replay(f) {
    if (reduce || !f.classList.contains("dg-anim")) { f.classList.add("dg-in"); return; }
    f.classList.remove("dg-in");
    void f.offsetWidth;
    requestAnimationFrame(function () { f.classList.add("dg-in"); });
  }
  var io = null;
  function observe(root) {
    var list = root.querySelectorAll(".dg-anim:not(.dg-in)");
    if (reduce || !("IntersectionObserver" in window)) { list.forEach(function (f) { f.classList.add("dg-in"); }); return; }
    if (!io) io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("dg-in"); io.unobserve(e.target); } });
    }, { threshold: 0.25 });
    list.forEach(function (f) { io.observe(f); });
  }

  /* ---------- 押す操作 ---------- */
  function initFlow1(root) {
    root.querySelectorAll(".dg-flow1 .tabs1").forEach(function (t) {
      t.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-c]"); if (!b) return;
        var f = t.closest(".dg-flow1");
        t.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
        f.querySelectorAll(".col").forEach(function (c) { c.classList.toggle("on", c.classList.contains(b.getAttribute("data-c"))); });
      });
    });
  }
  function initPyr(root) {
    root.querySelectorAll(".dg-pyr").forEach(function (f) {
      f.querySelector(".tiers").addEventListener("click", function (e) {
        var b = e.target.closest(".tier"); if (!b) return;
        var lv = b.getAttribute("data-lv");
        f.querySelectorAll(".tier").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        f.querySelectorAll(".card3").forEach(function (c) { var on = c.getAttribute("data-lv") === lv; c.classList.toggle("sel", on); c.classList.toggle("dim", !on); });
      });
    });
  }
  function initSeek(root) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-seek]"); if (!b) return;
      var box = document.getElementById(b.getAttribute("data-vid")); if (!box) return;
      var v = box.querySelector("video"); if (!v) return;
      var cover = box.querySelector(".vcover"); if (cover) cover.remove();
      var t = +b.getAttribute("data-seek");
      function go() { try { v.currentTime = t; } catch (err) {} }
      /* 12/23 D：preload="none" の動画は、読み込み前に時刻を変えても効かないことがあるので、準備ができてから飛ぶ */
      if (v.readyState >= 1) go(); else v.addEventListener("loadedmetadata", go, { once: true });
      try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (err) {}
    });
  }
  function init(root, extra) {
    root = root || document;
    extra = extra || {};
    initFlow1(root); initPyr(root); initCatFlow(root);
    if (extra.sets) initBars(root, extra.sets);
    if (extra.seek) initSeek(root);
    fixWideSlots(root);
    observe(root);
  }

  injectCSS();
  window.MUNDIAG = {
    siteFlow: siteFlow, basicsRoadmap: basicsRoadmap, pyramid: pyramid, overshoot: overshoot, copTimeline: copTimeline,
    catFlow: catFlow, matrix: matrix, rankBars: rankBars, dashboard: dashboard, meetingFlow: meetingFlow,
    budgetGauge: budgetGauge, videoRoadmap: videoRoadmap, init: init, fixWideSlots: fixWideSlots
  };
})();
