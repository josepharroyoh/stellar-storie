import { jsx as _jsx } from "react/jsx-runtime";
import './ISS.css';
const ISS = () => {
    return (_jsx("div", { className: "iss-container", children: _jsx("img", { src: "/ISS.png", alt: "International Space Station", className: "iss-model" }) }));
};
export default ISS;
