import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Asigna la interfaz a las props del componente
const StoryPanel = ({ panelNumber, visual, text }) => {
    return (_jsxs("div", { className: "story-panel", children: [_jsx("div", { className: "panel-visual", children: visual }), _jsx("div", { className: "panel-text", dangerouslySetInnerHTML: { __html: text } })] }));
};
export default StoryPanel;
