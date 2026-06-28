window.TI = window.TI || {};

TI.Incidents = (function() {
  let mapRef = null;
  let markerGroup = null;

  return {
    init: function(map) {
      mapRef = map;
      markerGroup = L.layerGroup().addTo(mapRef);
    },
    update: function(incidents) {
      if (!mapRef || !markerGroup) return;
      markerGroup.clearLayers();

      incidents.forEach(inc => {
        const iconHtml = `<div class="incident-marker-icon ${inc.type}">${TI.Utils.incidentIcon(inc.type)}</div>`;
        const divIcon = L.divIcon({
          className: 'incident-marker',
          html: iconHtml,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });

        const marker = L.marker([inc.lat, inc.lng], { icon: divIcon });
        
        const popupHtml = `
          <div style="margin-bottom: 8px;"><span class="badge badge-${inc.type}">${TI.Utils.incidentLabel(inc.type)}</span></div>
          <div class="popup-title">${inc.title}</div>
          <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 8px;">${inc.description}</div>
          <div class="popup-row"><span class="popup-label">Location</span><span class="popup-value">${inc.location}</span></div>
          <div class="popup-row"><span class="popup-label">Started</span><span class="popup-value">${TI.Utils.timeAgo(inc.startTime)}</span></div>
          <div class="popup-row"><span class="popup-label">Clearance</span><span class="popup-value">${inc.estimatedClearance}</span></div>
        `;
        
        marker.bindPopup(popupHtml);
        marker.addTo(markerGroup);
      });
    },
    renderFeed: function(container, incidents) {
      if (!container) return;
      container.innerHTML = '';
      
      if (incidents.length === 0) {
        container.innerHTML = '<div class="empty-state">Monitoring traffic...</div>';
        return;
      }

      const displayList = incidents.slice(0, 15);
      
      displayList.forEach(inc => {
        const item = TI.Utils.createElement('div', `alert-item severity-${inc.severity}`);
        const iconDiv = TI.Utils.createElement('div', 'alert-icon', TI.Utils.incidentIcon(inc.type));
        
        const contentDiv = TI.Utils.createElement('div', 'alert-content');
        contentDiv.appendChild(TI.Utils.createElement('div', 'alert-title', inc.title));
        contentDiv.appendChild(TI.Utils.createElement('div', 'alert-message', inc.location));
        
        const metaDiv = TI.Utils.createElement('div', 'alert-meta');
        metaDiv.appendChild(TI.Utils.createElement('span', '', TI.Utils.incidentLabel(inc.type)));
        metaDiv.appendChild(TI.Utils.createElement('span', '', TI.Utils.timeAgo(inc.startTime)));
        contentDiv.appendChild(metaDiv);
        
        item.appendChild(iconDiv);
        item.appendChild(contentDiv);
        
        item.addEventListener('click', () => {
          TI.Map.panTo(inc.lat, inc.lng, 15);
        });
        
        container.appendChild(item);
      });
    },
    renderTable: function(container, incidents, filter) {
      if (!container) return;
      container.innerHTML = '';
      
      let filtered = incidents;
      if (filter && filter !== 'all') {
        filtered = incidents.filter(i => i.type === filter);
      }
      
      filtered.forEach(inc => {
        const tr = document.createElement('tr');
        
        const tdType = document.createElement('td');
        tdType.innerHTML = `<span class="badge badge-${inc.type}">${TI.Utils.incidentLabel(inc.type)}</span>`;
        tr.appendChild(tdType);
        
        const tdLoc = document.createElement('td');
        tdLoc.textContent = inc.location;
        tr.appendChild(tdLoc);
        
        const tdSev = document.createElement('td');
        tdSev.innerHTML = `<span class="badge badge-severity-${inc.severity}">${inc.severity.toUpperCase()}</span>`;
        tr.appendChild(tdSev);
        
        const tdTime = document.createElement('td');
        tdTime.textContent = TI.Utils.timeAgo(inc.startTime);
        tr.appendChild(tdTime);
        
        tr.addEventListener('click', () => {
          TI.Map.panTo(inc.lat, inc.lng, 15);
        });
        
        container.appendChild(tr);
      });
    },
    destroy: function() {
      if (mapRef && markerGroup) mapRef.removeLayer(markerGroup);
    }
  };
})();
