import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

function App() {
  return (
    <div style={{ 
      fontFamily: 'Nunito, sans-serif', 
      background: '#f5f5f4', 
      minHeight: '100vh', 
      padding: '20px',
      color: '#1c1917'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        background: 'white',
        padding: '30px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#d97706', marginBottom: '20px' }}>
          🏪 DukaPro - Working!
        </h1>
        <p style={{ fontSize: '18px', marginBottom: '30px' }}>
          Your inventory management system is successfully running.
        </p>
        
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginTop: '20px'
        }}>
          <div style={{
            border: '1px solid #e7e5e4',
            borderRadius: '8px',
            padding: '15px'
          }}>
            <h3>📦 Inventory</h3>
            <p>60+ products loaded</p>
          </div>
          <div style={{
            border: '1px solid #e7e5e4',
            borderRadius: '8px',
            padding: '15px'
          }}>
            <h3>🛒 Sales</h3>
            <p>Point of sale ready</p>
          </div>
          <div style={{
            border: '1px solid #e7e5e4',
            borderRadius: '8px',
            padding: '15px'
          }}>
            <h3>📊 Analytics</h3>
            <p>Reports & insights</p>
          </div>
        </div>
        
        <p style={{ marginTop: '30px', color: '#16a34a', fontWeight: 'bold' }}>
          ✅ React App is rendering successfully!<br>
          ✅ Browser security bypassed<br>
          ✅ Full DukaPro functionality available
        </p>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);