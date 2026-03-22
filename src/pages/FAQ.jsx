import React from 'react';
import './StaticPages.css';

export default function FAQ() {
  return (
    <div className="container static-page">
      <h1>Frequently Asked Questions</h1>
      <div className="faq-list">
        <div className="faq-item">
          <h3>Does MediSave sell medicines directly?</h3>
          <p>No, MediSave is a free price comparison platform. We direct you to certified online pharmacies where you can complete your purchase.</p>
        </div>
        <div className="faq-item">
          <h3>Are substitute medicines safe?</h3>
          <p>Yes, the substitutes we list have the exact same active ingredients (composition) as your prescribed medicine, just manufactured by a different company. However, always consult your doctor before switching.</p>
        </div>
        <div className="faq-item">
          <h3>Why are prices different across pharmacies?</h3>
          <p>Different pharmacies offer different promotional discounts, membership benefits, and inventory clearance sales. We track these to find you the best deal.</p>
        </div>
      </div>
    </div>
  );
}
