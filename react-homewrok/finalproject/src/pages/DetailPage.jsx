import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { fetchCoinDetail } from "../services/rapidApi";

export default function DetailPage({ coin, onBack }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initialCoin = coin || location.state?.coin || null;
  const coinId = id || initialCoin?.uuid || initialCoin?.id;

  const [detail, setDetail] = useState(initialCoin);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      if (!coinId) {
        if (active) setLoading(false);
        return;
      }
      setLoading(true);
      const data = await fetchCoinDetail(coinId);
      if (active && data) {
        setDetail((prev) => ({ ...(prev || {}), ...data }));
      }
      if (active) setLoading(false);
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [coinId]);

  const handleBack = () => {
    if (typeof onBack === "function") {
      onBack();
    } else {
      navigate("/");
    }
  };

  if (!detail && loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <button type="button" onClick={handleBack} style={styles.backBtn}>
            &larr; Back to Dashboard
          </button>
          <p style={styles.note}>Fetching latest coin details...</p>
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <button type="button" onClick={handleBack} style={styles.backBtn}>
            &larr; Back to Dashboard
          </button>
          <div style={styles.card}>
            <p style={styles.note}>Coin details could not be found.</p>
          </div>
        </div>
      </div>
    );
  }

  const changeNum = Number(detail.change || 0);
  const isPositive = changeNum >= 0;

  const formatCurrency = (val) => {
    const num = Number(val);
    if (!val || Number.isNaN(num)) return "N/A";
    return `$${num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    })}`;
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <button type="button" onClick={handleBack} style={styles.backBtn}>
          &larr; Back to Dashboard
        </button>

        <div style={styles.card}>
          <div style={styles.header}>
            <div>
              <h1 style={styles.title}>
                {detail.name} ({detail.symbol})
              </h1>
              <span style={styles.rankBadge}>Rank #{detail.rank}</span>
            </div>
            <div style={styles.priceBox}>
              <div style={styles.price}>{formatCurrency(detail.price)}</div>
              <div
                style={{
                  ...styles.change,
                  color: isPositive ? "#22c55e" : "#ef4444",
                }}
              >
                24h Change: {isPositive ? `+${changeNum}%` : `${changeNum}%`}
              </div>
            </div>
          </div>

          <div style={styles.statsGrid}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Market Cap</span>
              <span style={styles.statValue}>
                {formatCurrency(detail.marketCap)}
              </span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>24h Volume</span>
              <span style={styles.statValue}>
                {formatCurrency(detail["24hVolume"])}
              </span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>All-Time High</span>
              <span style={styles.statValue}>
                {formatCurrency(detail?.allTimeHigh?.price)}
              </span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Symbol</span>
              <span style={styles.statValue}>{detail.symbol}</span>
            </div>
          </div>

          {loading ? (
            <p style={styles.note}>Fetching latest coin details...</p>
          ) : (
            detail.description && (
              <p style={styles.description}>
                {detail.description.replace(/<[^>]+>/g, "")}
              </p>
            )
          )}
        </div>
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
    maxWidth: "820px",
    margin: "0 auto",
  },
  backBtn: {
    padding: "9px 14px",
    borderRadius: "8px",
    border: "1px solid #334155",
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    fontWeight: "600",
    cursor: "pointer",
    marginBottom: "20px",
  },
  card: {
    backgroundColor: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "14px",
    padding: "26px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "16px",
    paddingBottom: "20px",
    borderBottom: "1px solid #334155",
  },
  title: {
    margin: "0 0 8px 0",
    fontSize: "28px",
  },
  rankBadge: {
    backgroundColor: "#334155",
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: "600",
  },
  priceBox: {
    textAlign: "right",
  },
  price: {
    fontSize: "28px",
    fontWeight: "700",
  },
  change: {
    marginTop: "4px",
    fontSize: "14px",
    fontWeight: "600",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "14px",
    marginTop: "22px",
  },
  statBox: {
    backgroundColor: "#0f172a",
    border: "1px solid #334155",
    borderRadius: "10px",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  statLabel: {
    fontSize: "12px",
    color: "#94a3b8",
  },
  statValue: {
    fontSize: "16px",
    fontWeight: "700",
  },
  note: {
    marginTop: "20px",
    color: "#94a3b8",
    fontSize: "14px",
  },
  description: {
    marginTop: "20px",
    color: "#cbd5e1",
    lineHeight: "1.6",
    fontSize: "14px",
  },
};