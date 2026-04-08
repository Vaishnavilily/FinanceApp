"use client";

import { useEffect, useState } from "react";

export default function TaxPlanner() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/transactions")
      .then(res => res.json())
      .then(data => {
         setTransactions(data.transactions || []);
         setLoading(false);
      });
  }, []);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const estimatedTax = totalIncome * 0.22; // Flat 22% mock calculation

  if (loading) return <div>Loading...</div>;

  return (
    <div className="content-grid">
      <div className="dashboard-panel">
        <div className="panel-title">Estimated Tax Liability</div>
        <p style={{color: 'var(--text-muted)', marginBottom: '2rem'}}>Based on your YTD recorded income.</p>
        
        <div style={{display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--glass-border)'}}>
           <span>Total Recorded Income</span>
           <span style={{fontWeight: 'bold', color: 'var(--success)'}}>${totalIncome.toLocaleString()}</span>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--glass-border)'}}>
           <span>Estimated Tax Bracket</span>
           <span style={{fontWeight: 'bold'}}>22%</span>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', marginTop: '1rem'}}>
           <span style={{color: 'var(--danger)'}}>Estimated Owed</span>
           <span style={{fontWeight: 'bold', color: 'var(--danger)'}}>${estimatedTax.toLocaleString()}</span>
        </div>
      </div>

      <div className="dashboard-panel" style={{ alignSelf: 'start' }}>
         <div className="panel-title">Deductions Hub</div>
         <p style={{color: 'var(--text-muted)'}}>Record deductible expenses throughout the year.</p>
         <button className="btn btn-primary" style={{width: '100%', marginTop: '1rem'}}>Consult Tax Professional</button>
      </div>
    </div>
  );
}
