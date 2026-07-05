import React, { useState, useEffect } from 'react';
import { useSlidesStore } from '../store/slidesStore';
import { useSlides } from '../hooks/useSlides';
import SceneGraphRenderer from '../components/SceneGraphRenderer';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';

const PresenterPage = ({ presentationId = 'demo-slides' }) => {
  const { slides, activeSlideId, setActiveSlideId } = useSlidesStore();
  useSlides(presentationId); // Keep synced
  
  const currentIndex = slides.findIndex(s => s.id === activeSlideId);
  const activeSlide = slides[currentIndex] || null;

  const nextSlide = () => {
    if (currentIndex < slides.length - 1) {
      setActiveSlideId(slides[currentIndex + 1].id);
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      setActiveSlideId(slides[currentIndex - 1].id);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Escape') window.close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, slides]);

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        {activeSlide && (
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full flex items-center justify-center"
            style={{ backgroundColor: activeSlide.background.type === 'color' ? activeSlide.background.value : '#000' }}
          >
            <svg
              viewBox="0 0 1920 1080"
              className="w-full h-full max-h-screen max-w-[177.77vh] shadow-2xl"
            >
              <SceneGraphRenderer 
                elements={activeSlide.elements} 
                selectedElementIds={[]} // No selection in presenter mode
                onElementClick={() => {}}
              />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 px-8 py-4 bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 opacity-0 hover:opacity-100 transition-opacity">
        <button onClick={prevSlide} className="p-2 text-white/60 hover:text-white transition-colors">
          <ChevronLeft size={24} />
        </button>
        <span className="text-white/80 font-bold text-sm tracking-widest uppercase">
          {currentIndex + 1} / {slides.length}
        </span>
        <button onClick={nextSlide} className="p-2 text-white/60 hover:text-white transition-colors">
          <ChevronRight size={24} />
        </button>
        <div className="w-[1px] h-6 bg-white/10 mx-2" />
        <button onClick={() => window.close()} className="p-2 text-white/60 hover:text-red-400 transition-colors">
          <X size={20} />
        </button>
      </div>
    </div>
  );
};

export default PresenterPage;
