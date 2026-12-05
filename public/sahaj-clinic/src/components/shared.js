const icons = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 2"/>',
  doctor: '<path d="M5 5v4a4 4 0 0 0 8 0V5M5 5h2m4 0h2m-4 8v1.5a4 4 0 0 0 8 0V13"/><circle cx="17" cy="10.5" r="2"/>',
  down: '<path d="m7 10 5 5 5-5"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  warning: '<path d="M10.3 5.3 4 16.2A1.8 1.8 0 0 0 5.6 19h12.8a1.8 1.8 0 0 0 1.6-2.8L13.7 5.3a2 2 0 0 0-3.4 0ZM12 9v4m0 2.5h.01"/>',
  phone: '<path d="M7.5 4.5h2l1.4 4-2 1.7a14 14 0 0 0 4.9 4.9l1.7-2 4 1.4v2a3 3 0 0 1-3.3 3A14 14 0 0 1 4.5 7.8a3 3 0 0 1 3-3.3Z"/>',
  message: '<path d="M20 11.5a8 8 0 0 1-8 8 9 9 0 0 1-3.1-.6L4 20l1.2-4.1A8 8 0 1 1 20 11.5Z"/><path d="M8 11.5h.01m4 0h.01m4 0h.01"/>',
  check: '<path d="m5.5 12 4 4 9-9"/>',
  calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v4m8-4v4M4 10h16"/>',
};

function icon(name, className = '') {
  return `<svg class="icon ${className}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function escapeHtml(value) {
  const text = document.createElement('span');
  text.textContent = value;
  return text.innerHTML.replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function severityBadge(value) {
  return `<span class="badge badge--${value}"><span class="badge-dot"></span>${severityNames[value]}</span>`;
}

function clinicHeader(ui) {
  const count = openRequests(ui.doctor).length;
  return `<header class="clinic-top">
    <div class="clinic-brand"><span class="clinic-mark">${icon('plus')}</span><span>Sahaj Clinic</span></div>
    <span class="clinic-clock">${icon('clock')} ${clock(session.now)}</span>
  </header>
  <div class="workspace-head">
    <div class="workspace-title">
      <div><h1>Appointments</h1><p>Today, Saturday 5 December</p></div>
      <button class="button button--mint add-button" data-action="add">${icon('plus')} <span>Add request</span></button>
    </div>
    <div class="doctor-select">
      <span class="doctor-icon">${icon('doctor')}</span>
      <label class="doctor-content" for="doctor"><span>Doctor</span><strong aria-hidden="true">${doctors[ui.doctor].name}</strong></label>
      <select id="doctor">${Object.entries(doctors).map(([id, doctor]) =>
        `<option value="${id}" ${ui.doctor === id ? 'selected' : ''}>${doctor.name}</option>`).join('')}</select>
      ${icon('down', 'select-chevron')}
    </div>
    <nav class="segments main-tabs" aria-label="Appointment views">
      <button data-action="show-schedule" aria-pressed="${ui.view === 'schedule'}">Schedule</button>
      <button data-action="show-requests" aria-pressed="${ui.view === 'requests'}">Requests${count ? ` <span class="tab-count" aria-label="${count} open">${count}</span>` : ''}</button>
    </nav>
  </div>`;
}

function emptyState(title, detail) {
  return `<div class="empty-state"><span class="empty-icon">${icon('calendar')}</span><h3>${title}</h3><p>${detail}</p></div>`;
}
