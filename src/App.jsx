import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Browse from './pages/Browse.jsx';
import SearchResults from './pages/SearchResults.jsx';
import HowItWorks from './pages/HowItWorks.jsx';
import FAQ from './pages/FAQ.jsx';
import PharmacyLocator from './pages/PharmacyLocator.jsx';
import Auth from './pages/Auth.jsx';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/search/:query" element={<SearchResults />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/locator" element={<PharmacyLocator />} />
            <Route path="/auth" element={<Auth />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
