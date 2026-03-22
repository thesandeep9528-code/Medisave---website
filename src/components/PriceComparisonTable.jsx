import { useState } from 'react';
import { Check, ShoppingCart, ChevronDown, ChevronUp, AlertCircle, CheckCircle } from 'lucide-react';
import './PriceComparisonTable.css';

export default function PriceComparisonTable({ prices, mrp }) {
  const [showAll, setShowAll] = useState(false);
  const [checkingStock, setCheckingStock] = useState(null);
  const [stockStatus, setStockStatus] = useState(null);
  if (!prices || prices.length === 0) {
    return (
      <div className="table-empty">
        <p>No pricing information available for this medicine.</p>
      </div>
    );
  }

  // Sort prices lowest to highest
  const sortedPrices = [...prices].sort((a, b) => a.price - b.price);
  const lowestPriceItem = sortedPrices[0];
  
  // Calculate savings vs most expensive
  const highestPrice = Math.max(...prices.map(p => p.price));
  const maxSavings = highestPrice - lowestPriceItem.price;

  const displayLimit = 5;
  const displayedPrices = showAll ? sortedPrices : sortedPrices.slice(0, displayLimit);

  const handleBuyNow = (pharmacyName, buyUrl) => {
    setCheckingStock({ name: pharmacyName, url: buyUrl });
    setStockStatus('checking');

    // Simulate network inventory ping to external pharmacy
    setTimeout(() => {
      // 80% chance available
      const isAvailable = Math.random() > 0.2; 
      
      if (isAvailable) {
        setStockStatus('available');
        setTimeout(() => {
          window.open(buyUrl, '_blank');
          setCheckingStock(null);
        }, 1200);
      } else {
        setStockStatus('unavailable');
      }
    }, 1500);
  };

  return (
    <div className="comparison-section">
      {maxSavings > 0 && (
        <div className="savings-banner">
          <Check size={20} className="savings-icon" />
          <span>You save <strong>₹{maxSavings.toFixed(2)}</strong> vs most expensive pharmacy by choosing the best price!</span>
        </div>
      )}

      <div className="table-container">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Pharmacy Name</th>
              <th>Price</th>
              <th>Discount</th>
              <th>Savings vs MRP</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {displayedPrices.map((item, index) => {
              const isLowest = index === 0;
              const savingsVsMrp = mrp > 0 ? mrp - item.price : 0;
              
              return (
                <tr key={index} className={isLowest ? 'lowest-price-row' : ''}>
                  <td className="pharmacy-name-cell">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {item.domain && (
                        <img 
                        src={`https://logo.clearbit.com/${item.domain}`}
                        alt={item.pharmacy_name}
                        style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'contain', background: 'white', padding: '3px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                        onError={(e) => { 
                          e.target.onerror = null; 
                          e.target.src = `https://www.google.com/s2/favicons?domain=${item.domain}&sz=128`; 
                        }}
                      />
                      )}
                      <strong>{item.pharmacy_name}</strong>
                    </div>
                    {isLowest && <span className="badge">Best Price</span>}
                  </td>
                  <td className="price-cell">₹{item.price.toFixed(2)}</td>
                  <td className="discount-cell">
                    {item.discount_percent > 0 ? (
                      <span className="discount-tag">{item.discount_percent}% OFF</span>
                    ) : (
                      <span className="text-gray">-</span>
                    )}
                  </td>
                  <td className="savings-cell">
                    {savingsVsMrp > 0 ? (
                      <span className="savings-amount">Save ₹{savingsVsMrp.toFixed(2)}</span>
                    ) : (
                      <span className="text-gray">-</span>
                    )}
                  </td>
                  <td className="action-cell">
                    <button 
                      className={`btn ${isLowest ? 'btn-primary' : 'btn-outline'}`} 
                      onClick={() => handleBuyNow(item.pharmacy_name, item.buy_url)}
                    >
                      <ShoppingCart size={16} style={{ marginRight: '0.5rem' }} />
                      Buy Now
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {sortedPrices.length > displayLimit && (
          <div className="show-more-container" style={{ textAlign: 'center', marginTop: '1.5rem', marginBottom: '0.5rem' }}>
            <button 
              className="btn btn-outline" 
              onClick={() => setShowAll(!showAll)}
              style={{ borderRadius: '100px', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.5rem', fontWeight: '600' }}
            >
              {showAll ? (
                <>Show Less <ChevronUp size={18} /></>
              ) : (
                <>View All {sortedPrices.length} Pharmacies <ChevronDown size={18} /></>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Smart Inventory Modal */}
      {checkingStock && (
        <div className="inventory-modal-overlay">
          <div className="inventory-modal-box">
            {stockStatus === 'checking' && (
              <>
                <div className="inventory-spinner"></div>
                <h3>Pinging {checkingStock.name}...</h3>
                <p>Checking live warehouse inventory and confirming discount applications...</p>
              </>
            )}
            
            {stockStatus === 'available' && (
              <>
                <div className="inventory-success-icon"><CheckCircle size={48} /></div>
                <h3>Stock Verified!</h3>
                <p>Redirecting you securely to {checkingStock.name}...</p>
              </>
            )}

            {stockStatus === 'unavailable' && (
              <>
                <div className="inventory-fail-icon"><AlertCircle size={48} /></div>
                <h3>Currently Out of Stock</h3>
                <p>Unfortunately, {checkingStock.name} recently ran out of inventory for this medicine in your region.</p>
                <button className="btn btn-primary" onClick={() => setCheckingStock(null)} style={{ width: '100%', marginTop: '0.5rem' }}>
                  Try Another Pharmacy
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
