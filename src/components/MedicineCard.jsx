import { Link } from 'react-router-dom';
import { Pill, Building2 } from 'lucide-react';
import './MedicineCard.css';

export default function MedicineCard({ medicine }) {
  return (
    <Link to={`/search/${encodeURIComponent(medicine.name)}`} className="card medicine-card">
      <div className="card-icon-wrapper">
        <Pill size={24} className="card-icon" />
      </div>
      <div className="card-info">
        <h3 className="medicine-name">{medicine.name}</h3>
        <div className="manufacturer">
          <Building2 size={14} />
          <span>{medicine.manufacturer}</span>
        </div>
      </div>
      <div className="card-price">
        <span className="price-label">Starts from</span>
        <span className="price-value">₹{medicine.lowestPrice?.toFixed(2) || '---'}</span>
      </div>
    </Link>
  );
}
