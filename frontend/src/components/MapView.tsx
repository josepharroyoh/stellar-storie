import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Station } from '../types';

export default function MapView({ stations }: { stations: Station[] }) {
  return (
    <MapContainer center={[20, -100]} zoom={5} style={{height:'520px', width:'100%'}}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {stations.map(s => (
        <Marker key={s.id} position={[s.lat, s.lon]}>
          <Popup>
            <strong>{s.name}</strong><br/>
            Último: {s.value} — Pred: {s.pred ?? '—'}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
