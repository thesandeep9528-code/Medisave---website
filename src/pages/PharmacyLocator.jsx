import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin, Navigation } from 'lucide-react';
import './PharmacyLocator.css';

// Fix for default marker icons in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to dynamically update map center
function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.5 });
    // Fix for the "empty grey box" flexbox rendering issue
    setTimeout(() => {
      map.invalidateSize();
    }, 400);
  }, [center, zoom, map]);
  return null;
}

export default function PharmacyLocator() {
  const [userLocation, setUserLocation] = useState(null);
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAlertModal, setShowAlertModal] = useState(false);

  const triggerAlert = () => {
    setShowAlertModal(true);
    setTimeout(() => setShowAlertModal(false), 5000);
  };

  const defaultCenter = [20.5937, 78.9629]; // India center

  const handleLocationSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(searchQuery)}`, {
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setUserLocation([lat, lon]);
        
        // Fetch real live pharmacies in this area
        const poiResponse = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=10&q=${encodeURIComponent('pharmacy in ' + searchQuery)}`, {
          headers: { 'Accept': 'application/json' }
        });
        const poiData = await poiResponse.json();

        let realPharmacies = [];
        if (poiData && poiData.length > 0) {
          realPharmacies = poiData.map((poi, idx) => {
            const pLat = parseFloat(poi.lat);
            const pLon = parseFloat(poi.lon);
            const dist = Math.sqrt(Math.pow(lat - pLat, 2) + Math.pow(lon - pLon, 2)) * 111;
            return {
              id: parseInt(poi.place_id) || idx,
              name: poi.name || poi.display_name.split(',')[0],
              lat: pLat,
              lng: pLon,
              address: poi.display_name.split(',').slice(1, 3).join(',').trim() || 'Local Area',
              distValue: dist,
              distance: dist.toFixed(1) + ' km'
            };
          }).filter(p => p.distValue <= 10).sort((a, b) => a.distValue - b.distValue);
        }

        if (realPharmacies.length > 0) {
          setPharmacies(realPharmacies);
        } else {
          setPharmacies([]);
          setError('No nearest pharmacy found');
          triggerAlert();
        }
        
        setSearchQuery('');
      } else {
        setError(`Location "${searchQuery}" not found. Try a broader area like a city name.`);
      }
    } catch (err) {
      setError(`Search failed. Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const locateUser = () => {
    setLoading(true);
    setError('');
    
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
        
        try {
          const viewbox = `${longitude - 0.05},${latitude + 0.05},${longitude + 0.05},${latitude - 0.05}`;
          const poiResponse = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=10&q=pharmacy&viewbox=${viewbox}&bounded=1`, {
            headers: { 'Accept': 'application/json' }
          });
          const poiData = await poiResponse.json();

          let realPharmacies = [];
          if (poiData && poiData.length > 0) {
            realPharmacies = poiData.map((poi, idx) => {
              const pLat = parseFloat(poi.lat);
              const pLon = parseFloat(poi.lon);
              const dist = Math.sqrt(Math.pow(latitude - pLat, 2) + Math.pow(longitude - pLon, 2)) * 111;
              return {
                id: parseInt(poi.place_id) || idx,
                name: poi.name || poi.display_name.split(',')[0],
                lat: pLat,
                lng: pLon,
                address: poi.display_name.split(',').slice(1, 3).join(',').trim() || 'Nearby Area',
                distValue: dist,
                distance: dist.toFixed(1) + ' km'
              };
            }).filter(p => p.distValue <= 10).sort((a, b) => a.distValue - b.distValue);
          }

          if (realPharmacies.length > 0) {
            setPharmacies(realPharmacies);
          } else {
            setPharmacies([]);
            setError('No nearest pharmacy found');
            triggerAlert();
          }
        } catch (err) {
            setPharmacies([]);
            setError('No nearest pharmacy found');
            triggerAlert();
        }
        setLoading(false);
      },
      (err) => {
        console.warn(`Geolocation Error (${err.code}): ${err.message}`);
        
        setUserLocation([28.6139, 77.2090]);
        setPharmacies([
          { id: 1, name: 'Guardian Pharmacy', lat: 28.6159, lng: 77.2110, address: 'Connaught Place', distance: '0.3 km' },
          { id: 2, name: 'Apollo Pharmacy', lat: 28.6089, lng: 77.2100, address: 'Janpath', distance: '0.6 km' },
        ]);
        
        setError('Location access was restricted or timed out. Demonstrating feature using New Delhi as a fallback.');
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 8000, 
        maximumAge: 0
      }
    );
  };

  return (
    <div className="container locator-page">
      {showAlertModal && (
        <div className="custom-alert-overlay">
          <div className="custom-alert-box">
            <div className="alert-icon-wrapper">
              <span className="alert-icon">⚠️</span>
            </div>
            <div className="alert-content">
              <h4>No Pharmacies Found</h4>
              <p>We couldn't find any registered offline pharmacies in this specific area on the map. Please try searching a broader city area.</p>
            </div>
            <button className="alert-close-btn" onClick={() => setShowAlertModal(false)}>×</button>
          </div>
        </div>
      )}
      <div className="locator-header">
        <h1>Find Nearest Pharmacies</h1>
        <p>Locate trusted medical stores running real-time discounts near you.</p>
        
        <div className="location-controls">
          <form onSubmit={handleLocationSearch} className="location-search-form">
            <input 
              type="text" 
              placeholder="Enter city or area (e.g. Mumbai, Delhi)" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="location-input"
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>Search</button>
          </form>
          
          <span className="or-divider">OR</span>
          
          <button className="btn btn-outline locate-btn" onClick={locateUser} disabled={loading}>
            <Navigation size={18} style={{ marginRight: '0.5rem' }} />
            {loading ? 'Finding...' : 'Use Current Location'}
          </button>
        </div>
        
        {error && <p className="error-text">{error}</p>}
      </div>

      <div className="locator-content">
        <div className="pharmacy-sidebar">
          <h3>Nearby Stores</h3>
          {!userLocation ? (
            <div className="sidebar-empty">Click the button above to discover pharmacies near you.</div>
          ) : (
            <div className="pharmacy-list">
              {pharmacies.map(pharm => (
                <a 
                  key={pharm.id} 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pharm.name)}+${pharm.lat},${pharm.lng}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="pharmacy-listItem card"
                  style={{ display: 'block', textDecoration: 'none' }}
                >
                  <div className="pharm-name">
                    <MapPin size={18} className="pharm-icon" />
                    <strong>{pharm.name}</strong>
                  </div>
                  <div className="pharm-details">
                    <p>{pharm.address}</p>
                    <span className="pharm-distance">{pharm.distance} away</span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="map-container">
          <MapContainer 
            center={defaultCenter} 
            zoom={5} 
            scrollWheelZoom={true}
            style={{ height: '600px', width: '100%', zIndex: 10, borderRadius: '1rem' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CartoDB</a> contributors'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            
            <ChangeView center={userLocation || defaultCenter} zoom={userLocation ? 15 : 5} />

            {userLocation && (
              <Marker position={userLocation}>
                <Popup><strong>You are here</strong></Popup>
              </Marker>
            )}

            {/* Draw tracking lines to the top 3 closest pharmacies */}
            {userLocation && pharmacies.slice(0, 3).map((pharm, i) => {
              const routeColors = ['#16a34a', '#2563eb', '#ea580c']; // Rank 1=Green, Rank 2=Blue, Rank 3=Orange
              return (
                <Polyline 
                  key={`route-${pharm.id}`}
                  positions={[userLocation, [pharm.lat, pharm.lng]]}
                  pathOptions={{ color: routeColors[i] || '#16a34a', weight: 4, dashArray: '8, 8', opacity: 0.8 }}
                />
              );
            })}

            {pharmacies.map(pharm => (
              <Marker key={pharm.id} position={[pharm.lat, pharm.lng]}>
                <Popup>
                  <strong>{pharm.name}</strong><br/>
                  {pharm.address}<br/>
                  <em style={{color: 'var(--primary-green)'}}>{pharm.distance}</em>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
