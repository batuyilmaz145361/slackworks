import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchCoins } from "../services/rapidApi";

export default function DashboardPage({ onSelectCoin }) {
  const { user, logout } = useAuth();
  const [coins, setCoins] = useState([]);
  const [source, setSource] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const result = await fetchCoins();
      if (active) {
        setCoins(result.coins);
        setSource(result.source);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredCoins = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return coins;
    return coins.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.symbol.toLowerCase().includes(query)
    );
  }, [coins, search]);

  const formatPrice = (val) => {
    const num = Number(val);
    if (Number.isNaN(num)) return "$0.00";
    if (num >= 1) {
      return `$${num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      })}`;
    }
    return `$${num.toFixed(4)}`;
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Crypto Market Dashboard</h1>
            <p style={styles.meta}>
              Welcome, <strong>{user?.username}</strong> &bull; Source:{" "}
              <span>{source || "Loading..."}</span>
            </p>
          </div>
          <button type="button" onClick={logout} style={styles.logoutBtn}>
            Log Out
          </button>
        </header>

        <input
          type="text"
          placeholder="Search by coin name or symbol (e.g. BTC, ETH, SOL)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />

        {loading ? (
          <p style={styles.infoText}>Loading live market data...</p>
        ) : filteredCoins.length === 0 ? (
          <p style={styles.infoText}>
            No cryptocurrencies matched "{search}".
          </p>
        ) : (
          <div style={styles.grid}>
            {filteredCoins.map((coin) => {
              const changeNum = Number(coin.change || 0);
              const isPositive = changeNum >= 0;

              return (
                <div key={coin.uuid} style={styles.card}>
                  <div style={styles.cardTop}>
                    <span style={styles.coinName}>{coin.name}</span>
                    <span style={styles.rank}>#{coin.rank}</span>
                  </div>

                  <span style={styles.symbolBadge}>{coin.symbol}</span>

                  <div style={styles.price}>{formatPrice(coin.price)}</div>

                  <div
                    style={{
                      ...styles.change,
                      color: isPositive ? "#22c55e" : "#ef4444",
                    }}
                  >
                    24h Change: {isPositive ? `+${changeNum}%` : `${changeNum}%`}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCoin?.(coin)}
                    style={styles.detailLink}
                  >
                    View Details
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#0f172a",
    color: "#f8fafc",
    padding: "32px 20px",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  container: {
    maxWidth: "1120px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "20px",
  },
  title: {
    margin: "0 0 6px 0",
    fontSize: "28px",
    fontWeight: "700",
  },
  meta: {
    margin: 0,
    fontSize: "14px",
    color: "#94a3b8",
  },
  logoutBtn: {
    padding: "9px 16px",
    borderRadius: "8px",
    border: "1px solid #334155",
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    fontWeight: "600",
    cursor: "pointer",
  },
  searchInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1px solid #334155",
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    fontSize: "14px",
    marginBottom: "24px",
    outline: "none",
  },
  infoText: {
    color: "#94a3b8",
    fontSize: "15px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "16px",
  },
  card: {
    backgroundColor: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "12px",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  coinName: {
    fontSize: "17px",
    fontWeight: "700",
  },
  rank: {
    fontSize: "13px",
    color: "#94a3b8",
  },
  symbolBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#334155",
    color: "#e2e8f0",
    fontSize: "11px",
    fontWeight: "700",
    padding: "3px 8px",
    borderRadius: "6px",
  },
  price: {
    fontSize: "22px",
    fontWeight: "700",
    marginTop: "4px",
  },
  change: {
    fontSize: "13px",
    fontWeight: "600",
  },
  detailLink: {
    marginTop: "6px",
    padding: 0,
    background: "none",
    border: "none",
    color: "#38bdf8",
    fontSize: "13px",
    fontWeight: "600",
    textAlign: "left",
    cursor: "pointer",
  },
};