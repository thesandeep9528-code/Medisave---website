import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import MedicineCard from '../components/MedicineCard';
import './Browse.css';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function Browse() {
  const [activeLetter, setActiveLetter] = useState('A');
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMedicinesByLetter(activeLetter);
  }, [activeLetter]);

  const fetchMedicinesByLetter = async (letter) => {
    setLoading(true);
    try {
      // Fetch medicines starting with the letter
      const { data, error } = await supabase
        .from('medicines')
        .select(`
          *,
          prices ( price )
        `)
        .ilike('name', `${letter}%`)
        .order('name');

      if (error) throw error;
      
      // Process lowest price
      const formattedData = data?.map(med => {
        const lowestPrice = med.prices?.length > 0 
          ? Math.min(...med.prices.map(p => p.price)) 
          : med.mrp;
        return { ...med, lowestPrice };
      }) || [];
      
      setMedicines(formattedData);
    } catch (error) {
      console.error('Error fetching medicines:', error);
      // For testing without DB
      setMedicines([
        { id: 1, name: `${letter}moxicillin 500mg`, manufacturer: 'Generic Pharma', lowestPrice: 45.50 },
        { id: 2, name: `${letter}zithromycin 250mg`, manufacturer: 'HealthCorp', lowestPrice: 85.00 },
        { id: 3, name: `${letter}torvastatin 10mg`, manufacturer: 'HeartCare Inc', lowestPrice: 120.25 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container browse-page">
      <div className="browse-header">
        <h1>Browse Medicines A-Z</h1>
        <p>Find medicines by their starting letter to compare prices.</p>
      </div>

      <div className="alphabet-nav">
        {alphabet.map(letter => (
          <button
            key={letter}
            className={`letter-btn ${activeLetter === letter ? 'active' : ''}`}
            onClick={() => setActiveLetter(letter)}
          >
            {letter}
          </button>
        ))}
      </div>

      <div className="browse-content">
        {loading ? (
          <div className="loading-state">Loading medicines...</div>
        ) : medicines.length > 0 ? (
          <div className="medicine-grid">
            {medicines.map(med => (
              <MedicineCard key={med.id} medicine={med} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No medicines found starting with "{activeLetter}"</p>
          </div>
        )}
      </div>
    </div>
  );
}
