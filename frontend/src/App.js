import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Background from "./components/Background";
import Header from "./components/Header";
import Equipo from "./pages/Equipo";
import Contacto from "./pages/Contacto";
import Home from "./pages/Home";
import "./styles.css";
export default function App() {
    return (_jsxs(BrowserRouter, { children: [_jsx(Background, {}), _jsxs("div", { className: "app-content", children: [_jsx(Header, {}), _jsx("main", { className: "page", children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Home, {}) }), _jsx(Route, { path: "/equipo", element: _jsx(Equipo, {}) }), _jsx(Route, { path: "/contacto", element: _jsx(Contacto, {}) })] }) })] })] }));
}
