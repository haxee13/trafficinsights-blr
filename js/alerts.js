window.TI = window.TI || {};

TI.Alerts = (function() {
  let container = null;
  let currentBanner = null;

  return {
    init: function() {
      container = document.createElement('div');
      container.className = 'alert-banner-container';
      document.body.appendChild(container);
    },
    showBanner: function(alert) {
      if (!container) return;

      const banner = TI.Utils.createElement('div', `alert-banner severity-${alert.severity}`);
      
      const header = TI.Utils.createElement('div', 'alert-banner-header');
      header.appendChild(TI.Utils.createElement('div', 'alert-banner-title', alert.title));
      
      const closeBtn = TI.Utils.createElement('button', 'alert-banner-close', '&times;');
      closeBtn.onclick = () => {
        banner.classList.add('alert-banner-exit');
        setTimeout(() => banner.remove(), 300);
      };
      header.appendChild(closeBtn);
      
      banner.appendChild(header);
      
      const body = TI.Utils.createElement('div', 'alert-banner-body', `${alert.message}<br><strong>Location:</strong> ${alert.location}`);
      banner.appendChild(body);
      
      const progress = TI.Utils.createElement('div', 'alert-banner-progress');
      banner.appendChild(progress);
      
      container.appendChild(banner);
      
      setTimeout(() => {
        if (banner.parentElement) {
          banner.classList.add('alert-banner-exit');
          setTimeout(() => banner.remove(), 300);
        }
      }, 6000);
    }
  };
})();
