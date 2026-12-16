# Builds index.html from the pieces in src/
import os
d=os.path.dirname(os.path.abspath(__file__))
r=lambda n:open(os.path.join(d,n),encoding="utf-8").read()
js="\n".join(r(n) for n in ["ui1.js","db.js","ui2.js","gemini.js","images.js","ui3.js","backup.js","guess.js","salud.js","setup.js","profile.js","cloud.js"])+"\nboot();\n})();\n"
html=r("shell.html").replace("/*CSS*/",r("style.css")).replace("/*JS*/",js)
open(os.path.join(d,"..","index.html"),"w",encoding="utf-8").write(html)
print("index.html", len(html))
