"""Wraps stempelkarte.html (the artifact source) into index.html, a complete page for hosting at your own address."""
import os
here = os.path.dirname(os.path.abspath(__file__))
body = open(os.path.join(here, "stempelkarte.html"), encoding="utf-8").read()
head = ('<!doctype html><html lang="de"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<meta name="theme-color" content="#0E6E73"><meta name="apple-mobile-web-app-capable" content="yes">'
        '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style></head><body>')
open(os.path.join(here, "index.html"), "w", encoding="utf-8").write(head + body + "</body></html>\n")
print("index.html written")
