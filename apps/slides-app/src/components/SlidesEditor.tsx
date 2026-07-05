import React from 'react';
import { useSlides } from '../hooks/useSlides';
import { useSlidesStore } from '../store/slidesStore';
import Toolbar from './Toolbar';
import SlidesSidebar from './SlidesSidebar';
import Stage from './Stage';
import ElementInspector from './ElementInspector';

const SlidesEditor = ({ presentationId = 'default-presentation' }) => {
  const { slides, activeSlideId, selectedElementIds } = useSlidesStore();
  const { addSlide, addElement, updateElement } = useSlides(presentationId);

  const activeSlide = slides.find(s => s.id === activeSlideId) || null;
  const selectedElement = activeSlide?.elements.find(el => selectedElementIds.includes(el.id)) || null;

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 overflow-hidden">
      {/* Top Navigation / Toolbar */}
      <Toolbar onAddElement={(type) => activeSlideId && addElement(activeSlideId, type)} />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Slides List */}
        <SlidesSidebar 
          slides={slides} 
          onAddSlide={addSlide} 
        />

        {/* Main Canvas Stage */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          {activeSlide ? (
            <Stage 
              slideId={activeSlide.id} 
              elements={activeSlide.elements}
              onUpdateElement={(elId, updates) => updateElement(activeSlide.id, elId, updates)}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center bg-slate-50">
              <div className="text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                  <div className="w-10 h-10 bg-slate-200 rounded-lg" />
                </div>
                <h2 className="text-xl font-bold text-slate-400">Loading your presentation...</h2>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Element Inspector */}
        <ElementInspector 
          selectedElement={selectedElement}
          onUpdateElement={(elId, updates) => activeSlideId && updateElement(activeSlideId, elId, updates)}
        />
      </div>
    </div>
  );
};

export default SlidesEditor;
