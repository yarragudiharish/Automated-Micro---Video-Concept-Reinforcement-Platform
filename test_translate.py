import urllib.request
import urllib.parse
import json

def test():
    chunk = "India got independence in 1947"
    url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q={urllib.parse.quote(chunk)}"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            data = json.loads(response.read().decode('utf-8'))
            print("SUCCESS:", data)
    except Exception as e:
        print("ERROR:", e)

test()
1068