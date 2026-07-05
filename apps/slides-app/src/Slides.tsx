import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SlidesEditor from './components/SlidesEditor';
import PresenterPage from './pages/PresenterPage';
import './index.css';

const Slides = () => {
  return (
    <Router basename="/slides">
      <Routes>
        <Route path="/" element={<SlidesEditor presentationId="demo-slides" />} />
        <Route path="/present" element={<PresenterPage presentationId="demo-slides" />} />
      </Routes>
    </Router>
  );
};

export default Slides;
