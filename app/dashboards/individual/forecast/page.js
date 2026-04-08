"use client";

import { useEffect, useState } from "react";

export default function CashForecast() {
  const [stats, setStats] = useState({ income: 0, expenses: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/transactions")
      .then(res => res.json())
      .then(data => {
         const transactions = data.transactions || [];
         const inc = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
         const exp = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
         setStats({ income: inc, expenses: exp });
         setLoading(false);
      });
  }, []);

  const monthlyNet = stats.income - stats.expenses;
  const sixMonthForecast = monthlyNet * 6;

  if (loading) return <div>Loading...</div>;

  return (
    <div className="content-grid">
      <div className="dashboard-panel">
        <div className="panel-title">6-Month Cash Forecast</div>
        <p style={{color: 'var(--text-muted)', marginBottom: '2rem'}}>Projection based on historical run-rate.</p>
        
        <div className="stats-grid" style={{gridTemplateColumns: '1fr', marginBottom: 0}}>
            <div className="stat-card" style={{borderColor: monthlyNet > 0 ? 'rgba(20, 184, 166, 0.3)' : 'rgba(239, 68, 68, 0.3)'}}>
              <div className="stat-title">Projected Net Savings (6 Months)</div>
              <div className="stat-value" style={{color: monthlyNet > 0 ? 'var(--success)' : 'var(--danger)'}}>
                 {monthlyNet > 0 ? '+' : ''}${sixMonthForecast.toLocaleString()}
              </div>
            </div>
        </div>
      </div>
    </div>
  );
}
