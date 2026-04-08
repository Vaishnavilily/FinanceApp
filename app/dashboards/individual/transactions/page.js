"use client";

import { useEffect, useState } from "react";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ description: "", amount: "", type: "expense", category: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch("/api/transactions");
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions);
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
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ description: "", amount: "", type: "expense", category: "" });
        fetchTransactions(); // Refresh list
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div>Loading transactions...</div>;

  return (
    <div className="content-grid" style={{ gridTemplateColumns: '1fr 350px' }}>
      <div className="dashboard-panel">
        <div className="panel-title">All Transactions</div>
        <div className="transaction-list">
          {transactions.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No transactions found. Add your first!</p> : null}
          {transactions.map((tx) => (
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

      <div className="dashboard-panel" style={{ alignSelf: 'start', position: 'sticky', top: '2rem' }}>
        <div className="panel-title">Add New</div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Description</label>
            <input type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required placeholder="e.g. Grocery Shop" />
          </div>
          <div className="form-group">
            <label>Amount</label>
            <input type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required placeholder="0.00" />
          </div>
          <div className="form-group">
            <label>Type</label>
            <select style={{background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: '12px', color: 'white', outline: 'none'}} value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
              <option value="expense" style={{background: 'var(--bg-card)'}}>Expense</option>
              <option value="income" style={{background: 'var(--bg-card)'}}>Income</option>
            </select>
          </div>
          <div className="form-group">
            <label>Category</label>
            <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required placeholder="e.g. Food, Salary" />
          </div>
          <button type="submit" className="btn btn-teal" disabled={isSubmitting} style={{marginTop: '1rem'}}>
            {isSubmitting ? 'Saving...' : 'Add Transaction'}
          </button>
        </form>
      </div>
    </div>
  );
}
