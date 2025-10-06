import { jsx as _jsx } from "react/jsx-runtime";
import './CoriCME.css';
// Asigna la interfaz a las props del componente
const CoriCME = ({ isActive }) => {
    return (_jsx("div", { className: `cori-cme-container ${isActive ? 'active' : ''}`, children: _jsx("div", { className: "cori-cme-wave" }) }));
};
export default CoriCME;
