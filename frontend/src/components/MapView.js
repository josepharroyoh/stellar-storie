import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
export default function MapView({ stations }) {
    return (_jsxs(MapContainer, { center: [20, -100], zoom: 5, style: { height: '520px', width: '100%' }, children: [_jsx(TileLayer, { url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" }), stations.map(s => (_jsx(Marker, { position: [s.lat, s.lon], children: _jsxs(Popup, { children: [_jsx("strong", { children: s.name }), _jsx("br", {}), "\u00DAltimo: ", s.value, " \u2014 Pred: ", s.pred ?? '—'] }) }, s.id)))] }));
}
