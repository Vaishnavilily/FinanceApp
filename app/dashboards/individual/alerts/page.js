"use client";

import { useEffect, useState } from "react";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAlerts() {
       try {
         const bRes = await fetch("/api/budgets");
         const tRes = await fetch("/api/transactions");
         if (bRes.ok && tRes.ok) {
           const bdData = await bRes.json();
           const txData = await tRes.json();
           
           const newAlerts = [];
           const expenses = txData.transactions.filter(t => t.type === 'expense');

           bdData.budgets.forEach(b => {
               const spent = expenses.filter(t => t.category.toLowerCase() === b.category.toLowerCase()).reduce((acc, curr) => acc + curr.amount, 0);
               if (spent > b.limitAmount) {
                  newAlerts.push({ type: 'danger', message: `You have exceeded your ${b.category} budget by $${spent - b.limitAmount}.` });
               } else if (spent >= b.limitAmount * 0.8) {
                  newAlerts.push({ type: 'warning', message: `You have used ${Math.round((spent/b.limitAmount)*100)}% of your ${b.category} budget.` });
               }
           });

           if (newAlerts.length === 0) {
               newAlerts.push({ type: 'success', message: 'All budgets are looking healthy!' });
           }

           setAlerts(newAlerts);
         }
       } catch (err) {
         console.error(err);
       } finally {
         setLoading(false);
       }
    }
    checkAlerts();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="dashboard-panel">
      <div className="panel-title">System Alerts</div>
      <div style={{display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem'}}>
         {alerts.map((alert, i) => (
             <div key={i} style={{
                 padding: '1.5rem', 
                 borderRadius: '12px', 
                 background: alert.type === 'danger' ? 'rgba(239, 68, 68, 0.1)' : alert.type === 'warning' ? 'rgba(234, 179, 8, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                 border: `1px solid ${alert.type === 'danger' ? 'rgba(239, 68, 68, 0.3)' : alert.type === 'warning' ? 'rgba(234, 179, 8, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`
             }}>
                <i className={`fa-solid ${alert.type === 'danger' ? 'fa-triangle-exclamation text-danger' : alert.type === 'warning' ? 'fa-bell text-warning' : 'fa-check text-success'}`} style={{marginRight: '1rem', color: alert.type === 'danger' ? 'var(--danger)' : alert.type === 'warning' ? '#eab308' : 'var(--success)'}}></i>
                {alert.message}
             </div>
         ))}
      </div>
    </div>
  );
}
