import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './components/LandingPage.tsx';
import Header   from './components/Header';
import Hero     from './components/Hero';
import ServiceCarousel from './components/ServiceCarousel';
import Services from './components/Services';
import Projects from './components/Projects';
import ProjectDetail from './components/ProjectDetail';
import BuyProduct from './components/BuyProduct';
import Gallery from './components/Gallery';
import Terms from './components/Terms';
import Reviews  from './components/Reviews';
import About    from './components/About';
import Team     from './components/Team';
import Contact  from './components/Contact';
import ReviewsPage from './components/ReviewsPage';
import Footer   from './components/Footer';

function App() {
  // If already visited this session → skip landing immediately
  const alreadySeen = sessionStorage.getItem('stark_entered') === '1';
  const [showLanding, setShowLanding] = useState(!alreadySeen);

  /* the intro sits on top of the site and opens like doors onto it, then unmounts */
  const handleEnter = () => {
    sessionStorage.setItem('stark_entered', '1');
    setShowLanding(false);
  };

  return (
    <>
      {/* Landing page — only on first visit per session */}
      {showLanding && <LandingPage onEnter={handleEnter} />}

      {/* Main site — already rendered under the intro, so the intro can reveal it */}
      <div>
        <Router>
          <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
            <Header />
            <Routes>
              <Route path="/" element={<><Hero /><ServiceCarousel /><Reviews /></>} />
              <Route path="/services" element={<Services />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="/projects/:id/buy" element={<BuyProduct />} />
              <Route path="/gallery"  element={<Gallery />} />
              <Route path="/terms"    element={<Terms />} />
              <Route path="/about"    element={<About />} />
              <Route path="/team"     element={<Team />} />
              <Route path="/contact"  element={<Contact />} />
              <Route path="/reviews"  element={<ReviewsPage />} />
            </Routes>
            <Footer />
          </div>
        </Router>
      </div>
    </>
  );
}

export default App;