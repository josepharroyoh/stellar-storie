// src/components/StoryPanel.tsx

import React from "react";

// Define una interfaz para las props del componente
interface StoryPanelProps {
  panelNumber: number;
  visual: React.ReactNode; // Usa React.ReactNode para tipos de elementos de React.
  text: string;
}

// Asigna la interfaz a las props del componente
const StoryPanel: React.FC<StoryPanelProps> = ({ panelNumber, visual, text }) => {
  return (
    <div className="story-panel">
      <div className="panel-visual">{visual}</div>
      <div 
        className="panel-text"
        dangerouslySetInnerHTML={{ __html: text }} // Esto renderiza HTML
      />
    </div>
  );
};

export default StoryPanel;