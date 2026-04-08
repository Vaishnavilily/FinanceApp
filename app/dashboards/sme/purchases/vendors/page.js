"use client";

import { useEffect, useState } from "react";
import styles from "../../sme.module.css";

export default function SMEVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: "", contactEmail: "", companyType: "" });

  useEffect(() => { fetchVendors(); }, []);

  const fetchVendors = async () => {
    try {
      const res = await fetch("/api/vendors");
      if (res.ok) setVendors((await res.json()).vendors);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/vendors", {
        method: "POST",headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ name: "", contactEmail: "", companyType: "" });
        fetchVendors();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Vendor Directory</h3>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start'}}>
          <div className={styles.panel}>
              <div className={styles.panelHeader} style={{marginBottom: 0, borderBottom: 'none'}}>
                  <h4 style={{margin: 0}}>Approved Suppliers</h4>
              </div>
              {loading ? <p>Loading...</p> : (
                  <table className={styles.table}>
                     <thead>
                         <tr>
                             <th>Vendor Name</th>
                             <th>Service Type</th>
                             <th>Contact Email</th>
                         </tr>
                     </thead>
                     <tbody>
                         {vendors.length === 0 && <tr><td colSpan="3" style={{textAlign: 'center'}}>No vendors on record.</td></tr>}
                         {vendors.map(v => (
                             <tr key={v._id}>
                                 <td style={{fontWeight: '500'}}>{v.name}</td>
                                 <td>{v.companyType}</td>
                                 <td style={{color: 'var(--text-muted)'}}>{v.contactEmail}</td>
                             </tr>
                         ))}
                     </tbody>
                  </table>
              )}
          </div>

          <div className={styles.panel}>
             <h4 style={{margin: '0 0 1.5rem 0'}}>Add New Vendor</h4>
             <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Vendor Name</label>
                    <input type="text" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Service Type</label>
                    <input type="text" value={formData.companyType} onChange={e=>setFormData({...formData, companyType: e.target.value})} placeholder="e.g. Cloud Hosting" style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Contact Email Address</label>
                    <input type="email" value={formData.contactEmail} onChange={e=>setFormData({...formData, contactEmail: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <button type="submit" className={styles.actionButton} style={{marginTop: '0.5rem', justifyContent: 'center'}}>Save Vendor</button>
             </form>
          </div>
      </div>
    </>
  );
}
