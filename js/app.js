window.TI = window.TI || {};

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const els = {
    viewToggles: document.querySelectorAll('.view-toggle-btn'),
    dashboard: document.getElementById('app-dashboard'),
    currentTime: document.getElementById('current-time'),
    avgSpeed: document.getElementById('stat-avg-speed'),
    activeIncidents: document.getElementById('stat-active-incidents'),
    congestionIndex: document.getElementById('stat-congestion-index'),
    alertsToday: document.getElementById('stat-alerts-today'),
    footerAvgSpeed: document.getElementById('footer-avg-speed'),
    footerIncidents: document.getElementById('footer-incidents'),
    footerZones: document.getElementById('footer-zones'),
    routeList: document.getElementById('route-list'),
    incidentFeed: document.getElementById('incident-feed'),
    incidentTable: document.getElementById('incident-table-body'),
    incidentFilters: document.querySelectorAll('.incident-filters .btn-sm'),
    volumeChartCtx: document.getElementById('volume-chart') ? document.getElementById('volume-chart').getContext('2d') : null,
    incidentChartCtx: document.getElementById('incident-chart') ? document.getElementById('incident-chart').getContext('2d') : null
  };

  let currentIncidentFilter = 'all';

  // Clock
  function updateClock() {
    if (els.currentTime) {
      els.currentTime.textContent = TI.Utils.formatTimeFull(new Date());
    }
  }
  setInterval(updateClock, 1000);
  updateClock();

  // View Switching
  els.viewToggles.forEach(btn => {
    btn.addEventListener('click', (e) => {
      els.viewToggles.forEach(b => b.classList.remove('active'));
      const target = e.target;
      target.classList.add('active');
      
      const view = target.getAttribute('data-view');
      if (view === 'authority') {
        els.dashboard.classList.add('view-authority');
      } else {
        els.dashboard.classList.remove('view-authority');
      }
      
      setTimeout(() => {
        TI.Map.invalidateSize();
      }, 350);
    });
  });

  // Incident Filtering
  els.incidentFilters.forEach(btn => {
    btn.addEventListener('click', (e) => {
      els.incidentFilters.forEach(b => b.classList.remove('active'));
      const target = e.target;
      target.classList.add('active');
      currentIncidentFilter = target.getAttribute('data-filter');
      TI.Incidents.renderTable(els.incidentTable, TI.Data.getIncidents(), currentIncidentFilter);
    });
  });

  // Initialize Map
  const map = TI.Map.init('map');
  TI.Congestion.init(map);
  TI.Incidents.init(map);
  TI.Routes.init(map);
  TI.Alerts.init();

  // Initial Charts
  TI.Charts.initVolumeChart(els.volumeChartCtx, TI.Data.getTrafficVolume24h());
  TI.Charts.initIncidentChart(els.incidentChartCtx, TI.Data.getIncidentBreakdown());

  // Data Updates
  TI.Data.on('update', (data) => {
    // Update map layers
    TI.Congestion.update(data.hotspots);
    TI.Incidents.update(data.incidents);
    TI.Routes.update(data.routes);

    // Update UI components
    TI.Routes.renderList(els.routeList, data.routes);
    TI.Incidents.renderFeed(els.incidentFeed, data.incidents);
    TI.Incidents.renderTable(els.incidentTable, data.incidents, currentIncidentFilter);

    // Update Stats
    TI.Utils.animateCounter(els.avgSpeed, data.stats.avgSpeed);
    TI.Utils.animateCounter(els.activeIncidents, data.stats.activeIncidents);
    TI.Utils.animateCounter(els.congestionIndex, data.stats.congestionIndex);
    TI.Utils.animateCounter(els.alertsToday, data.stats.alertsToday);
    
    // Update Footer Stats
    if(els.footerAvgSpeed) els.footerAvgSpeed.textContent = data.stats.avgSpeed;
    if(els.footerIncidents) els.footerIncidents.textContent = data.stats.activeIncidents;
    if(els.footerZones) els.footerZones.textContent = data.stats.monitoredZones;

    // Update Charts sporadically to simulate real-time data influx
    if (Math.random() < 0.2) {
      TI.Charts.updateVolumeChart(TI.Data.getTrafficVolume24h());
    }
  });

  TI.Data.on('incident', (incident) => {
    TI.Charts.updateIncidentChart(TI.Data.getIncidentBreakdown());
    TI.Utils.animateCounter(els.activeIncidents, TI.Data.getStats().activeIncidents);
  });

  TI.Data.on('alert', (alert) => {
    TI.Alerts.showBanner(alert);
    TI.Utils.animateCounter(els.alertsToday, TI.Data.getStats().alertsToday);
  });

  // Start Simulation
  TI.Data.init();
});
