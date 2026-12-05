const root = document.querySelector('#clinic');
const sheet = document.querySelector('#sheet');
const notice = document.querySelector('#notice');
const ui = { doctor: 'meera', view: 'schedule', scale: 'hour', hour: session.start };
if (new URLSearchParams(location.search).get('view') === 'requests') ui.view = 'requests';
let noticeTimer;
let nextRequestId = 1;

function keyedControl(element) {
  if (!(element instanceof HTMLElement)) return null;
  if (element.id === 'doctor') return '#doctor';
  const { action, id, slot } = element.dataset;
  return action ? `[data-action="${action}"]${id ? `[data-id="${id}"]` : ''}${slot ? `[data-slot="${slot}"]` : ''}` : null;
}

function render(key = keyedControl(document.activeElement)) {
  root.innerHTML = clinicHeader(ui) + (ui.view === 'schedule' ? scheduleView(ui) : requestsView(ui));
  if (key) {
    const control = root.querySelector(key);
    (control && !control.disabled ? control : root.querySelector('#panel-title')).focus({ preventScroll: true });
  }
}

function flash(message) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.classList.add('notice--visible');
  noticeTimer = setTimeout(() => notice.classList.remove('notice--visible'), 3600);
}

function openSheet(html) {
  sheet.innerHTML = html;
  sheet.showModal();
}

function showView(view) {
  ui.view = view;
  render(view === 'requests' ? '#panel-title' : '[data-action="show-schedule"]');
}

function requestById(id) {
  return openRequests(ui.doctor).find(request => request.id === id);
}

function runRequestAction(action, request) {
  const id = request.id;
  if (action === 'offer') return openSheet(offerSheet(request));
  if (action === 'decision') return openSheet(decisionSheet(request));
  if (action === 'review' && request.status === 'pending' && request.severity === 'severe') {
    request.status = 'review';
    render(`[data-action="decision"][data-id="${id}"]`);
    flash('Flagged for doctor review.');
  }
  if (action === 'decline' && request.status === 'offered') {
    request.status = 'pending';
    delete request.offer;
    render(`[data-action="offer"][data-id="${id}"]`);
    flash('Hold released. Request returned to the list.');
  }
  if ((action === 'accept' && request.status === 'offered') || (action === 'approve' && canApprove(request))) {
    const slot = action === 'accept' ? request.offer : request.slot;
    if (bookRequest(request, slot)) {
      render('#panel-title');
      flash(`${request.name} confirmed for ${clock(slot)}.`);
    } else flash('This time is now unavailable. Choose another time.');
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id, slot } = button.dataset;
  if (id) {
    const request = requestById(id);
    if (request) runRequestAction(action, request);
    return;
  }
  switch (action) {
    case 'show-schedule':
    case 'show-requests':
      showView(action === 'show-schedule' ? 'schedule' : 'requests');
      break;
    case 'hour-view':
    case 'day-view':
      ui.scale = action === 'hour-view' ? 'hour' : 'day';
      render(keyedControl(button));
      break;
    case 'previous-hour':
    case 'next-hour':
      ui.hour += action === 'next-hour' ? 60 : -60;
      render(ui.hour === session.start ? '[data-action="next-hour"]' : '[data-action="previous-hour"]');
      break;
    case 'add':
      openSheet(addSheet(ui.doctor, Number(slot)));
      break;
    case 'close':
      sheet.close();
      break;
  }
});

root.addEventListener('change', event => {
  if (event.target.id === 'doctor') {
    ui.doctor = event.target.value;
    ui.hour = session.start;
    render('#doctor');
  }
});

sheet.addEventListener('click', event => {
  if (event.target === sheet) {
    const box = sheet.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) sheet.close();
  }
});

sheet.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const request = requestById(form.dataset.id);
  const slot = Number(data.get('slot'));
  const error = form.querySelector('[data-error], .form-error');
  let message;
  let focus = '#panel-title';

  switch (form.dataset.form) {
    case 'offer':
      if (!request || !alternativeSlots(request).includes(slot)) {
        error.textContent = 'This time is no longer available. Close and reopen to choose another.';
        return;
      }
      request.status = 'offered';
      request.offer = slot;
      message = `${clock(slot)} held for ${request.name}.`;
      focus = `[data-action="accept"][data-id="${request.id}"]`;
      break;
    case 'decision':
      if (!request || request.status !== 'review') return;
      if (data.get('decision') === 'book') {
        if (!bookRequest(request, request.slot)) {
          error.textContent = 'That time is no longer available. Check the schedule with the doctor.';
          return;
        }
        message = `${request.name} confirmed for ${clock(request.slot)}.`;
      } else {
        request.status = 'closed';
        message = 'Doctor’s decision recorded. Request closed.';
      }
      break;
    case 'add': {
      const name = String(data.get('name')).trim();
      if (!name || !available(ui.doctor, slot)) {
        error.textContent = 'Enter a patient name and choose an available time.';
        return;
      }
      bookings.requests.push({ id: `call-${nextRequestId++}`, doctor: ui.doctor, name, slot,
        severity: data.get('severity'), channel: data.get('channel'), received: session.now, status: 'pending' });
      ui.view = 'requests';
      message = `Request added for ${name}.`;
      break;
    }
    default:
      return;
  }

  sheet.close();
  render(focus);
  flash(message);
});

render();
