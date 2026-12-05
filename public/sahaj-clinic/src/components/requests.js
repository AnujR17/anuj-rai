function requestActions(request) {
  const { id, severity, status, slot, offer } = request;
  if (status === 'review') {
    return `<p class="request-state">${icon('clock')} Awaiting doctor’s decision</p>
      <button class="button button--mint" data-action="decision" data-id="${id}">Record decision</button>`;
  }
  if (status === 'offered') {
    return `<p class="request-state">${icon('clock')} ${clock(offer)} held · Awaiting reply</p>
      <div class="request-actions"><button class="button button--outline" data-action="decline" data-id="${id}">Release hold</button>
        <button class="button button--primary" data-action="accept" data-id="${id}">Record acceptance</button></div>`;
  }
  if (severity === 'severe') {
    return `<p class="request-state request-state--severe">${icon('warning')} Patient-reported severity</p>
      <button class="button button--primary" data-action="review" data-id="${id}">Flag for doctor review</button>`;
  }
  return `<div class="request-actions">
    ${canApprove(request) ? `<button class="button button--primary" data-action="approve" data-id="${id}">Approve ${clock(slot)}</button>` : ''}
    <button class="button button--outline" data-action="offer" data-id="${id}">Suggest a time</button>
  </div>`;
}

function requestCard(request) {
  return `<article class="request-card ${request.severity === 'severe' ? 'request-card--severe' : ''}">
    <div class="request-top"><p class="requested-time">${clock(request.slot, false)} <span>${request.slot < 720 ? 'AM' : 'PM'}</span></p>${severityBadge(request.severity)}</div>
    <h3>${escapeHtml(request.name)}</h3>
    <p class="request-meta">${icon(request.channel === 'Phone' ? 'phone' : 'message')} ${request.channel}<span aria-hidden="true">·</span> Received ${clock(request.received)}</p>
    <div class="request-bottom">${requestActions(request)}</div>
  </article>`;
}

function requestsView(ui) {
  const priority = { severe: 0, unwell: 1, routine: 2 };
  const requests = openRequests(ui.doctor).sort((a, b) => priority[a.severity] - priority[b.severity] || a.received - b.received);
  const overlaps = slots.filter(slot => requestsFor(ui.doctor, slot).length > 1);
  return `<main id="panel" class="view-panel" aria-labelledby="panel-title">
    <div class="view-heading requests-heading"><h2 id="panel-title" tabindex="-1">Booking requests</h2><span>${requests.length} open</span></div>
    ${overlaps.map(slot => `<div class="overlap">${icon('warning')}<div><strong>${clock(slot)} overlap</strong><p>${requestsFor(ui.doctor, slot).length} requests for ${doctors[ui.doctor].name}</p></div></div>`).join('')}
    <div class="request-list">${requests.length ? requests.map(requestCard).join('') : emptyState('All caught up', 'New requests for this doctor will appear here.')}</div>
  </main>`;
}
