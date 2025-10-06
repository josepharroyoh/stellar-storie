import { useEffect, useState } from 'react';
export function useStations() {
    const [stations, setStations] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        async function load() {
            try {
                const res = await fetch('/api/stations'); // Vite proxy en dev, nginx en prod
                const data = await res.json();
                setStations(data);
            }
            catch (err) {
                console.error(err);
            }
            finally {
                setLoading(false);
            }
        }
        load();
    }, []);
    return { stations, loading };
}
