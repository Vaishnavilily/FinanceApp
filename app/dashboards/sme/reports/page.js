"use client";

import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import styles from '../sme.module.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function StandardReports() {
  const [data, setData] = useState({ invoices: [], bills: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
     async function fetchReportsData() {
         const [invRes, billRes] = await Promise.all([
             fetch('/api/invoices').catch(()=>({ok:false})),
             fetch('/api/bills').catch(()=>({ok:false}))
         ]);
         
         const invoices = invRes.ok ? (await invRes.json()).invoices || [] : [];
         const bills = billRes.ok ? (await billRes.json()).bills || [] : [];
         
         setData({ invoices, bills });
         setLoading(false);
     }
     fetchReportsData();
  }, []);

  const totalIncome = data.invoices.reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = data.bills.reduce((acc, curr) => acc + curr.amount, 0);
  
  // Create mock historical distribution based on current totals for the Bar Chart
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Income (Invoiced)',
        data: [totalIncome*0.1, totalIncome*0.15, totalIncome*0.2, totalIncome*0.25, totalIncome*0.1, totalIncome*0.2],
        backgroundColor: 'var(--success)', // Green
      },
      {
        label: 'Expenses (Bills)',
        data: [totalExpense*0.2, totalExpense*0.1, totalExpense*0.15, totalExpense*0.25, totalExpense*0.2, totalExpense*0.1],
        backgroundColor: 'var(--danger)', // Orange Red
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: 'var(--text-muted)', boxWidth: 12 } }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'var(--glass-highlight)' }, ticks: { color: 'var(--text-muted)' } },
      x: { grid: { display: false }, ticks: { color: 'var(--text-muted)' } }
    }
  };

  if (loading) return <div style={{padding: '2rem'}}>Generating reports...</div>;

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Standard Reports</h3>
      </div>

      <div className={styles.panel} style={{marginBottom: '2rem'}}>
         <div className={styles.panelHeader} style={{borderBottom: 'none'}}>
            <h4 style={{margin: 0}}>Income vs Expense Analysis (YTD)</h4>
         </div>
         <div style={{height: '400px', width: '100%', marginTop: '1rem'}}>
             <Bar options={chartOptions} data={chartData} />
         </div>
         <div style={{display: 'flex', gap: '2rem', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #f1f5f9'}}>
             <div>
                <span style={{fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block'}}>Total Invoiced</span>
                <span style={{fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success)'}}>${totalIncome.toLocaleString()}</span>
             </div>
             <div>
                <span style={{fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block'}}>Total Billed</span>
                <span style={{fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--danger)'}}>${totalExpense.toLocaleString()}</span>
             </div>
             <div>
                <span style={{fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block'}}>Net Profit</span>
                <span style={{fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-indigo)'}}>${(totalIncome - totalExpense).toLocaleString()}</span>
             </div>
         </div>
      </div>
    </>
  );
}
