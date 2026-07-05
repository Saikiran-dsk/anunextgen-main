import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useSlidesStore, SlideElement } from '../store/slidesStore';
import SceneGraphRenderer from './SceneGraphRenderer';

interface StageProps {
  slideId: string;
  elements: SlideElement[];
  onUpdateElement: (elementId: string, updates: Partial<SlideElement>) => void;
}

const Stage = ({ slideId, elements, onUpdateElement }: StageProps) => {
  const { scale, setScale, selectedElementIds, setSelectedElementIds } = useSlidesStore();
  const [isPanning, setIsPanning] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<SVGSVGElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      setIsPanning(true);
      return;
    }
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setPan((p) => ({ x: p.x + e.movementX, y: p.y + e.movementY }));
    }
    
    if (isDragging && selectedElementIds.length > 0) {
      const elId = selectedElementIds[0];
      const el = elements.find(el => el.id === elId);
      if (el) {
        onUpdateElement(elId, {
          x: el.x + e.movementX / scale,
          y: el.y + e.movementY / scale
        });
      }
    }
  }, [isPanning, isDragging, selectedElementIds, elements, scale, onUpdateElement]);

  const handleMouseUp = () => {
    setIsPanning(false);
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey) {
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      setScale(Math.min(Math.max(scale * delta, 0.1), 5));
    } else {
      setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
    }
  };

  const handleElementClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedElementIds([id]);
    setIsDragging(true);
  };

  return (
    <div 
      ref={containerRef}
      className="relative flex-1 bg-slate-100 overflow-hidden cursor-move"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      style={{ cursor: isPanning ? 'grabbing' : 'auto' }}
    >
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}
      >
        <svg
          ref={stageRef}
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          className="bg-white shadow-2xl pointer-events-auto origin-center transition-transform duration-75"
          style={{ 
            transform: `scale(${scale})`,
            width: 1920 * scale,
            height: 1080 * scale
          }}
          onClick={() => setSelectedElementIds([])}
        >
          <SceneGraphRenderer 
            elements={elements} 
            selectedElementIds={selectedElementIds}
            onElementClick={handleElementClick}
          />
        </svg>
      </div>
      
      {/* Zoom Controls */}
      <div className="absolute bottom-8 right-8 flex items-center gap-4 bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-lg border border-slate-200">
        <button onClick={() => setScale(scale * 0.9)} className="p-2 hover:bg-slate-100 rounded-full font-bold text-slate-600">-</button>
        <span className="text-xs font-bold text-slate-500 w-12 text-center">{Math.round(scale * 100)}%</span>
        <button onClick={() => setScale(scale * 1.1)} className="p-2 hover:bg-slate-100 rounded-full font-bold text-slate-600">+</button>
      </div>
    </div>
  );
};

export default Stage;
