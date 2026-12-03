import os
import urllib.request
import json

BASE_URL = os.getenv("SYNAPSE_URL", "http://localhost:3000")

def get_quote(symbol: str) -> dict:
    with urllib.request.urlopen(f"{BASE_URL}/api/market/quote?symbol={symbol}") as res:
        return json.loads(res.read().decode("utf-8"))

if __name__ == "__main__":
    print(json.dumps(get_quote("AAPL"), indent=2))
