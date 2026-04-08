"use client";

import { useEffect, useState } from "react";
import styles from "../../sme.module.css";

export default function SMEBills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ vendorName: "", amount: "", dueDate: "" });

  useEffect(() => { fetchBills(); }, []);

  const fetchBills = async () => {
    try {
      const res = await fetch("/api/bills");
      if (res.ok) setBills((await res.json()).bills);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ vendorName: "", amount: "", dueDate: "" });
        fetchBills();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Accounts Payable (Bills)</h3>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start'}}>
          <div className={styles.panel}>
              <div className={styles.panelHeader} style={{marginBottom: 0, borderBottom: 'none'}}>
                  <h4 style={{margin: 0}}>Outstanding Bills</h4>
              </div>
              {loading ? <p>Loading...</p> : (
                  <table className={styles.table}>
                     <thead>
                         <tr>
                             <th>Vendor</th>
                             <th>Due Date</th>
                             <th style={{textAlign: 'right'}}>Amount</th>
                             <th style={{textAlign: 'center'}}>Status</th>
                         </tr>
                     </thead>
                     <tbody>
                         {bills.length === 0 && <tr><td colSpan="4" style={{textAlign: 'center'}}>No bills on record.</td></tr>}
                         {bills.map(b => (
                             <tr key={b._id}>
                                 <td style={{fontWeight: '500'}}>{b.vendorName}</td>
                                 <td style={{color: 'var(--text-muted)'}}>{new Date(b.dueDate).toLocaleDateString()}</td>
                                 <td style={{textAlign: 'right', fontWeight: 'bold'}}>${b.amount.toLocaleString()}</td>
                                 <td style={{textAlign: 'center'}}>
                                     <span className={b.status === 'unpaid' ? styles.badgeWarning : styles.badgeSuccess}>{b.status.toUpperCase()}</span>
                                 </td>
                             </tr>
                         ))}
                     </tbody>
                  </table>
              )}
          </div>

          <div className={styles.panel}>
             <h4 style={{margin: '0 0 1.5rem 0'}}>Add New Bill</h4>
             <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Vendor Name</label>
                    <input type="text" value={formData.vendorName} onChange={e=>setFormData({...formData, vendorName: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Amount ($)</label>
                    <input type="number" value={formData.amount} onChange={e=>setFormData({...formData, amount: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Due Date</label>
                    <input type="date" value={formData.dueDate} onChange={e=>setFormData({...formData, dueDate: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <button type="submit" className={styles.actionButton} style={{marginTop: '0.5rem', justifyContent: 'center'}}>Record Bill</button>
             </form>
          </div>
      </div>
    </>
  );
}
