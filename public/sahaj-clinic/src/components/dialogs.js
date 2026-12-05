function sheetHeader(title, description) {
  return `<div class="sheet-heading"><div><h2 id="sheet-title">${title}</h2><p>${description}</p></div>
    <button class="icon-button sheet-close" type="button" data-action="close" aria-label="Close">${icon('close')}</button></div>`;
}

function slotChoices(times, legend) {
  return `<fieldset class="slot-choices"><legend>${legend}</legend>${times.map((slot, index) =>
    `<label class="slot-choice"><input type="radio" name="slot" value="${slot}" required ${index === 0 ? 'checked' : ''}>
      <span><strong>${clock(slot)}</strong><small>${clockRange(slot, slot + session.interval)}</small></span>
      ${index === 0 ? '<span class="first-slot">Earliest</span>' : ''}</label>`).join('')}</fieldset>`;
}

function offerSheet(request) {
  const options = alternativeSlots(request);
  return `${sheetHeader('Suggest a time', `${escapeHtml(request.name)} · ${doctors[request.doctor].name}`)}
    <div class="sheet-context"><span>Requested time</span><b>${clock(request.slot)}</b></div>
    ${options.length ? `<form data-form="offer" data-id="${request.id}">
      ${slotChoices(options, 'Available times today')}
      <p class="sheet-note">The selected time is held until the patient replies or you release it.</p>
      <p class="form-error" aria-live="polite"></p>
      <button class="button button--primary sheet-submit" type="submit">Offer time</button>
    </form>` : '<p class="sheet-note">There are no other times open today for this doctor.</p>'}`;
}

function decisionSheet(request) {
  const time = request.slot;
  const open = available(request.doctor, time);
  return `${sheetHeader('Record doctor’s decision', `${escapeHtml(request.name)} · ${doctors[request.doctor].name}`)}
    <p class="sheet-note">Record the doctor’s decision after speaking with them.</p>
    <form data-form="decision" data-id="${request.id}">
      ${open ? `<label class="slot-choice"><input type="radio" name="decision" value="book" required>
        <span><strong>Book ${clock(time)}</strong><small>Doctor confirmed this clinic visit</small></span></label>` :
      `<p class="form-error">${clock(time)} is now unavailable. Check the current schedule with the doctor.</p>`}
      <label class="slot-choice"><input type="radio" name="decision" value="close" required>
        <span><strong>Close booking request</strong><small>Doctor handled this request outside the schedule</small></span></label>
      <p class="form-error" data-error aria-live="polite"></p>
      <button class="button button--primary sheet-submit" type="submit">Save decision</button>
    </form>`;
}

function addSheet(doctor, preferred) {
  const times = slots.filter(slot => available(doctor, slot));
  return `${sheetHeader('Add a request', doctors[doctor].name)}
    <form class="add-form" data-form="add">
      <label>Patient name<input name="name" placeholder="e.g. Mira Patel" maxlength="64" required autofocus></label>
      <div class="form-grid">
        <label>Channel<select name="channel"><option>Phone</option><option>WhatsApp</option><option>Walk-in</option></select></label>
        <label>Requested time<select name="slot" required>${times.map(slot => `<option value="${slot}" ${slot === preferred ? 'selected' : ''}>${clock(slot)}</option>`).join('')}</select></label>
      </div>
      <label>Patient-reported urgency<select name="severity">${Object.entries(severityNames).reverse().map(([value, label]) =>
        `<option value="${value}">${label}</option>`).join('')}</select></label>
      ${times.length ? '' : '<p class="form-error">There are no open slots for this doctor today.</p>'}
      <p class="form-error" data-error aria-live="polite"></p>
      <button class="button button--primary sheet-submit" type="submit" ${times.length ? '' : 'disabled'}>Add request</button>
    </form>`;
}
