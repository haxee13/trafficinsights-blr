window.TI = window.TI || {};

TI.Charts = (function() {
  let volumeChart = null;
  let incidentChart = null;

  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = "'Inter', sans-serif";

  return {
    initVolumeChart: function(ctx, data) {
      if (!ctx) return;
      if (volumeChart) volumeChart.destroy();

      const labels = data.map(d => `${d.hour}:00`);
      const volumes = data.map(d => d.volume);
      
      const gradient = ctx.createLinearGradient(0, 0, 0, 400);
      gradient.addColorStop(0, 'rgba(0, 229, 255, 0.5)');
      gradient.addColorStop(1, 'rgba(0, 229, 255, 0.0)');

      volumeChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Vehicles / Hr',
            data: volumes,
            borderColor: '#00e5ff',
            backgroundColor: gradient,
            borderWidth: 2,
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#0a0e1a',
            pointBorderColor: '#00e5ff',
            pointRadius: 0,
            pointHoverRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              mode: 'index',
              intersect: false,
              backgroundColor: 'rgba(10,14,26,0.9)',
              titleColor: '#f0f4f8',
              bodyColor: '#00e5ff',
              borderColor: 'rgba(255,255,255,0.08)',
              borderWidth: 1
            }
          },
          scales: {
            x: {
              grid: { display: false, drawBorder: false },
              ticks: { maxTicksLimit: 8 }
            },
            y: {
              grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
              ticks: { maxTicksLimit: 5 }
            }
          }
        }
      });
    },
    updateVolumeChart: function(data) {
      if (!volumeChart) return;
      volumeChart.data.datasets[0].data = data.map(d => d.volume);
      volumeChart.update();
    },
    initIncidentChart: function(ctx, data) {
      if (!ctx) return;
      if (incidentChart) incidentChart.destroy();

      incidentChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Accidents', 'Roadwork', 'Diversions'],
          datasets: [{
            data: [data.accidents, data.roadworks, data.diversions],
            backgroundColor: ['#ff5252', '#ff9100', '#448aff'],
            borderWidth: 0,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: {
            legend: {
              position: 'right',
              labels: { boxWidth: 10, padding: 15, font: { size: 11 } }
            },
            tooltip: {
              backgroundColor: 'rgba(10,14,26,0.9)',
              borderColor: 'rgba(255,255,255,0.08)',
              borderWidth: 1
            }
          }
        }
      });
    },
    updateIncidentChart: function(data) {
      if (!incidentChart) return;
      incidentChart.data.datasets[0].data = [data.accidents, data.roadworks, data.diversions];
      incidentChart.update();
    }
  };
})();
