/* Utility Functions */

/**
 * Debounce function to limit execution rate
 */
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Extract numeric date value for sorting (YYYYMM format, e.g. 202609 or 202600)
 */
function _projectDateValue(p) {
  if (!p) return 0;
  const d = p.date;
  if (!d) return 0;
  if (typeof d === 'number') return d < 10000 ? d * 100 : d;
  if (typeof d === 'string') {
    const s = d.trim();
    const ymMatch = s.match(/(\d{4})[-/](\d{1,2})/);
    if (ymMatch) {
      const y = parseInt(ymMatch[1], 10);
      const m = Math.min(12, Math.max(1, parseInt(ymMatch[2], 10)));
      return y * 100 + m;
    }
    const months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    const monMatch = s.match(/([A-Za-z]{3})[a-z]*\s+(\d{4})/);
    if (monMatch && months[monMatch[1].toLowerCase()]) {
      return parseInt(monMatch[2], 10) * 100 + months[monMatch[1].toLowerCase()];
    }
    const yearMatch = s.match(/(\d{4})/);
    if (yearMatch) return parseInt(yearMatch[1], 10) * 100;
    const ts = Date.parse(s);
    if (!isNaN(ts)) {
      const dt = new Date(ts);
      return dt.getUTCFullYear() * 100 + (dt.getUTCMonth() + 1);
    }
  }
  return 0;
}

/**
 * Sort list by date descending
 */
function _sortByDateDesc(list) {
  return (list || []).slice().sort((a, b) => {
    const va = _projectDateValue(a);
    const vb = _projectDateValue(b);
    return vb - va;
  });
}

/**
 * Copy text to clipboard with toast feedback
 */
function copyToClipboard(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard!'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Copied to clipboard!');
  }
}

if (typeof window !== 'undefined') {
  window.debounce = debounce;
  window._projectDateValue = _projectDateValue;
  window._sortByDateDesc = _sortByDateDesc;
  window.copyToClipboard = copyToClipboard;
}
