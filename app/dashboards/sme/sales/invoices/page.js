"use client";

import { useEffect, useState } from "react";
import styles from "../../sme.module.css";

export default function SMEInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ clientName: "", amount: "", dueDate: "" });

  useEffect(() => { fetchInvoices(); }, []);

  const fetchInvoices = async () => {
    try {
      const res = await fetch("/api/invoices");
      if (res.ok) setInvoices((await res.json()).invoices);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ clientName: "", amount: "", dueDate: "" });
        fetchInvoices();
      }
    } catch (err) { console.error(err); } 
  };

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Sales Invoices</h3>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start'}}>
          <div className={styles.panel}>
              <div className={styles.panelHeader} style={{marginBottom: 0, borderBottom: 'none'}}>
                  <h4 style={{margin: 0}}>Issued Invoices</h4>
              </div>
              {loading ? <p>Loading...</p> : (
                  <table className={styles.table}>
                     <thead>
                         <tr>
                             <th>Client</th>
                             <th>Due Date</th>
                             <th style={{textAlign: 'right'}}>Amount</th>
                             <th style={{textAlign: 'center'}}>Status</th>
                         </tr>
                     </thead>
                     <tbody>
                         {invoices.length === 0 && <tr><td colSpan="4" style={{textAlign: 'center'}}>No invoices found.</td></tr>}
                         {invoices.map(inv => (
                             <tr key={inv._id}>
                                 <td style={{fontWeight: '500'}}>{inv.clientName}</td>
                                 <td style={{color: 'var(--text-muted)'}}>{new Date(inv.dueDate).toLocaleDateString()}</td>
                                 <td style={{textAlign: 'right', fontWeight: 'bold'}}>${inv.amount.toLocaleString()}</td>
                                 <td style={{textAlign: 'center'}}>
                                     <span className={inv.status === 'pending' ? styles.badgeWarning : styles.badgeSuccess}>{inv.status.toUpperCase()}</span>
                                 </td>
                             </tr>
                         ))}
                     </tbody>
                  </table>
              )}
          </div>

          <div className={styles.panel}>
             <h4 style={{margin: '0 0 1.5rem 0'}}>Create Invoice</h4>
             <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Client / Customer Name</label>
                    <input type="text" value={formData.clientName} onChange={e=>setFormData({...formData, clientName: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Amount ($)</label>
                    <input type="number" value={formData.amount} onChange={e=>setFormData({...formData, amount: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Due Date</label>
                    <input type="date" value={formData.dueDate} onChange={e=>setFormData({...formData, dueDate: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <button type="submit" className={styles.actionButton} style={{marginTop: '0.5rem', justifyContent: 'center'}}>Issue Invoice</button>
             </form>
          </div>
      </div>
    </>
  );
}
