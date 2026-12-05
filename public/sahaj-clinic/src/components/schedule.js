function scheduleRow(doctor, slot) {
  const visit = visitAt(doctor, slot);
  const hold = holdAt(doctor, slot);
  const waiting = requestsFor(doctor, slot);
  let body;
  let tone = '';

  if (visit) {
    const active = visit.status === 'In consultation';
    tone = active ? 'active' : 'visit';
    body = `<div class="slot-card">
      <div class="slot-card-top"><strong>${escapeHtml(visit.name)}</strong>${severityBadge(visit.severity)}</div>
      <div class="slot-detail">${active
        ? `<span class="visit-status">In consultation</span><span>Expected until ${clock(slot + session.interval)}</span>`
        : escapeHtml(visit.status)}</div>
    </div>`;
  } else if (hold) {
    tone = 'held';
    body = `<button class="slot-card slot-button" data-action="show-requests">
      <div class="slot-card-top"><strong>${escapeHtml(hold.name)}</strong><span class="badge badge--held">On hold</span></div>
      <span class="slot-detail">Awaiting reply</span>
    </button>`;
  } else if (waiting.length) {
    const conflict = waiting.length > 1;
    const severe = waiting.some(request => request.severity === 'severe');
    tone = 'attention';
    body = `<button class="slot-card slot-button" data-action="show-requests">
      <span class="slot-card-top"><strong>${conflict ? 'Overlapping requests' : escapeHtml(waiting[0].name)}</strong>
        ${severe ? severityBadge('severe') : icon('right')}</span>
      <span class="slot-detail">${conflict ? `${waiting.length} requests for this slot` : 'Awaiting confirmation'}<span class="review-label">Review</span></span>
    </button>`;
  } else if (available(doctor, slot)) {
    tone = 'open';
    body = `<button class="slot-card slot-button" data-action="add" data-slot="${slot}" aria-label="Add a request for ${clock(slot)}">
      <span class="slot-card-top"><strong>Available</strong><span class="slot-plus">${icon('plus')}</span></span>
    </button>`;
  } else {
    tone = 'past';
    body = '<div class="slot-card"><span class="slot-detail">Elapsed</span></div>';
  }

  return `<li class="timeline-row timeline-row--${tone}">
    <time class="slot-time">${clock(slot, false)} <span>${slot < 720 ? 'AM' : 'PM'}</span></time>${body}
  </li>`;
}

function scheduleView(ui) {
  const hourly = ui.scale === 'hour';
  const start = hourly ? ui.hour : session.start;
  const end = hourly ? ui.hour + 60 : session.end;
  const visible = slots.filter(slot => slot >= start && slot < end);
  return `<main id="panel" class="view-panel" aria-labelledby="panel-title">
    <div class="view-heading"><h2 id="panel-title" tabindex="-1">Today’s schedule</h2>
      <div class="segments scale-tabs" role="group" aria-label="Schedule scale">
        <button data-action="hour-view" aria-pressed="${hourly}">Hour</button>
        <button data-action="day-view" aria-pressed="${!hourly}">Day</button>
      </div>
    </div>
    <div class="schedule-range">
      <span>${icon('clock')} ${clockRange(start, end)}</span>
      ${hourly ? `<div class="hour-nav">
        <button class="icon-button" data-action="previous-hour" aria-label="Previous hour" ${start <= session.start ? 'disabled' : ''}>${icon('left')}</button>
        <button class="icon-button" data-action="next-hour" aria-label="Next hour" ${end >= session.end ? 'disabled' : ''}>${icon('right')}</button>
      </div>` : ''}
    </div>
    <ol class="timeline" aria-label="Time slots">${visible.map(slot => scheduleRow(ui.doctor, slot)).join('')}</ol>
    <p class="schedule-note">${icon('clock')} Routine visits are scheduled for ${session.interval} minutes.</p>
  </main>`;
}
