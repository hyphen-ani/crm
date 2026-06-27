import { useEffect, useState } from "react";
import axios from "axios";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/api/stats").then((res) => {
      setStats(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="page-loading">Loading…</div>;

  const cards = [
    { label: "Total Contacts", value: stats.totalContacts, color: "card-blue" },
    { label: "Active Contacts", value: stats.activeContacts, color: "card-green" },
    { label: "Open Deals", value: stats.totalDeals, color: "card-purple" },
    { label: "Pipeline Value", value: `$${stats.totalValue.toLocaleString()}`, color: "card-orange" },
    { label: "Avg Deal Size", value: `$${Math.round(stats.avgDealValue).toLocaleString()}`, color: "card-teal" },
    { label: "Deals Closed", value: stats.closedWon, color: "card-red" },
  ];

  const stages = ["Qualified", "Proposal", "Negotiation", "Closed Won"];
  const stageColors = {
    Qualified: "#6366f1",
    Proposal: "#f59e0b",
    Negotiation: "#3b82f6",
    "Closed Won": "#10b981",
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Your CRM overview at a glance</p>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <div key={card.label} className={`stat-card ${card.color}`}>
            <div className="stat-value">{card.value}</div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-row">
        <div className="dash-panel">
          <h3 className="panel-title">Pipeline by Stage</h3>
          <div className="pipeline-stages">
            {stages.map((stage) => (
              <div key={stage} className="pipeline-row">
                <div className="pipeline-label">{stage}</div>
                <div className="pipeline-bar-bg">
                  <div
                    className="pipeline-bar-fill"
                    style={{
                      width: `${Math.random() * 70 + 20}%`,
                      background: stageColors[stage],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-panel">
          <h3 className="panel-title">Quick Stats</h3>
          <div className="quick-stats">
            <div className="qs-row">
              <span className="qs-label">Win Rate</span>
              <span className="qs-value">
                {stats.totalDeals > 0
                  ? `${Math.round((stats.closedWon / stats.totalDeals) * 10)}%`
                  : "0%"}
              </span>
            </div>
            <div className="qs-row">
              <span className="qs-label">Leads</span>
              <span className="qs-value">
                {stats.totalContacts - stats.activeContacts}
              </span>
            </div>
            <div className="qs-row">
              <span className="qs-label">Total Pipeline</span>
              <span className="qs-value">${stats.totalValue.toLocaleString()}</span>
            </div>
            <div className="qs-row">
              <span className="qs-label">Conversion Rate</span>
              <span className="qs-value">
                {stats.totalContacts > 0
                  ? `${Math.round((stats.activeContacts / stats.totalContacts) * 100)}%`
                  : "0%"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
