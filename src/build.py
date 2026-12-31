# Builds the app from the pieces in src/
#   python3 src/build.py                    -> index.html for the web / iPhone version (GitHub Pages)
#   python3 src/build.py android 1.0.12     -> native/www/ for the Android app (Capacitor)
import os, sys, shutil
d = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(d, "..")
r = lambda n: open(os.path.join(d, n), encoding="utf-8").read()
ORDER = ["ui1.js", "plat.js", "db.js", "ui2.js", "gemini.js", "images.js", "ui3.js", "barcode.js", "foods.js", "foodsearch.js", "backup.js", "guess.js",
         "salud.js", "setup.js", "profile.js", "cloud.js"]
js = "\n".join(r(n) for n in ORDER) + "\n" + r("guard.js") + "\n})();\n"
html = r("shell.html").replace("/*CSS*/", r("style.css")).replace("/*JS*/", js)

if len(sys.argv) > 1 and sys.argv[1] == "android":
    version = sys.argv[2] if len(sys.argv) > 2 else "dev"
    www = os.path.join(root, "native", "www")
    os.makedirs(www, exist_ok=True)
    head = ('<script src="capacitor.js"></script>\n'
            '<script>window.MF_VERSION=%s;</script>\n') % repr(version).replace("'", '"')
    page = html.replace('<link rel="manifest" href="manifest.webmanifest">', "").replace("<style>", head + "<style>", 1)
    open(os.path.join(www, "index.html"), "w", encoding="utf-8").write(page)
    shutil.copy(os.path.join(root, "native", "node_modules", "@capacitor", "core", "dist", "capacitor.js"), www)
    for f in ["icon-192.png", "apple-touch-icon.png"]:
        shutil.copy(os.path.join(root, f), www)
    print("native/www/index.html", len(page), "version", version)
else:
    open(os.path.join(root, "index.html"), "w", encoding="utf-8").write(html)
    print("index.html", len(html))
