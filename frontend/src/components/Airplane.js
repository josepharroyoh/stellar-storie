import { jsx as _jsx } from "react/jsx-runtime";
import './Airplane.css';
const Airplane = () => {
    return (_jsx("div", { className: "airplane-container", children: _jsx("img", { src: "/avion.png", alt: "Airplane", className: "airplane-model" }) }));
};
export default Airplane;
