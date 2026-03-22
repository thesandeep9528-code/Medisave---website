import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, HeartPulse, ShieldCheck, Banknote, Zap, TrendingUp } from 'lucide-react';
import './Home.css';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search/${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const popularSearches = [
    'Dolo 650', 'Augmentin 625 Duo', 'Pan 40', 'Telma 40', 
    'Thyronorm 50mcg', 'Shelcal 500', 'Ascoril LS Syrup', 'Allegra 120mg',
    'Glycomet GP 2', 'Udiliv 300'
  ];

  const partners = [
    { name: 'Apollo Pharmacy', domain: 'apollopharmacy.in' },
    { name: 'Tata 1mg', domain: '1mg.com' },
    { name: 'Netmeds', domain: 'netmeds.com' },
    { name: 'PharmEasy', domain: 'pharmeasy.in' },
    { name: 'MedPlus', domain: 'medplusmart.com' },
    { name: 'Flipkart Health+', domain: 'healthplus.flipkart.com' },
    { name: 'Truemeds', domain: 'truemeds.in' },
    { name: 'MrMed', domain: 'mrmed.in' },
    { name: 'Practo', domain: 'practo.com' },
    { name: 'Wellness Forever', domain: 'wellnessforever.com' },
    { name: 'Aster Pharmacy', domain: 'asterpharmacy.in' },
    { name: 'HealthKart', domain: 'healthkart.com' },
    { name: 'Frank Ross', domain: 'frankrosspharmacy.com' },
    { name: 'Zeelab', domain: 'zeelabpharmacy.com' },
    { name: 'Zeno Health', domain: 'zenohealth.com' },
    { name: 'Dawaa Dost', domain: 'dawaadost.com' },
    { name: 'StayHappi', domain: 'stayhappi.com' },
    { name: 'Saveo', domain: 'saveo.in' }
  ];

  return (
    <div className="home-modern">
      {/* Hero Section */}
      <section className="hero-modern">
        <div className="hero-bg-shapes">
          <div className="shape shape-sunny"></div>
          <div className="shape shape-warm"></div>
        </div>
        
        <div className="container hero-content-modern">
          <div className="hero-badge">
            <span className="badge-pulse"></span>
            India's #1 Live Pharmacy Aggregator
          </div>
          
          <h1 className="hero-title">
            Stop Overpaying for <br/>
            <span className="text-gradient-sunny">Your Daily Medicines.</span>
          </h1>
          <p className="hero-subtitle">
            Instantly compare prices across Netmeds, Apollo, 1mg, and more. Discover identical substitutes and unlock guaranteed savings of up to 80%!
          </p>

          <form className="search-box-modern" onSubmit={handleSearch}>
            <div className="search-input-wrapper">
              <Search className="search-icon-modern" size={26} />
              <input 
                type="text" 
                placeholder="Search for medicines, salts, or conditions..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-search-modern">
              Compare Prices
            </button>
          </form>

          <div className="trust-badges">
            <div className="trust-item"><ShieldCheck size={18}/> 100% Genuine Pharmacies</div>
            <div className="trust-item"><Banknote size={18}/> Free Price Tracking</div>
            <div className="trust-item"><Zap size={18}/> Instant Results</div>
          </div>
        </div>

        {/* Decorative Wave to blend into the background cleanly */}
        <div className="hero-wave">
          <svg viewBox="0 0 1440 100" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0,32L60,42.7C120,53,240,75,360,74.7C480,75,600,53,720,48C840,43,960,53,1080,58.7C1200,64,1320,64,1380,64L1440,64L1440,100L1380,100C1320,100,1200,100,1080,100C960,100,840,100,720,100C600,100,480,100,360,100C240,100,120,100,60,100L0,100Z"></path>
          </svg>
        </div>
      </section>

      {/* Infinite Logo Scroller */}
      <section className="partners-marquee">
        <p className="marquee-title">COMPARE REAL-TIME PRICES ACROSS INDIA'S TOP PHARMACIES</p>
        <div className="marquee-container">
          <div className="marquee-track">
            {[...partners, ...partners].map((partner, index) => (
              <a 
                key={index} 
                href={`https://www.${partner.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="partner-logo"
              >
                <img 
                  src={`https://logo.clearbit.com/${partner.domain}`} 
                  alt={`${partner.name} logo`} 
                  className="partner-img"
                  onError={(e) => { 
                    e.target.onerror = null; 
                    e.target.src = `https://www.google.com/s2/favicons?domain=${partner.domain}&sz=256`; 
                  }}
                />
                <span className="partner-name">{partner.name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Modern Trending Section */}
      <section className="trending-modern">
        <div className="container">
          <div className="section-header-modern">
            <TrendingUp size={28} className="header-icon-sunny" />
            <h2>Trending Searches Today</h2>
            <p>Join thousands of users comparing these top-prescribed medicines right now.</p>
          </div>
          
          <div className="trending-pills-modern">
            {popularSearches.map(term => (
              <button 
                key={term} 
                className="trending-pill"
                onClick={() => navigate(`/search/${encodeURIComponent(term)}`)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Features Overview - Professional SaaS look */}
      <section className="features-modern">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper sunny">
                <Search size={32} />
              </div>
              <h3>Smart Search</h3>
              <p>Type any brand name or molecular salt. Our intelligent engine finds the exact matches across India's top 8 online digital pharmacies instantly.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper warm">
                <HeartPulse size={32} />
              </div>
              <h3>Authentic Substitutes</h3>
              <p>Don't pay a premium for brand names. We show you the exact same chemical composition medicines from trusted pharmaceutical giants at a fraction of the cost.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrapper cool">
                <Banknote size={32} />
              </div>
              <h3>Maximum Savings</h3>
              <p>See exactly how much you save vs MRP. We highlight the absolute lowest price available on the internet so you never have to blindly overpay again.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
