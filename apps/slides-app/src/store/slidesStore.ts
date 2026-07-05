import { create } from 'zustand';

export interface SlideElement {
  id: string;
  type: 'text' | 'rect' | 'circle' | 'image' | 'video';
  x: number;
  y: number;
  width: number;
  height: number;
  content?: string;
  fill?: string;
  stroke?: string;
  opacity?: number;
  fontSize?: number;
  fontWeight?: string;
  textAlign?: 'left' | 'center' | 'right';
}

export interface Slide {
  id: string;
  background: {
    type: 'color' | 'image' | 'video';
    value: string;
  };
  elements: SlideElement[];
  notes?: string;
}

interface SlidesState {
  slides: Slide[];
  activeSlideId: string | null;
  selectedElementIds: string[];
  scale: number;
  
  setSlides: (slides: Slide[]) => void;
  setActiveSlideId: (id: string | null) => void;
  setSelectedElementIds: (ids: string[]) => void;
  setScale: (scale: number) => void;
  
  updateElement: (slideId: string, elementId: string, updates: Partial<SlideElement>) => void;
}

export const useSlidesStore = create<SlidesState>((set) => ({
  slides: [],
  activeSlideId: null,
  selectedElementIds: [],
  scale: 1,
  
  setSlides: (slides) => set({ slides }),
  setActiveSlideId: (activeSlideId) => set({ activeSlideId }),
  setSelectedElementIds: (selectedElementIds) => set({ selectedElementIds }),
  setScale: (scale) => set({ scale }),
  
  updateElement: (slideId, elementId, updates) => set((state) => ({
    slides: state.slides.map((s) => 
      s.id === slideId 
        ? { ...s, elements: s.elements.map((el) => el.id === elementId ? { ...el, ...updates } : el) }
        : s
    )
  }))
}));
