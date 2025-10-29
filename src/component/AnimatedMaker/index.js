import { useEffect , useRef} from "react";
import { Marker, useMap } from "react-leaflet";
import L from "leaflet";


function AnimatedMaker({position, icon, duration = 2000}){

 const markerRef = useRef(null);
  const map = useMap();


  useEffect(() => {
   if (markerRef.current && position) {
      const marker = markerRef.current;
      const startLatLng = marker.getLatLng();
      const endLatLng = L.latLng(position);




       if (!startLatLng.lat || !startLatLng.lng) {
        marker.setLatLng(endLatLng);
        return;
      }

      const startTime = performance.now();

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(1, elapsed / duration);



          const lat =
          startLatLng.lat + (endLatLng.lat - startLatLng.lat) * progress;
        const lng =
          startLatLng.lng + (endLatLng.lng - startLatLng.lng) * progress;

        marker.setLatLng([lat, lng]);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          marker.setLatLng(endLatLng);
        }
      };

      requestAnimationFrame(animate);
      map.panTo(endLatLng, { animate: true, duration: 1 });
    }
  
   
  }, [position, duration, map])
  
 return <Marker ref={markerRef} position={position} icon={icon} />;

}





export default AnimatedMaker
