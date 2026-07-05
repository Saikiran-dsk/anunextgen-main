import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Github, Twitter, Linkedin, Timer, ChevronRight, Check } from 'lucide-react';
import { Toaster, toast } from 'sonner';

// Countdown Timer Component
const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    // Set launch date to 6 months from tonight midnight (September 13, 2026)
    const launchDate = new Date('2026-09-13T00:00:00');

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = launchDate.getTime() - now;

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });

      if (distance < 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="countdown-container">
      {Object.entries(timeLeft).map(([label, value]) => (
        <div key={label} className="time-block">
          <motion.span 
            key={value}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="time-value"
          >
            {value.toString().padStart(2, '0')}
          </motion.span>
          <span className="time-label">{label.toUpperCase()}</span>
        </div>
      ))}
    </div>
  );
};

function App() {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      toast.success('You will be notified as soon as we launch!');
      setIsSubscribed(true);
      setEmail('');
    } else {
      toast.error('Please enter a valid email address.');
    }
  };

  return (
    <div className="app-container">
      <Toaster position="top-right" richColors />
      <div className="background-overflow">
        <div className="bg-blob-1" />
        <div className="bg-blob-2" />
      </div>

      <nav className="navbar">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="logo-section"
        >
          <div className="logo-icon">A</div>
          <span className="logo-text">AnuNextGen</span>
        </motion.div>
      </nav>

      <main className="hero-section">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="hero-content"
        >
          <div className="badge">
            <Timer size={14} className="mr-2" />
            <span>COMING SOON</span>
          </div>
          
          <h1 className="hero-title">
            The Next Generation of <br />
            <span className="text-gradient">Developer Intelligence</span>
          </h1>
          
          <p className="hero-subtitle">
            AnuNextGen is redefining the software development lifecycle with AI-driven insights, 
            seamless integrations, and high-fidelity collaboration tools.
          </p>

          <CountdownTimer />

          <div className="action-container">
            {!isSubscribed ? (
              <form onSubmit={handleSubmit} className="subscribe-bar">
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input-unified"
                />
                <button type="submit" className="glass-button-unified">
                  Get Early Access
                  <ChevronRight size={18} className="ml-1" />
                </button>
              </form>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="success-message"
              >
                <Check size={20} className="mr-2" />
                <span>You're on the list!</span>
              </motion.div>
            )}
          </div>
        </motion.div>
      </main>

      <footer className="footer">
        <div className="footer-links">
          <a href="#" className="social-link"><Github size={20} /></a>
          <a href="#" className="social-link"><Twitter size={20} /></a>
          <a href="#" className="social-link"><Linkedin size={20} /></a>
        </div>
        <p className="copyright">© 2026 AnuNextGen. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
