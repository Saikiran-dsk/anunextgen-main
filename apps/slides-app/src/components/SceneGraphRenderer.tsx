import React from 'react';
import { SlideElement } from '../store/slidesStore';

interface SceneGraphRendererProps {
  elements: SlideElement[];
  selectedElementIds: string[];
  onElementClick: (id: string, e: React.MouseEvent) => void;
}

const SceneGraphRenderer = ({ elements, selectedElementIds, onElementClick }: SceneGraphRendererProps) => {
  return (
    <g className="scene-graph">
      {elements.map((el) => {
        const isSelected = selectedElementIds.includes(el.id);
        
        return (
          <g 
            key={el.id} 
            transform={`translate(${el.x}, ${el.y})`}
            onClick={(e) => onElementClick(el.id, e)}
            className="cursor-pointer group"
          >
            {el.type === 'rect' && (
              <rect
                width={el.width}
                height={el.height}
                fill={el.fill}
                stroke={isSelected ? '#3b82f6' : 'transparent'}
                strokeWidth={2}
                opacity={el.opacity ?? 1}
              />
            )}
            
            {el.type === 'circle' && (
              <ellipse
                cx={el.width / 2}
                cy={el.height / 2}
                rx={el.width / 2}
                ry={el.height / 2}
                fill={el.fill}
                stroke={isSelected ? '#3b82f6' : 'transparent'}
                strokeWidth={2}
                opacity={el.opacity ?? 1}
              />
            )}
            
            {el.type === 'text' && (
              <text
                x={0}
                y={el.height / 2}
                dominantBaseline="middle"
                fontSize={el.fontSize ?? 24}
                fontWeight={el.fontWeight ?? 'normal'}
                fill={el.fill ?? '#000000'}
                opacity={el.opacity ?? 1}
                width={el.width}
                className="select-none"
              >
                {el.content}
              </text>
            )}

            {isSelected && (
              <rect
                x={-4}
                y={-4}
                width={el.width + 8}
                height={el.height + 8}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={1}
                strokeDasharray="4 2"
              />
            )}
          </g>
        );
      })}
    </g>
  );
};

export default SceneGraphRenderer;
