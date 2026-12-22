#!/usr/bin/env python3
"""Free CC0 / CC BY audio from Openverse (mostly Freesound + Jamendo). No key needed.

search:  openverse.py search "sneaky pizzicato" [--music] [-n 10]
get:     openverse.py get <id> <out.mp3> <credits.md>   (downloads + appends a credit line)
"""
import json, sys, urllib.parse, urllib.request

API = "https://api.openverse.org/v1/audio/"
UA = {"User-Agent": "copy-3d-style/1.0"}


def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()


def search(q, music=False, n=10):
    p = {"q": q, "license": "cc0,by", "page_size": n}
    if music:
        p["category"] = "music"
    d = json.loads(fetch(API + "?" + urllib.parse.urlencode(p)))
    for r in d.get("results", []):
        print(f"{r['id']} | {r['license']} | {r.get('duration') or 0:>7} ms | {r['title'][:45]} | {r['creator']} | {r.get('provider')}")


def get(rid, out, credits):
    r = json.loads(fetch(API + rid + "/"))
    assert r["license"] in ("cc0", "by"), r["license"]
    open(out, "wb").write(fetch(r["url"]))
    line = f"- {out.split('/')[-1]}: \"{r['title']}\" by {r['creator']} ({r['license'].upper()} {r.get('license_version','')}) {r.get('foreign_landing_url','')}\n"
    open(credits, "a").write(line)
    print(line.strip())


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "search":
        n = int(a[a.index("-n") + 1]) if "-n" in a else 10
        search(a[1], "--music" in a, n)
    elif a[0] == "get":
        get(a[1], a[2], a[3])
