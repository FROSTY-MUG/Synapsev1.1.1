const BASE_URL = process.env.SYNAPSE_URL || 'http://localhost:3000';

export async function getQuote(symbol: string) {
  const res = await fetch(`${BASE_URL}/api/market/quote?symbol=${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

getQuote('AAPL').then((data) => console.log(JSON.stringify(data, null, 2)));
