"use client";

import { useEffect, useState } from "react";

export default function BudgetManager() {
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ category: "", limitAmount: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const bRes = await fetch("/api/budgets");
      const tRes = await fetch("/api/transactions");
      if (bRes.ok && tRes.ok) {
        const bdData = await bRes.json();
        const txData = await tRes.json();
        setBudgets(bdData.budgets);
        setTransactions(txData.transactions.filter(t => t.type === 'expense'));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ category: "", limitAmount: "" });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSpentForCategory = (cat) => {
      return transactions.filter(t => t.category.toLowerCase() === cat.toLowerCase()).reduce((acc, curr) => acc + curr.amount, 0);
  };

  if (loading) return <div>Loading budgets...</div>;

  return (
    <div className="content-grid" style={{ gridTemplateColumns: '1fr 350px' }}>
      <div className="dashboard-panel">
        <div className="panel-title">Your Budgets</div>
        <div className="transaction-list">
          {budgets.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No budgets set.</p> : null}
          {budgets.map((b) => {
             const spent = getSpentForCategory(b.category);
             const percent = Math.min((spent / b.limitAmount) * 100, 100);
             const over = spent > b.limitAmount;
             return (
              <div key={b._id} className="transaction-item" style={{display: 'block', padding: '1.5rem'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1rem'}}>
                   <h4>{b.category}</h4>
                   <span style={{color: over ? 'var(--danger)' : 'var(--text-secondary)'}}>${spent} / ${b.limitAmount}</span>
                </div>
                <div style={{width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px'}}>
                   <div style={{width: `${percent}%`, height: '100%', background: over ? 'var(--danger)' : 'var(--primary-teal)', borderRadius: '4px'}}></div>
                </div>
              </div>
             )
          })}
        </div>
      </div>

      <div className="dashboard-panel" style={{ alignSelf: 'start', position: 'sticky', top: '2rem' }}>
        <div className="panel-title">Add Budget</div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Category Name</label>
            <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required placeholder="e.g. Food" />
          </div>
          <div className="form-group">
            <label>Monthly Limit</label>
            <input type="number" value={formData.limitAmount} onChange={e => setFormData({...formData, limitAmount: e.target.value})} required placeholder="500" />
          </div>
          <button type="submit" className="btn btn-teal" disabled={isSubmitting} style={{marginTop: '1rem'}}>
            {isSubmitting ? 'Saving...' : 'Set Budget'}
          </button>
        </form>
      </div>
    </div>
  );
}
