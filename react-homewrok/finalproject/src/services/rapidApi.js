const API_KEY = process.env.REACT_APP_RAPIDAPI_KEY;
const API_HOST =
  process.env.REACT_APP_RAPIDAPI_HOST || "coinranking1.p.rapidapi.com";
const BASE_URL = `https://${API_HOST}`;

const FALLBACK_COINS = [
  {
    uuid: "Qwsogvtv82FCd",
    rank: 1,
    name: "Bitcoin",
    symbol: "BTC",
    price: "67420.50",
    change: "2.35",
    marketCap: "1328000000000",
    "24hVolume": "28450000000",
    iconUrl: "https://cdn.coinranking.com/bOabBYkcX/bitcoin_btc.svg",
  },
  {
    uuid: "razxDUgYGNAdQ",
    rank: 2,
    name: "Ethereum",
    symbol: "ETH",
    price: "3510.80",
    change: "1.82",
    marketCap: "421000000000",
    "24hVolume": "15200000000",
    iconUrl: "https://cdn.coinranking.com/rk4RKHOuW/eth.svg",
  },
  {
    uuid: "HIVsdueg22",
    rank: 3,
    name: "Tether USD",
    symbol: "USDT",
    price: "1.00",
    change: "0.01",
    marketCap: "112000000000",
    "24hVolume": "52000000000",
    iconUrl: "https://cdn.coinranking.com/mgHqwlCLj/usdt.svg",
  },
  {
    uuid: "WcwrkfNI4FUAe",
    rank: 4,
    name: "BNB",
    symbol: "BNB",
    price: "592.40",
    change: "-0.74",
    marketCap: "87400000000",
    "24hVolume": "1650000000",
    iconUrl: "https://cdn.coinranking.com/a91gcGd_u/bnb.svg",
  },
  {
    uuid: "zNZHO_Sjd",
    rank: 5,
    name: "Solana",
    symbol: "SOL",
    price: "148.90",
    change: "4.12",
    marketCap: "68900000000",
    "24hVolume": "3420000000",
    iconUrl: "https://cdn.coinranking.com/yvUG4Qex5/solana.svg",
  },
];

export async function fetchCoins() {
  if (!API_KEY || API_KEY === "YOUR_RAPIDAPI_KEY_HERE") {
    return {
      coins: FALLBACK_COINS,
      source: "Fallback Data (API Key missing)",
    };
  }

  try {
    const response = await fetch(`${BASE_URL}/coins?limit=24`, {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": API_KEY,
        "X-RapidAPI-Host": API_HOST,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    const coins = result?.data?.coins;

    if (!Array.isArray(coins) || coins.length === 0) {
      throw new Error("Empty coin list returned");
    }

    return {
      coins,
      source: `RapidAPI (${API_HOST})`,
    };
  } catch (error) {
    console.warn("RapidAPI request failed, using fallback data:", error);
    return {
      coins: FALLBACK_COINS,
      source: "Fallback Data (Offline / Rate Limited)",
    };
  }
}

export async function fetchCoinDetail(uuid) {
  const localMatch = FALLBACK_COINS.find((c) => c.uuid === uuid);

  if (!API_KEY || API_KEY === "YOUR_RAPIDAPI_KEY_HERE") {
    return localMatch || null;
  }

  try {
    const response = await fetch(`${BASE_URL}/coin/${uuid}`, {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": API_KEY,
        "X-RapidAPI-Host": API_HOST,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();
    return result?.data?.coin || localMatch || null;
  } catch {
    return localMatch || null;
  }
}