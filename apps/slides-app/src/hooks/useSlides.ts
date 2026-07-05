import { useEffect, useCallback, useRef } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { useSlidesStore, Slide, SlideElement } from '../store/slidesStore';

export const useSlides = (presentationId: string) => {
  const { setSlides, slides, activeSlideId, setActiveSlideId } = useSlidesStore();
  const ydocRef = useRef<Y.Doc>(new Y.Doc());
  const providerRef = useRef<WebsocketProvider | null>(null);

  useEffect(() => {
    const ydoc = ydocRef.current;
    const provider = new WebsocketProvider(
      'ws://localhost:8089/ws/presentations',
      presentationId,
      ydoc
    );
    providerRef.current = provider;

    const ySlides = ydoc.getArray<Y.Map<any>>('slides');

    const updateStore = () => {
      const plainSlides: Slide[] = ySlides.toArray().map((ySlide) => {
        const slideData = ySlide.toJSON();
        return {
          id: slideData.id,
          background: slideData.background || { type: 'color', value: '#ffffff' },
          elements: slideData.elements || [],
          notes: slideData.notes || ''
        };
      });
      setSlides(plainSlides);
      if (plainSlides.length > 0 && !activeSlideId) {
        setActiveSlideId(plainSlides[0].id);
      }
    };

    ySlides.observeDeep(updateStore);
    
    provider.on('sync', (isSynced: boolean) => {
      if (isSynced && ySlides.length === 0) {
        // Initialize with default slide if empty
        const firstSlide = new Y.Map();
        firstSlide.set('id', 'slide-' + Math.random().toString(36).substr(2, 9));
        firstSlide.set('background', { type: 'color', value: '#ffffff' });
        firstSlide.set('elements', []);
        firstSlide.set('notes', '');
        ySlides.push([firstSlide]);
      }
      updateStore();
    });

    return () => {
      provider.destroy();
      // ydoc.destroy(); // keep ref Alive but provider cleanup
    };
  }, [presentationId, setSlides, setActiveSlideId]);

  const addSlide = useCallback(() => {
    const ySlides = ydocRef.current.getArray<Y.Map<any>>('slides');
    const newSlide = new Y.Map();
    newSlide.set('id', 'slide-' + Math.random().toString(36).substr(2, 9));
    newSlide.set('background', { type: 'color', value: '#ffffff' });
    newSlide.set('elements', []);
    newSlide.set('notes', '');
    ySlides.push([newSlide]);
  }, []);

  const updateElement = useCallback((slideId: string, elementId: string, updates: Partial<SlideElement>) => {
    const ySlides = ydocRef.current.getArray<Y.Map<any>>('slides');
    const ySlide = ySlides.toArray().find(s => s.get('id') === slideId);
    if (ySlide) {
      const elements = (ySlide.get('elements') || []) as SlideElement[];
      const updatedElements = elements.map(el => el.id === elementId ? { ...el, ...updates } : el);
      ySlide.set('elements', updatedElements);
    }
  }, []);

  const addElement = useCallback((slideId: string, type: SlideElement['type']) => {
    const ySlides = ydocRef.current.getArray<Y.Map<any>>('slides');
    const ySlide = ySlides.toArray().find(s => s.get('id') === slideId);
    if (ySlide) {
      const elements = (ySlide.get('elements') || []) as SlideElement[];
      const newElement: SlideElement = {
        id: 'el-' + Math.random().toString(36).substr(2, 9),
        type,
        x: 100,
        y: 100,
        width: type === 'text' ? 200 : 100,
        height: type === 'text' ? 50 : 100,
        fill: '#3b82f6',
        content: type === 'text' ? 'New Text' : '',
      };
      ySlide.set('elements', [...elements, newElement]);
    }
  }, []);

  return { addSlide, updateElement, addElement };
};
