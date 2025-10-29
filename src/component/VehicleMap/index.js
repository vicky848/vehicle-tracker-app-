import { useState, useEffect } from 'react';
import AnimatedMaker from "../AnimatedMaker";
import { MapContainer, TileLayer,  Polyline,  useMap, } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './index.css';



// fuction to calculate speed 


function calculateSpeedKmH(index, data){

 if(index === 0 || data.length < 2) return 0;
  
 const prev = data[index -1];
 const curr = data[index];
  const dLat = curr.lat - prev.lat;
  const dLon = curr.lng - prev.lng;
  const distanceKm = Math.sqrt(dLat * dLat + dLon * dLon) * 111.32;
  const timeDiffHrs =
    (new Date(curr.timestamp) - new Date(prev.timestamp)) / (1000 * 60 * 60);
  return timeDiffHrs > 0 ? (distanceKm / timeDiffHrs).toFixed(2) : 0;



}


function AutoFollow({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.panTo([position.lat, position.lng]);
    }
  }, [position, map]);
  return null;
}





function VehicleMap() {
  const [routeData, setRouteData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false)

  const INITIAL_CENTER = [17.385044, 78.486671];

//   load dummy route data 



    useEffect(() => {
        const loadData = async () => {
            try {
                // Fetching from the public directory
                const response = await fetch('/dummy-route.json');
                const data = await response.json();

                // Transform data into Leaflet/React-Leaflet format: [lat, lng]
                setRouteData(data.map(p => ({
                    lat: p.latitude,
                    lng: p.longitude,
                    timestamp: p.timestamp
                })).reverse()
              )

            } catch (error) {
                console.error("Error loading route data:", error);
            }
        };
        loadData();
    }, []);


// movement simulation logic

useEffect(() => {
  let interValid; 

if(isPlaying && routeData.length > 0  && currentIndex < routeData.length - 1)
    interValid = setInterval(() => {

        setCurrentIndex((prevIndex) => prevIndex + 1)
        
    }, 2000);


return () => clearInterval(interValid);

}, [isPlaying, currentIndex, routeData])



  const vehicleIcon = L.divIcon({
  className: "vehicle-icon",
  html: '<span class="car-emoji">🚗</span>',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});



  // Only set currentPosition if routeData has elements
  const currentPosition =
    routeData.length > 0 ? routeData[currentIndex] : null;



   

  

//toggle


  const togglePlay = () => setIsPlaying(!isPlaying);
  const resetSimulation = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };



 
  return (
    <div className="main-container">
      {/* map section */}

      <MapContainer
        center={INITIAL_CENTER}
        zoom={17}
        scrollWheelZoom={true}
        className="map-container"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Draw route only if data available */}
            {routeData.length > 0 && (
                    <Polyline
                       pathOptions={{ color: "red", weight: 5, opacity: 0.8 }}
                     positions={routeData.slice(0, currentIndex + 1).map((p) => [p.lat, p.lng])}
                                />
                    )}

        {/* Render marker only if currentPosition exists */}
        {currentPosition && (
            <AnimatedMaker
            position={[currentPosition.lat, currentPosition.lng]}
            icon={vehicleIcon}
             duration={2000}
                  />
             )}
         {currentPosition && <AutoFollow position={currentPosition} />}
      </MapContainer>


      <div className='card'>
        <h6>vehicle Controls</h6>
        <div className="button-group">
          <button
            onClick={togglePlay}
            className={`control-btn ${isPlaying ? "pause" : "play"}`}
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button onClick={resetSimulation} className="control-btn reset">
            Reset
          </button>
        </div>
      {/* vehicle metadata */}

        {currentPosition && (
            <div className='vehicle-info'>
                <p>
                  <strong>Latitude:</strong>

                   {currentPosition.lat.toFixed(6)}


                </p>

                 <p>
                  <strong>Longitude:</strong>

                   {currentPosition.lng.toFixed(6)}
                   

                </p>

                 <p>
              <strong>Timestamp:</strong>
              {new Date(currentPosition.timestamp).toLocaleTimeString()}
            </p>
            <p>
              <strong>Speed:</strong>
              {calculateSpeedKmH(currentIndex, routeData)} km/h
            </p>

            </div>
        )}



      </div>




    </div>
  );
}

export default VehicleMap;
