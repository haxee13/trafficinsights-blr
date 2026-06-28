window.TI = window.TI || {};

TI.Map = (function() {
  let map = null;
  return {
    init: function(containerId) {
      map = L.map(containerId, {
        center: [12.9716, 77.5946],
        zoom: 12,
        zoomControl: false,
        attributionControl: true
      });
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 18,
        minZoom: 10
      }).addTo(map);
      
      L.control.zoom({ position: 'topright' }).addTo(map);
      
      const bounds = L.latLngBounds([12.75, 77.40], [13.15, 77.85]);
      map.setMaxBounds(bounds);
      map.on('drag', function() { 
        map.panInsideBounds(bounds, { animate: false }); 
      });
      
      return map;
    },
    getMap: function() { return map; },
    panTo: function(lat, lng, zoom) { 
      map.flyTo([lat, lng], zoom || 14, { duration: 1 }); 
    },
    fitBounds: function(bounds) { 
      map.fitBounds(bounds, { padding: [50, 50] }); 
    },
    invalidateSize: function() { 
      if (map) map.invalidateSize(); 
    }
  };
})();
