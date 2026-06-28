window.TI = window.TI || {};

TI.Routes = (function() {
  let mapRef = null;
  let routeGroup = null;

  return {
    init: function(map) {
      mapRef = map;
      routeGroup = L.layerGroup().addTo(mapRef);
    },
    update: function(routes) {
      if (!mapRef || !routeGroup) return;
      routeGroup.clearLayers();

      routes.forEach((route, index) => {
        const isOptimal = index === 0;
        
        const polyline = L.polyline(route.points, {
          color: route.color,
          weight: isOptimal ? 6 : 4,
          opacity: isOptimal ? 0.9 : 0.5,
          dashArray: isOptimal ? null : '10, 10'
        });

        polyline.bindTooltip(`${route.name} (${route.currentTime} min)`, {
          permanent: false,
          direction: 'top',
          className: 'route-tooltip'
        });

        if (isOptimal) {
          const midPointIndex = Math.floor(route.points.length / 2);
          const midPoint = route.points[midPointIndex];
          
          const badgeIcon = L.divIcon({
            className: 'custom-route-badge',
            html: `<div class="route-badge-inner" style="background: ${route.color}">${route.currentTime} min</div>`,
            iconSize: [60, 24],
            iconAnchor: [30, 12]
          });
          
          L.marker(midPoint, { icon: badgeIcon }).addTo(routeGroup);
        }

        polyline.addTo(routeGroup);
      });
    },
    renderList: function(container, routes) {
      if (!container) return;
      container.innerHTML = '';
      
      if (routes.length === 0) return;

      const optimalTime = routes[0].currentTime;

      routes.forEach((route, index) => {
        const isOptimal = index === 0;
        const diff = route.currentTime - optimalTime;
        
        const card = document.createElement('div');
        card.className = `route-card ${isOptimal ? 'active' : ''}`;
        card.style.borderColor = isOptimal ? route.color : 'var(--border-glass)';
        
        let savingsHtml = '';
        if (isOptimal && routes.length > 1) {
          const saveMins = routes[1].currentTime - optimalTime;
          savingsHtml = `<span class="route-savings positive">Saves ${saveMins} min</span>`;
        } else if (!isOptimal) {
          savingsHtml = `<span class="route-savings negative">+${diff} min</span>`;
        }

        const congRatio = route.currentTime / route.baseTime;
        const congWidth = Math.min(100, Math.max(10, (congRatio - 0.8) * 200));

        card.innerHTML = `
          <div class="route-card-header">
            <span class="route-name">${route.name}</span>
            ${isOptimal ? '<span class="route-recommended">Recommended</span>' : ''}
          </div>
          <div class="route-time" style="color: ${route.color}">${route.currentTime} min</div>
          <div class="route-meta">
            <div class="route-meta-item">📏 ${route.distance} km</div>
            <div class="route-meta-item">${savingsHtml}</div>
          </div>
          <div class="route-congestion-bar" style="width: ${congWidth}%; background: ${route.color};"></div>
        `;
        
        card.addEventListener('click', () => {
          document.querySelectorAll('.route-card').forEach(c => c.classList.remove('active'));
          card.classList.add('active');
          card.style.borderColor = route.color;
          
          TI.Map.fitBounds(L.polyline(route.points).getBounds());
        });
        
        container.appendChild(card);
      });
    },
    destroy: function() {
      if (mapRef && routeGroup) mapRef.removeLayer(routeGroup);
    }
  };
})();
