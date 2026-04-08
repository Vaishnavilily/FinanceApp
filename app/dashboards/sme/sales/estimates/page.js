"use client";

import { useEffect, useState } from "react";
import styles from "../../sme.module.css";

export default function SMEEstimates() {
  const [estimates, setEstimates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ clientName: "", amount: "", expirationDate: "" });

  useEffect(() => { fetchEstimates(); }, []);

  const fetchEstimates = async () => {
    try {
      const res = await fetch("/api/estimates");
      if (res.ok) setEstimates((await res.json()).estimates);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/estimates", {
        method: "POST",headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ clientName: "", amount: "", expirationDate: "" });
        fetchEstimates();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Sales Estimates & Quotes</h3>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start'}}>
          <div className={styles.panel}>
              <div className={styles.panelHeader} style={{marginBottom: 0, borderBottom: 'none'}}>
                  <h4 style={{margin: 0}}>Pending Quotes</h4>
              </div>
              {loading ? <p>Loading...</p> : (
                  <table className={styles.table}>
                     <thead>
                         <tr>
                             <th>Client</th>
                             <th>Valid Until</th>
                             <th style={{textAlign: 'right'}}>Amount</th>
                             <th style={{textAlign: 'center'}}>Status</th>
                         </tr>
                     </thead>
                     <tbody>
                         {estimates.length === 0 && <tr><td colSpan="4" style={{textAlign: 'center'}}>No estimates found.</td></tr>}
                         {estimates.map(est => (
                             <tr key={est._id}>
                                 <td style={{fontWeight: '500'}}>{est.clientName}</td>
                                 <td style={{color: 'var(--text-muted)'}}>{new Date(est.expirationDate).toLocaleDateString()}</td>
                                 <td style={{textAlign: 'right', fontWeight: 'bold'}}>${est.amount.toLocaleString()}</td>
                                 <td style={{textAlign: 'center'}}>
                                     <span className={est.status === 'pending' ? styles.badgeWarning : styles.badgeSuccess}>{est.status.toUpperCase()}</span>
                                 </td>
                             </tr>
                         ))}
                     </tbody>
                  </table>
              )}
          </div>

          <div className={styles.panel}>
             <h4 style={{margin: '0 0 1.5rem 0'}}>Draft Estimate</h4>
             <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Client Name</label>
                    <input type="text" value={formData.clientName} onChange={e=>setFormData({...formData, clientName: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Total Estimate ($)</label>
                    <input type="number" value={formData.amount} onChange={e=>setFormData({...formData, amount: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Expiration Date</label>
                    <input type="date" value={formData.expirationDate} onChange={e=>setFormData({...formData, expirationDate: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <button type="submit" className={styles.actionButton} style={{marginTop: '0.5rem', justifyContent: 'center'}}>Send Quote</button>
             </form>
          </div>
      </div>
    </>
  );
}
