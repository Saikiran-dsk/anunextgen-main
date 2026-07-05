import React, { useRef, useState, useEffect } from 'react';
import { useApiClientStore } from '../../store/apiClientStore';
import { X, Plus, ChevronLeft, ChevronRight } from 'lucide-react';

export default function TabBar() {
  const { tabs, activeTabId, setActiveTab, closeTab, addTab } = useApiClientStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [tabs]);

  const scrollBy = (amount: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (activeTabId && scrollRef.current) {
      const activeEl = scrollRef.current.querySelector(`.pro-tab.active`);
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }
  }, [activeTabId]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface-0)', borderBottom: '1px solid var(--border)', position: 'relative' }}>
      {/* Scroll Left Button */}
      {showLeftArrow && (
        <button 
          onClick={() => scrollBy(-200)}
          style={{ position: 'absolute', left: 0, zIndex: 10, height: '100%', width: 28, background: 'linear-gradient(to right, var(--surface-0), transparent)', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
        >
          <ChevronLeft size={16} />
        </button>
      )}

      <div
        ref={scrollRef}
        onScroll={checkScroll}
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: 1,
          overflowX: 'auto',
          overflowY: 'hidden',
          flexShrink: 1,
          height: 40,
          paddingLeft: showLeftArrow ? 32 : 8,
          position: 'relative'
        }}
        className="hide-scrollbar"
      >
        <style>{`.hide-scrollbar::-webkit-scrollbar{display:none}`}</style>

        {/* Tabs */}
        {tabs.map(tab => (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pro-tab ${activeTabId === tab.id ? 'active' : ''}`}
            style={{ 
              height: 40, 
              padding: '0 12px',
              borderRight: '1px solid var(--border)',
              gap: 8,
              cursor: 'pointer',
              minWidth: 160,
              maxWidth: 180,
              flexShrink: 0,
              flexGrow: 0,
              borderBottom: activeTabId === tab.id ? `2px solid var(--method-${tab.request.method.toLowerCase()})` : '2px solid transparent'
            }}
          >
            <span className={`method-badge badge-${tab.request.method}`} style={{ fontSize: 9 }}>
              {tab.request.method}
            </span>
            <span style={{ 
              flex: 1,
              overflow: 'hidden', 
              textOverflow: 'ellipsis', 
              whiteSpace: 'nowrap',
              fontSize: 12
            }}>
              {tab.name || 'Untitled Request'}
            </span>
            {tab.isDirty && <span style={{ color: 'var(--primary)', fontSize: 8 }}>●</span>}
            <div
              onClick={e => { e.stopPropagation(); closeTab(tab.id); }}
              className="mode-icon"
              style={{ display: 'flex', alignItems: 'center', opacity: 0.4 }}
            >
              <X size={12} />
            </div>
          </div>
        ))}
      </div>

      {/* Static New Tab Button - Always visible */}
      <button
        onClick={() => addTab()}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 36,
          height: 36,
          background: 'var(--surface-0)',
          border: 'none',
          cursor: 'pointer',
          flexShrink: 0,
          color: 'var(--on-surface-variant)',
          borderLeft: '1px solid var(--border)',
          zIndex: 11,
          marginRight: showRightArrow ? 28 : 0
        }}
      >
        <Plus size={16} className="mode-icon" />
      </button>

      {/* Scroll Right Button */}
      {showRightArrow && (
        <button 
          onClick={() => scrollBy(200)}
          style={{ position: 'absolute', right: 0, zIndex: 10, height: '100%', width: 28, background: 'linear-gradient(to left, var(--surface-0), transparent)', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}
        >
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
}
