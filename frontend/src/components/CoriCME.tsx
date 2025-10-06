// src/components/CoriCME.tsx

import React from 'react';
import './CoriCME.css';

// Define la interfaz para las props
interface CoriCMEProps {
  isActive: boolean;
}

// Asigna la interfaz a las props del componente
const CoriCME: React.FC<CoriCMEProps> = ({ isActive }) => {
  return (
    <div className={`cori-cme-container ${isActive ? 'active' : ''}`}>
      <div className="cori-cme-wave"></div>
    </div>
  );
};

export default CoriCME;