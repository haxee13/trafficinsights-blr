window.TI = window.TI || {};

TI.Data = (function() {
  const listeners = { update: [], incident: [], alert: [] };
  let hotspots = [];
  let incidents = [];
  let alerts = [];
  let routes = [];
  let stats = {
    avgSpeed: 0,
    activeIncidents: 0,
    congestionIndex: 0,
    alertsToday: 0,
    monitoredZones: 0
  };
  let intervals = [];

  const HOTSPOT_TEMPLATES = [
    { name: 'Silk Board Junction', lat: 12.9170, lng: 77.6227, baseSeverity: 0.85, radius: 600 },
    { name: 'KR Puram', lat: 13.0012, lng: 77.6968, baseSeverity: 0.70, radius: 500 },
    { name: 'Marathahalli Bridge', lat: 12.9565, lng: 77.7012, baseSeverity: 0.75, radius: 450 },
    { name: 'Hebbal Flyover', lat: 13.0358, lng: 77.5970, baseSeverity: 0.72, radius: 550 },
    { name: 'Whitefield', lat: 12.9698, lng: 77.7500, baseSeverity: 0.65, radius: 500 },
    { name: 'Electronic City', lat: 12.8399, lng: 77.6770, baseSeverity: 0.60, radius: 600 },
    { name: 'Koramangala', lat: 12.9352, lng: 77.6245, baseSeverity: 0.55, radius: 400 },
    { name: 'Yeshwanthpur Circle', lat: 13.0220, lng: 77.5530, baseSeverity: 0.62, radius: 450 },
    { name: 'Indiranagar', lat: 12.9784, lng: 77.6408, baseSeverity: 0.50, radius: 400 },
    { name: 'Majestic', lat: 12.9767, lng: 77.5713, baseSeverity: 0.68, radius: 500 },
    { name: 'Bannerghatta Road', lat: 12.8880, lng: 77.5970, baseSeverity: 0.58, radius: 500 },
    { name: 'Bellandur (ORR)', lat: 12.9250, lng: 77.6760, baseSeverity: 0.78, radius: 550 },
    { name: 'Old Madras Road', lat: 12.9930, lng: 77.6560, baseSeverity: 0.52, radius: 400 },
    { name: 'Hosur Road', lat: 12.8950, lng: 77.6350, baseSeverity: 0.63, radius: 450 },
    { name: 'Jayanagar 4th Block', lat: 12.9250, lng: 77.5830, baseSeverity: 0.45, radius: 350 }
  ];

  const INCIDENT_POOL = [
    { type: 'accident', title: 'Multi-vehicle pile-up on ORR near Bellandur', location: 'Outer Ring Road near Bellandur', lat: 12.926, lng: 77.676, severity: 'heavy', description: 'Three vehicles involved in a rear-end collision.', estimatedClearance: '~2 hrs' },
    { type: 'accident', title: 'Two-wheeler collision at Silk Board junction', location: 'Silk Board Junction', lat: 12.917, lng: 77.623, severity: 'heavy', description: 'Minor collision blocking left lane.', estimatedClearance: '~45 min' },
    { type: 'accident', title: 'Bus accident on Hosur Road near Madiwala', location: 'Hosur Road, Madiwala', lat: 12.922, lng: 77.618, severity: 'moderate', description: 'BMTC bus broken down.', estimatedClearance: '~1 hr' },
    { type: 'accident', title: 'Truck overturned on Old Madras Road', location: 'Old Madras Road', lat: 12.993, lng: 77.656, severity: 'heavy', description: 'Goods carrier overturned, massive jam.', estimatedClearance: '~3 hrs' },
    { type: 'accident', title: 'Car collision at Hebbal flyover ramp', location: 'Hebbal Flyover', lat: 13.036, lng: 77.597, severity: 'moderate', description: 'Rear-end collision on ascent.', estimatedClearance: '~1 hr' },
    { type: 'accident', title: 'Auto-rickshaw accident near Majestic bus stand', location: 'Majestic Bus Stand', lat: 12.977, lng: 77.571, severity: 'light', description: 'Minor scrape, arguing drivers.', estimatedClearance: '~30 min' },
    { type: 'accident', title: 'Vehicle pile-up at Marathahalli bridge', location: 'Marathahalli Bridge', lat: 12.956, lng: 77.701, severity: 'heavy', description: 'Traffic at standstill due to multi-car crash.', estimatedClearance: '~2 hrs' },
    { type: 'accident', title: 'Collision on Bannerghatta Road near Meenakshi Temple', location: 'Bannerghatta Road', lat: 12.875, lng: 77.595, severity: 'moderate', description: 'Two cars collided near mall entrance.', estimatedClearance: '~1 hr' },
    
    { type: 'roadwork', title: 'Namma Metro Phase 2 construction at Whitefield', location: 'Whitefield Main Road', lat: 12.970, lng: 77.749, severity: 'heavy', description: 'Pier construction ongoing.', estimatedClearance: 'Ongoing' },
    { type: 'roadwork', title: 'Road resurfacing on Outer Ring Road', location: 'ORR near HSR', lat: 12.912, lng: 77.644, severity: 'moderate', description: 'Left lane closed for asphalting.', estimatedClearance: '~4 hrs' },
    { type: 'roadwork', title: 'Flyover construction near Yeshwanthpur', location: 'Yeshwanthpur Circle', lat: 13.022, lng: 77.553, severity: 'heavy', description: 'Girder launch in progress.', estimatedClearance: 'Ongoing' },
    { type: 'roadwork', title: 'Water pipeline repair at Koramangala 5th Block', location: 'Koramangala 5th Block', lat: 12.934, lng: 77.625, severity: 'moderate', description: 'BWSSB digging up road.', estimatedClearance: '~2 hrs' },
    { type: 'roadwork', title: 'BBMP road widening at KR Puram', location: 'KR Puram', lat: 13.001, lng: 77.696, severity: 'moderate', description: 'Road widening work blocking service road.', estimatedClearance: 'Ongoing' },
    { type: 'roadwork', title: 'Namma Metro digging near Indiranagar', location: 'CMH Road, Indiranagar', lat: 12.979, lng: 77.641, severity: 'light', description: 'Utility shifting.', estimatedClearance: '~1 hr' },
    { type: 'roadwork', title: 'Stormwater drain work on Bannerghatta Road', location: 'Bannerghatta Road', lat: 12.888, lng: 77.597, severity: 'heavy', description: 'Major drain repair, one lane open.', estimatedClearance: 'Ongoing' },
    { type: 'roadwork', title: 'Underpass construction at Hebbal', location: 'Hebbal', lat: 13.035, lng: 77.598, severity: 'moderate', description: 'Service road closed.', estimatedClearance: 'Ongoing' },
    
    { type: 'diversion', title: 'Traffic diversion due to rally at MG Road', location: 'MG Road', lat: 12.973, lng: 77.602, severity: 'heavy', description: 'Political rally blocking main stretch.', estimatedClearance: '~3 hrs' },
    { type: 'diversion', title: 'VIP movement diversion at Vidhana Soudha', location: 'Vidhana Soudha', lat: 12.979, lng: 77.590, severity: 'heavy', description: 'Roads blocked for CM convoy.', estimatedClearance: '~45 min' },
    { type: 'diversion', title: 'Diversion at Jayanagar due to festival', location: 'Jayanagar 4th Block', lat: 12.925, lng: 77.583, severity: 'moderate', description: 'Temple festival crowds.', estimatedClearance: '~2 hrs' },
    { type: 'diversion', title: 'Road closure for pipeline at BTM Layout', location: 'BTM Layout Water Tank', lat: 12.916, lng: 77.610, severity: 'light', description: 'Diverted through narrow cross roads.', estimatedClearance: '~1 hr' },
    { type: 'diversion', title: 'One-way enforcement at HSR Layout', location: 'HSR Layout Sector 2', lat: 12.908, lng: 77.640, severity: 'light', description: 'Traffic police enforcing one-way rules.', estimatedClearance: '~4 hrs' },
    { type: 'diversion', title: 'Diversion near Electronic City toll', location: 'ECity Toll Plaza', lat: 12.845, lng: 77.665, severity: 'moderate', description: 'Toll plaza jam diversion.', estimatedClearance: '~1 hr' }
  ];

  const ROUTE_TEMPLATES = [
    {
      id: 'route_1',
      name: 'Via Outer Ring Road',
      points: [
        [12.969, 77.750], [12.965, 77.720], [12.956, 77.701], [12.940, 77.685],
        [12.925, 77.676], [12.912, 77.644], [12.917, 77.623], [12.905, 77.630],
        [12.880, 77.645], [12.840, 77.677]
      ],
      baseTime: 65,
      distance: 28.5
    },
    {
      id: 'route_2',
      name: 'Via Koramangala & Hosur Road',
      points: [
        [12.969, 77.750], [12.978, 77.641], [12.950, 77.630], [12.935, 77.625],
        [12.917, 77.623], [12.905, 77.630], [12.880, 77.645], [12.840, 77.677]
      ],
      baseTime: 72,
      distance: 25.2
    },
    {
      id: 'route_3',
      name: 'Via Bannerghatta Road',
      points: [
        [12.969, 77.750], [12.978, 77.641], [12.960, 77.600], [12.925, 77.583],
        [12.888, 77.597], [12.860, 77.620], [12.840, 77.677]
      ],
      baseTime: 82,
      distance: 32.1
    }
  ];

  function emit(event, data) {
    if (listeners[event]) {
      listeners[event].forEach(cb => cb(data));
    }
  }

  function getSeverityLabel(intensity) {
    if (intensity >= 0.7) return 'heavy';
    if (intensity >= 0.4) return 'moderate';
    return 'light';
  }

  function initHotspots() {
    hotspots = HOTSPOT_TEMPLATES.map(t => {
      const intensity = t.baseSeverity;
      return {
        ...t,
        id: TI.Utils.generateId(),
        currentIntensity: intensity,
        severity: getSeverityLabel(intensity)
      };
    });
  }

  function initIncidents() {
    incidents = [];
    const poolCopy = [...INCIDENT_POOL];
    const numToPick = TI.Utils.randomInt(5, 8);
    for (let i = 0; i < numToPick; i++) {
      const idx = Math.floor(Math.random() * poolCopy.length);
      const inc = poolCopy.splice(idx, 1)[0];
      const timeOffset = TI.Utils.randomInt(5, 60) * 60000;
      incidents.push({
        ...inc,
        id: TI.Utils.generateId(),
        startTime: new Date(Date.now() - timeOffset)
      });
    }
  }

  function initRoutes() {
    routes = ROUTE_TEMPLATES.map(t => {
      const offset = TI.Utils.randomInt(-5, 10);
      const ct = t.baseTime + offset;
      const ratio = ct / t.baseTime;
      const cong = ratio > 1.15 ? 'heavy' : (ratio > 0.95 ? 'moderate' : 'light');
      return {
        ...t,
        currentTime: ct,
        congestion: cong,
        color: TI.Utils.severityHex(cong)
      };
    });
    routes.sort((a, b) => a.currentTime - b.currentTime);
  }

  function updateHotspots() {
    hotspots.forEach(h => {
      let noise = (Math.random() - 0.5) * 0.25;
      h.currentIntensity = TI.Utils.clamp(h.baseSeverity + noise, 0.1, 1.0);
      h.severity = getSeverityLabel(h.currentIntensity);
    });
  }

  function updateIncidents() {
    if (incidents.length > 4 && Math.random() < 0.25) {
      incidents.shift(); 
    }
    if (incidents.length < 10 && Math.random() < 0.3) {
      const incTemplate = TI.Utils.randomItem(INCIDENT_POOL);
      if (!incidents.find(i => i.title === incTemplate.title)) {
        const newInc = {
          ...incTemplate,
          id: TI.Utils.generateId(),
          startTime: new Date()
        };
        incidents.push(newInc);
        emit('incident', newInc);
      }
    }
  }

  function updateRoutes() {
    routes.forEach(r => {
      r.currentTime = r.baseTime + TI.Utils.randomInt(-10, 15);
      const ratio = r.currentTime / r.baseTime;
      r.congestion = ratio > 1.15 ? 'heavy' : (ratio > 0.95 ? 'moderate' : 'light');
      r.color = TI.Utils.severityHex(r.congestion);
    });
    routes.sort((a, b) => a.currentTime - b.currentTime);
  }

  function generateAlert() {
    const types = ['incident', 'congestion', 'info'];
    const sevMap = { 'incident': 'warning', 'congestion': 'critical', 'info': 'info' };
    const type = types[Math.random() < 0.2 ? 0 : Math.random() < 0.5 ? 1 : 2];
    
    let alert = {
      id: TI.Utils.generateId(),
      type: type,
      severity: sevMap[type],
      timestamp: new Date()
    };

    if (type === 'incident' && incidents.length > 0) {
      const inc = TI.Utils.randomItem(incidents);
      alert.title = 'New Incident: ' + TI.Utils.incidentLabel(inc.type);
      alert.message = inc.title;
      alert.location = inc.location;
    } else if (type === 'congestion' && hotspots.length > 0) {
      const hs = TI.Utils.randomItem(hotspots.filter(h => h.severity === 'heavy') || hotspots);
      alert.title = 'Severe Congestion';
      alert.message = 'Traffic is at a standstill.';
      alert.location = hs.name || 'Citywide';
    } else {
      alert.title = 'Traffic Update';
      alert.message = 'Traffic is flowing smoothly on major routes.';
      alert.location = 'Citywide';
      alert.severity = 'info';
    }

    alerts.unshift(alert);
    if (alerts.length > 50) alerts.pop();
    emit('alert', alert);
  }

  function updateStats() {
    const avgInt = hotspots.reduce((sum, h) => sum + h.currentIntensity, 0) / hotspots.length;
    stats.avgSpeed = Math.round((1 - avgInt) * 30 + 10);
    stats.activeIncidents = incidents.length;
    stats.congestionIndex = Math.round(avgInt * 100);
    stats.alertsToday = alerts.length;
    stats.monitoredZones = hotspots.length;
  }

  function startSimulation() {
    intervals.push(setInterval(() => {
      updateHotspots();
      updateStats();
      emit('update', { hotspots, incidents, routes, stats });
    }, 4000));
    intervals.push(setInterval(() => {
      updateIncidents();
    }, 15000));
    intervals.push(setInterval(() => {
      updateRoutes();
    }, 8000));
    intervals.push(setInterval(() => {
      generateAlert();
    }, 10000));
  }

  return {
    init: function() {
      initHotspots();
      initIncidents();
      initRoutes();
      updateStats();
      startSimulation();
      setTimeout(() => emit('update', { hotspots, incidents, routes, stats }), 500);
    },
    stop: function() {
      intervals.forEach(clearInterval);
      intervals = [];
    },
    on: function(event, cb) {
      if (listeners[event]) listeners[event].push(cb);
    },
    off: function(event, cb) {
      if (listeners[event]) listeners[event] = listeners[event].filter(l => l !== cb);
    },
    getHotspots: function() { return hotspots; },
    getIncidents: function() { return incidents; },
    getAlerts: function() { return alerts; },
    getRoutes: function() { return routes; },
    getStats: function() { return stats; },
    getTrafficVolume24h: function() {
      let data = [];
      for (let i = 0; i < 24; i++) {
        let base = 2000;
        if (i >= 6 && i <= 10) base = 8000 + (10 - Math.abs(9 - i) * 2) * 500;
        else if (i > 10 && i < 15) base = 6000;
        else if (i >= 15 && i <= 20) base = 10000 + (10 - Math.abs(18 - i) * 2) * 600;
        else if (i > 20) base = 4000 - (i - 20) * 1000;
        data.push({ hour: i, volume: base + TI.Utils.randomInt(-500, 500) });
      }
      return data;
    },
    getIncidentBreakdown: function() {
      let breakdown = { accidents: 0, roadworks: 0, diversions: 0 };
      incidents.forEach(inc => {
        if (inc.type === 'accident') breakdown.accidents++;
        else if (inc.type === 'roadwork') breakdown.roadworks++;
        else if (inc.type === 'diversion') breakdown.diversions++;
      });
      return breakdown;
    },
    getCongestionTrend: function() {
      let trend = [];
      let now = new Date();
      for (let i = 7; i >= 0; i--) {
        let d = new Date(now.getTime() - i * 30 * 60000);
        let timeStr = TI.Utils.formatTime(d);
        trend.push({
          time: timeStr,
          heavy: TI.Utils.randomInt(1, 6),
          moderate: TI.Utils.randomInt(3, 8),
          light: TI.Utils.randomInt(4, 10)
        });
      }
      return trend;
    },
    recalculateRoutes: function() {
      routes.forEach(r => {
        r.currentTime = r.baseTime + TI.Utils.randomInt(-15, 20);
        const ratio = r.currentTime / r.baseTime;
        r.congestion = ratio > 1.15 ? 'heavy' : (ratio > 0.95 ? 'moderate' : 'light');
        r.color = TI.Utils.severityHex(r.congestion);
      });
      routes.sort((a, b) => a.currentTime - b.currentTime);
      emit('update', { hotspots, incidents, routes, stats });
    }
  };
})();
