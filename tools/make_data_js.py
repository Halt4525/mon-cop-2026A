#!/usr/bin/env python3
# data/*.json から、ダブルクリックで開くとき用の data/*.js を作り直します。
# 使い方: mun_site フォルダで  python3 tools/make_data_js.py
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
NAMES = ["site", "countries", "videos", "rankings", "glossary", "sources", "prep", "terms20"]
ng = 0
for n in NAMES:
    src = os.path.join(DATA, n + ".json")
    try:
        with open(src, encoding="utf-8-sig") as f:
            obj = json.load(f)
    except Exception as e:
        print("NG  %s.json : %s" % (n, e)); ng += 1; continue
    body = json.dumps(obj, ensure_ascii=False, indent=2)
    js = ("// このファイルは data/%s.json から自動で作られます。直接書き換えず、JSONを直して make_data_js を実行してください。\n"
          "window.MUN_DATA = window.MUN_DATA || {};\nwindow.MUN_DATA[\"%s\"] = %s;\n" % (n, n, body))
    with open(os.path.join(DATA, n + ".js"), "w", encoding="utf-8", newline="\n") as f:
        f.write(js)
    print("OK  data/%s.js" % n)
sys.exit(1 if ng else 0)
