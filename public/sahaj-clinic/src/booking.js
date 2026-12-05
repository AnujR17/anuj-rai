// One fictional clinic day. All times are local minutes from midnight.
const session = { start: 600, end: 720, now: 624, interval: 15 };
const doctors = {
  meera: { name: 'Dr. Meera Shah' },
  arjun: { name: 'Dr. Arjun Patel' },
};
const severityNames = { severe: 'Severe', unwell: 'Unwell', routine: 'Routine' };
const slots = Array.from({ length: (session.end - session.start) / session.interval },
  (_, index) => session.start + index * session.interval);

const bookings = {
  visits: [
    { doctor: 'meera', slot: 600, name: 'Dev Shah', severity: 'unwell', status: 'Completed' },
    { doctor: 'meera', slot: 615, name: 'Asha Patel', severity: 'routine', status: 'In consultation' },
    { doctor: 'meera', slot: 660, name: 'Kavita Rao', severity: 'routine', status: 'Confirmed' },
    { doctor: 'arjun', slot: 615, name: 'Priya Mehta', severity: 'routine', status: 'In consultation' },
    { doctor: 'arjun', slot: 645, name: 'Ishaan Patel', severity: 'routine', status: 'Confirmed' },
  ],
  requests: [
    { id: 'neha', doctor: 'meera', name: 'Neha Desai', slot: 630, severity: 'severe', channel: 'WhatsApp', received: 621, status: 'pending' },
    { id: 'ramesh', doctor: 'meera', name: 'Ramesh Patel', slot: 630, severity: 'routine', channel: 'Phone', received: 623, status: 'pending' },
  ],
};

function clock(slot, suffix = true) {
  const hour = Math.floor(slot / 60);
  const minutes = String(slot % 60).padStart(2, '0');
  return `${hour % 12 || 12}:${minutes}${suffix ? (hour < 12 ? ' AM' : ' PM') : ''}`;
}

function clockRange(start, end) {
  return `${clock(start, Math.floor(start / 720) !== Math.floor(end / 720))}–${clock(end)}`;
}

function openRequests(doctor) {
  return bookings.requests.filter(request => request.doctor === doctor &&
    ['pending', 'review', 'offered'].includes(request.status));
}

function requestsFor(doctor, slot) {
  return openRequests(doctor).filter(request => request.slot === slot && request.status !== 'offered');
}

function visitAt(doctor, slot) {
  return bookings.visits.find(visit => visit.doctor === doctor && visit.slot === slot);
}

function holdAt(doctor, slot) {
  return openRequests(doctor).find(request => request.status === 'offered' && request.offer === slot);
}

function available(doctor, slot, ignoreHoldFor) {
  const hold = holdAt(doctor, slot);
  return slots.includes(slot) && slot >= session.now && !visitAt(doctor, slot) &&
    (!hold || hold.id === ignoreHoldFor);
}

function alternativeSlots(request) {
  return slots.filter(slot => slot !== request.slot && available(request.doctor, slot) &&
    requestsFor(request.doctor, slot).length === 0).slice(0, 3);
}

function canApprove(request) {
  return request.status === 'pending' && request.severity !== 'severe' &&
    available(request.doctor, request.slot) && requestsFor(request.doctor, request.slot).length === 1;
}

function bookRequest(request, slot) {
  if (!available(request.doctor, slot, request.id)) return false;
  bookings.visits.push({ doctor: request.doctor, slot, name: request.name,
    severity: request.severity, status: 'Confirmed' });
  request.status = 'booked';
  return true;
}
