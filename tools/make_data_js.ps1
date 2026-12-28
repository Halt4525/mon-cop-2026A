# Rebuild data/*.js from data/*.json (for opening the site by double-click).
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$data = Join-Path $root "data"
$names = @("site", "countries", "videos", "rankings", "glossary", "sources", "prep", "terms20", "level45", "aus_index", "aus_ch1", "aus_ch2", "aus_ch3", "aus_ch4", "aus_ch5", "aus_ch6", "aus_p1", "aus_p2", "aus_p3", "aus_p4", "aus_pages", "aus_terms", "aus_speech", "search_yomi")
# partner_index and partner_<country>: all that exist
$names += @(Get-ChildItem -Path $data -Filter "partner_*.json" | Sort-Object Name | ForEach-Object { $_.BaseName })
$enc = New-Object System.Text.UTF8Encoding $false
$ng = 0
foreach ($n in $names) {
  $src = Join-Path $data ($n + ".json")
  try {
    $text = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)
    $text = $text.TrimStart([char]0xFEFF)
    $null = $text | ConvertFrom-Json
  } catch {
    Write-Host ("NG  " + $n + ".json : " + $_.Exception.Message) -ForegroundColor Red
    $ng++
    continue
  }
  $js = "// Generated from data/" + $n + ".json. Edit the JSON and run make_data_js again.`n" +
        "window.MUN_DATA = window.MUN_DATA || {};`n" +
        "window.MUN_DATA[""" + $n + """] = " + $text.Trim() + ";`n"
  [System.IO.File]::WriteAllText((Join-Path $data ($n + ".js")), $js, $enc)
  Write-Host ("OK  data/" + $n + ".js")
}
if ($ng -gt 0) {
  Write-Host ""
  Write-Host ("" + $ng + " file(s) could not be read. Fix the JSON (commas, quotes, brackets) and run again.") -ForegroundColor Red
} else {
  Write-Host ""
  Write-Host "Done. Open index.html again (or press F5)."
}
