window.TI = window.TI || {};

TI.Utils = (function() {
  return {
    formatTime: function(date) {
      return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    },
    formatTimeFull: function(date) {
      return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    },
    timeAgo: function(date) {
      const seconds = Math.floor((new Date() - date) / 1000);
      if (seconds < 60) return 'Just now';
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return minutes + ' min ago';
      const hours = Math.floor(minutes / 60);
      return hours + (hours === 1 ? ' hr ago' : ' hrs ago');
    },
    severityColor: function(severity) {
      if (severity === 'heavy') return 'var(--severity-heavy)';
      if (severity === 'moderate') return 'var(--severity-moderate)';
      return 'var(--severity-light)';
    },
    severityHex: function(severity) {
      if (severity === 'heavy') return '#ff5252';
      if (severity === 'moderate') return '#ffab00';
      return '#00e676';
    },
    incidentColor: function(type) {
      if (type === 'accident') return '#ff5252';
      if (type === 'roadwork') return '#ff9100';
      if (type === 'diversion') return '#448aff';
      return '#94a3b8';
    },
    incidentIcon: function(type) {
      if (type === 'accident') return '🚗💥';
      if (type === 'roadwork') return '🚧';
      if (type === 'diversion') return '↩️';
      return '⚠️';
    },
    incidentLabel: function(type) {
      if (type === 'accident') return 'Accident';
      if (type === 'roadwork') return 'Road Work';
      if (type === 'diversion') return 'Diversion';
      return 'Incident';
    },
    generateId: function() {
      return 'ti_' + Math.random().toString(36).substr(2, 9);
    },
    clamp: function(value, min, max) {
      return Math.min(Math.max(value, min), max);
    },
    lerp: function(a, b, t) {
      return a + (b - a) * t;
    },
    randomBetween: function(min, max) {
      return Math.random() * (max - min) + min;
    },
    randomInt: function(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    randomItem: function(array) {
      return array[Math.floor(Math.random() * array.length)];
    },
    debounce: function(func, wait) {
      let timeout;
      return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
      };
    },
    animateCounter: function(element, targetValue, duration = 800, prefix = '', suffix = '') {
      if (!element) return;
      const startValue = parseInt(element.textContent.replace(/[^0-9.-]/g, '')) || 0;
      const startTime = performance.now();
      
      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOutQuad = 1 - (1 - progress) * (1 - progress);
        const current = Math.round(startValue + (targetValue - startValue) * easeOutQuad);
        element.textContent = prefix + current + suffix;
        if (progress < 1) {
          requestAnimationFrame(update);
        }
      }
      requestAnimationFrame(update);
    },
    createElement: function(tag, className, innerHTML) {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (innerHTML) el.innerHTML = innerHTML;
      return el;
    }
  };
})();
