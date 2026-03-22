import React from 'react';
import './StaticPages.css';

export default function HowItWorks() {
  return (
    <div className="container static-page">
      <h1>How MediSave Works</h1>
      <div className="steps-container">
        <div className="step-card">
          <div className="step-number">1</div>
          <h3>Search Your Medicine</h3>
          <p>Type your prescribed medicine name into our search bar to find exact matches and cheaper generic substitutes.</p>
        </div>
        <div className="step-card">
          <div className="step-number">2</div>
          <h3>Compare Prices</h3>
          <p>We fetch real-time data from top pharmacies like 1mg, PharmEasy, and Apollo to show you the best discounts available.</p>
        </div>
        <div className="step-card">
          <div className="step-number">3</div>
          <h3>Save Money</h3>
          <p>Click "Buy Now" on the lowest price to securely purchase from the trusted pharmacy's website and save up to 85%.</p>
        </div>
      </div>
    </div>
  );
}
