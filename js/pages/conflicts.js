/* 対立軸と派閥 */
MUN.boot("conflicts", function (d) {
  var M = MUN, secs = d.site["対立軸と派閥"] || [];
  document.getElementById("main").innerHTML = '<h1 class="ptitle">対立軸と派閥</h1><p class="page-asof">情報の時点：' + M.esc(d.site["情報の時点"]) + "</p>" +
    M.toc(secs) + secs.map(M.section).join("") +
    '<p class="note-claim">ここで紹介する立場や組み合わせは、各国の「主張」と交渉で想定される動きをまとめたものです。</p>';
});
