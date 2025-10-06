// src/components/Airplane.tsx
import React from 'react';
import './Airplane.css';

const Airplane = () => {
  return (
    <div className="airplane-container">
      {/* Solo usa la ruta absoluta desde public */}
      <img src="/avion.png" alt="Airplane" className="airplane-model" />
    </div>
  );
};

export default Airplane;
