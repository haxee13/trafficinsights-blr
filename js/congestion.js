window.TI = window.TI || {};

TI.Congestion = (function() {
  let mapRef = null;
  let heatLayer = null;
  let circleGroup = null;

  return {
    init: function(map) {
      mapRef = map;
      heatLayer = L.heatLayer([], {
        radius: 35,
        blur: 25,
        maxZoom: 15,
        max: 1.0,
        gradient: { 0.2: '#00e676', 0.5: '#ffab00', 0.8: '#ff5252', 1.0: '#d50000' }
      }).addTo(mapRef);

      circleGroup = L.layerGroup().addTo(mapRef);
    },
    update: function(hotspots) {
      if (!mapRef || !heatLayer || !circleGroup) return;

      const heatData = [];
      circleGroup.clearLayers();

      hotspots.forEach(h => {
        heatData.push([h.lat, h.lng, h.currentIntensity]);
        
        for (let i = 0; i < 6; i++) {
          const angle = Math.random() * Math.PI * 2;
          const r = Math.random() * h.radius / 111000;
          const lat = h.lat + r * Math.cos(angle);
          const lng = h.lng + r * Math.sin(angle);
          heatData.push([lat, lng, h.currentIntensity * 0.8]);
        }

        const color = TI.Utils.severityHex(h.severity);
        const speed = Math.round((1 - h.currentIntensity) * 45 + 5);
        
        const circle = L.circle([h.lat, h.lng], {
          radius: h.radius,
          color: color,
          weight: 1.5,
          opacity: 0.5,
          fillColor: color,
          fillOpacity: 0.06
        });

        const popupHtml = `
          <div class="popup-title">${h.name}</div>
          <div class="popup-row"><span class="popup-label">Severity</span><span class="popup-value badge badge-severity-${h.severity}">${h.severity.toUpperCase()}</span></div>
          <div class="popup-row"><span class="popup-label">Density</span><span class="popup-value">${Math.round(h.currentIntensity * 100)}%</span></div>
          <div class="popup-row"><span class="popup-label">Est. Speed</span><span class="popup-value">${speed} km/h</span></div>
        `;

        circle.bindPopup(popupHtml);
        circle.addTo(circleGroup);
      });

      heatLayer.setLatLngs(heatData);
    },
    destroy: function() {
      if (mapRef) {
        if (heatLayer) mapRef.removeLayer(heatLayer);
        if (circleGroup) mapRef.removeLayer(circleGroup);
      }
    }
  };
})();
