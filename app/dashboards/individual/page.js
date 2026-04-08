"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function IndividualDashboard() {
  const [stats, setStats] = useState({ balance: 0, income: 0, expenses: 0 });
  const [recentTx, setRecentTx] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [txRes, goalsRes] = await Promise.all([
          fetch("/api/transactions"),
          fetch("/api/goals")
        ]);

        if (txRes.ok) {
          const { transactions } = await txRes.json();
          setRecentTx(transactions.slice(0, 5));

          const inc = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
          const exp = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
          setStats({ balance: inc - exp, income: inc, expenses: exp });
        }
        
        if (goalsRes.ok) {
          const data = await goalsRes.json();
          setGoals(data.goals ? data.goals.slice(0, 3) : []);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card" style={{ background: "linear-gradient(135deg, rgba(30, 31, 41, 0.7), rgba(13, 148, 136, 0.2))", borderColor: "rgba(20, 184, 166, 0.3)" }}>
          <div className="stat-title">Total Balance <i className="fa-solid fa-wallet"></i></div>
          <div className="stat-value">${stats.balance.toLocaleString()}</div>
          <div className="stat-trend trend-up"><i className="fa-solid fa-arrow-up"></i> +2.5% from last month</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Monthly Income <i className="fa-solid fa-arrow-trend-up" style={{color: 'var(--success)'}}></i></div>
          <div className="stat-value">${stats.income.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Total Expenses <i className="fa-solid fa-arrow-trend-down" style={{color: 'var(--danger)'}}></i></div>
          <div className="stat-value">${stats.expenses.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Savings Rate <i className="fa-solid fa-piggy-bank" style={{color: 'var(--primary-indigo)'}}></i></div>
          <div className="stat-value">{stats.income ? Math.round(((stats.income - stats.expenses) / stats.income) * 100) : 0}%</div>
        </div>
      </div>

      <div className="content-grid">
        <div className="dashboard-panel">
          <div className="panel-title">
            Recent Transactions
            <Link href="/dashboards/individual/transactions" style={{ fontSize: '0.85rem', color: 'var(--primary-teal)', textDecoration: 'none' }}>View All</Link>
          </div>
          <div className="transaction-list">
            {recentTx.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No transactions found. Add some!</p> : null}
            {recentTx.map((tx) => (
              <div key={tx._id} className="transaction-item">
                <div className="tx-info">
                  <div className="tx-icon">
                     <i className={`fa-solid ${tx.type === 'income' ? 'fa-arrow-down amount-positive' : 'fa-arrow-up amount-negative'}`}></i>
                  </div>
                  <div className="tx-details">
                    <h4>{tx.description}</h4>
                    <p>{new Date(tx.date).toLocaleDateString()} • {tx.category}</p>
                  </div>
                </div>
                <div className={`tx-amount ${tx.type === 'income' ? 'amount-positive' : 'amount-negative'}`}>
                  {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-title">
             Goals Progress
             <Link href="/dashboards/individual/goals" style={{ fontSize: '0.85rem', color: 'var(--primary-teal)', textDecoration: 'none' }}>View All</Link>
          </div>
          {goals.length === 0 ? (
             <p style={{color: 'var(--text-muted)'}}>No active goals. Start saving!</p>
          ) : (
             <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
                {goals.map(g => {
                   const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) || 0;
                   return (
                     <div key={g._id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                           <span style={{color: 'var(--text-primary)', fontWeight: '500'}}>{g.name}</span>
                           <span style={{color: 'var(--text-secondary)'}}>{pct}% (${g.currentAmount.toLocaleString()} / ${g.targetAmount.toLocaleString()})</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', background: 'var(--glass-border)', borderRadius: '4px', overflow: 'hidden' }}>
                           <div style={{ width: `${pct}%`, height: '100%', background: 'var(--primary-teal)', borderRadius: '4px' }}></div>
                        </div>
                     </div>
                   );
                })}
             </div>
          )}
        </div>
      </div>
    </>
  );
}
