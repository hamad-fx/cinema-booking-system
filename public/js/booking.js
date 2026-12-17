/** Member 4: checkout, server-persisted bookings, cancellations, printable tickets. */
import {api,esc,money} from './api.js';

export function showCheckout(state,nav,notify){
  if (state.rescheduleBooking && state.user) {
    return showRescheduleCheckout(state, nav, notify);
  }
  if(!state.user){state.afterLogin='checkout';nav('login');return;}
  if(!state.showtime||!state.selectedSeats.length){nav('home');return;}
  const s=state.showtime,q=state.quote;
  document.getElementById('app').innerHTML=`<div class="breadcrumb"><button id="back-seats">Choose seats</button> / Checkout</div><section class="checkout-box"><span class="eyebrow">Almost there!</span><h1>Complete Your Booking</h1><div class="two-col section"><div class="panel"><h2>Customer Details</h2><div class="field"><label>Name</label><input value="${esc(state.user.name)}" disabled></div><div class="field"><label>Email</label><input value="${esc(state.user.email)}" disabled></div><div class="notice">Demo checkout — no real card payment or charge occurs. All bookings are stored on this application's SQLite server database.</div><form id="confirm-form"><label style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" id="agree" required style="margin-top:6px"><span class="small">I understand this is a university demo and the booking does not grant admission to a real cinema.</span></label><div class="actions"><button class="primary" id="confirm-booking" type="submit">Confirm Demo Booking →</button></div></form></div><aside class="panel"><h2>Order Summary</h2><div class="line"><span>Movie</span><strong>${esc(s.movie_title)}</strong></div><div class="line"><span>Show</span><strong>${esc(s.show_date)} ${esc(s.show_time)}</strong></div><div class="line"><span>Hall</span><strong>${esc(s.hall)}</strong></div><div class="line"><span>Seats</span><strong>${esc(state.selectedSeats.slice().sort().join(', '))}</strong></div><div class="line"><span>Tickets</span><strong>${money(q.tickets)}</strong></div><div class="line"><span>Snacks</span><strong>${money(q.snacks)}</strong></div><div class="line"><span>Discount</span><strong>−${money(q.discount)}</strong></div><div class="line"><strong>Total</strong><strong class="price">${money(q.total)}</strong></div></aside></div></section>`;
  document.getElementById('back-seats').onclick=()=>nav('seats');
  document.getElementById('confirm-form').onsubmit=async e=>{e.preventDefault();const btn=document.getElementById('confirm-booking');btn.disabled=true;btn.textContent='Confirming…';try{
    const snacks=state.products.filter(p=>state.snackQty[p.id]>0).map(p=>({id:p.id,quantity:state.snackQty[p.id]}));
    const result=await api('/bookings',{showtime_id:state.showtimeId,seats:state.selectedSeats,snacks,promo:state.promo});
    state.lastBookingCode=result.booking.code;state.selectedSeats=[];notify('Booking confirmed!');nav('bookings');
  } catch(err){notify(err.message);btn.disabled=false;btn.textContent='Confirm Demo Booking →';}};
}


function showRescheduleCheckout(state, nav, notify) {

  const booking = state.rescheduleBooking;
  const show = state.showtime;
  const quote = state.quote;

  if (!booking || !show || !quote || !state.selectedSeats.length) {
    nav('bookings');
    return;
  }

  const oldTotal = Number(booking.total);
  const newTotal = Number(quote.total);
  const difference = newTotal - oldTotal;

  const differenceLabel =
    difference > 0 ? 'Additional amount (Demo)' :
    difference < 0 ? 'Refund amount (Demo)' :
    'Price difference';

  document.getElementById('app').innerHTML = `
    <div class="breadcrumb">
      <button id="reschedule-back">Choose seats</button>
      / Reschedule Booking
    </div>

    <section class="checkout-box">

      <span class="eyebrow">MANAGE YOUR BOOKING</span>

      <h1>Confirm Rescheduling</h1>

      <p class="muted">
        Review your changes before updating your booking.
      </p>

      <div class="two-col section">

        <div class="panel">

          <h2>Original Booking</h2>

          <div class="line">
            <span>Movie</span>
            <strong>${esc(booking.movie_title)}</strong>
          </div>

          <div class="line">
            <span>Booking Reference</span>
            <strong>${esc(booking.code)}</strong>
          </div>

          <div class="line">
            <span>Original Showtime</span>
            <strong>
              ${esc(booking.show_date)}
              ${esc(booking.show_time)}
            </strong>
          </div>

          <div class="line">
            <span>Original Hall</span>
            <strong>${esc(booking.hall)}</strong>
          </div>

          <div class="line">
            <span>Original Seats</span>
            <strong>${esc(booking.seats.join(', '))}</strong>
          </div>

          <div class="line">
            <span>Original Total</span>
            <strong>${money(oldTotal)}</strong>
          </div>

        </div>

        <div class="panel">

          <h2>Updated Booking</h2>

          <div class="line">
            <span>Movie</span>
            <strong>${esc(show.movie_title)}</strong>
          </div>

          <div class="line">
            <span>New Showtime</span>
            <strong>
              ${esc(show.show_date)}
              ${esc(show.show_time)}
            </strong>
          </div>

          <div class="line">
            <span>New Hall</span>
            <strong>${esc(show.hall)}</strong>
          </div>

          <div class="line">
            <span>New Seats</span>
            <strong>
              ${esc(state.selectedSeats.slice().sort().join(', '))}
            </strong>
          </div>

          <div class="line">
            <span>Tickets</span>
            <strong>${money(quote.tickets)}</strong>
          </div>

          <div class="line">
            <span>Snacks</span>
            <strong>${money(quote.snacks)}</strong>
          </div>

          <div class="line">
            <span>Discount</span>
            <strong>-${money(quote.discount)}</strong>
          </div>

          <div class="line">
            <strong>New Total</strong>
            <strong class="price">${money(newTotal)}</strong>
          </div>

          <div class="line">
            <strong>${differenceLabel}</strong>
            <strong class="price">
              ${money(Math.abs(difference))}
            </strong>
          </div>

        </div>

      </div>

      <div class="notice">
        Your original booking reference, snacks and promo code
        will be preserved. Old seats will only be released
        after successful rescheduling.
        This is a demo. No real payment or refund occurs.
        Final prices and availability are verified by the server.
      </div>

      <form id="reschedule-form">

        <label style="display:flex;gap:10px;align-items:flex-start">
          <input type="checkbox" required>
          <span>
            I confirm the new showtime, seats and price.
          </span>
        </label>

        <div class="actions">

          <button
            type="button"
            class="secondary"
            id="abort-reschedule">
            Cancel Changes
          </button>

          <button
            type="submit"
            class="primary"
            id="confirm-reschedule">
            Confirm Rescheduling
          </button>

        </div>

      </form>

    </section>
  `;

  const back = document.getElementById('reschedule-back');
  const abort = document.getElementById('abort-reschedule');

  back.onclick = () => nav('seats');

  abort.onclick = () => {
    state.rescheduleBooking = null;
    state.selectedSeats = [];
    state.quote = null;
    nav('bookings');
  };

  document.getElementById('reschedule-form').onsubmit =
    async event => {

      event.preventDefault();

      const button =
        document.getElementById('confirm-reschedule');

      button.disabled = true;
      back.disabled = true;
      abort.disabled = true;
      button.textContent = 'Rescheduling...';

      try {

        const result = await api(
          `/bookings/${booking.id}/reschedule`,
          {
            showtime_id: state.showtimeId,
            seats: state.selectedSeats.slice()
          }
        );

        state.lastBookingCode = result.booking.code;
        state.rescheduleBooking = null;
        state.selectedSeats = [];
        state.showtimeId = null;
        state.showtime = null;
        state.quote = null;
        state.snackQty = {};
        state.promo = '';
        state.ticket = null;

        notify(
          'Booking rescheduled successfully! New total: ' +
          money(result.booking.new_total)
        );

        nav('bookings');

      } catch (error) {

        notify(error.message);

        button.disabled = false;
        back.disabled = false;
        abort.disabled = false;
        button.textContent = 'Confirm Rescheduling';

      }
    };
}

export async function showBookings(state,nav,notify){
  if(!state.user){state.afterLogin='bookings';nav('login');return;}
  const result=await api('/bookings');
  document.getElementById('app').innerHTML=`<section class="section"><span class="eyebrow">My account</span><h1 class="section-title">My Bookings</h1><p class="muted">View your tickets, reschedule or cancel eligible demo bookings.</p><div class="booking-list">${result.bookings.length?result.bookings.map(b=>`<article class="booking"><div class="row"><h3>${esc(b.movie_emoji)} ${esc(b.movie_title)}</h3><span class="status ${b.status==='cancelled'?'cancelled':''}">${esc(b.status)}</span></div><p class="muted">${esc(b.show_date)} · ${esc(b.show_time)} · ${esc(b.hall)}</p><div class="line"><span>Booking ${esc(b.code)}</span><strong>${money(b.total)}</strong></div><div class="line"><span>Seats</span><strong>${esc(b.seats.join(', ')||'Released')}</strong></div><div class="actions"><button class="secondary" data-ticket="${b.id}">View Ticket</button>${b.status==='confirmed'?`${new Date(b.show_date+'T'+b.show_time)>new Date()?`<button class="secondary" data-reschedule="${b.id}">Reschedule Booking</button>`:''}<button class="danger" data-cancel="${b.id}">Cancel Booking</button>`:''}</div></article>`).join(''):'<div class="empty">No bookings yet. Your next movie adventure starts here!</div>'}</div><button class="primary" id="more-movies">Explore Movies →</button></section>`;
  document.getElementById('more-movies').onclick=()=>nav('home');
  document.querySelectorAll('[data-ticket]').forEach(btn=>btn.onclick=()=>{state.ticket=result.bookings.find(b=>b.id===Number(btn.dataset.ticket));nav('ticket');});


  document.querySelectorAll('[data-reschedule]').forEach(btn => {
    btn.onclick = () => {
      const booking = result.bookings.find(
        b => b.id === Number(btn.dataset.reschedule)
      );

      if (!booking || booking.status !== 'confirmed') {
        notify('This booking cannot be rescheduled.');
        return;
      }

      state.rescheduleBooking = booking;
      state.movieId = Number(booking.movie_id);
      state.showtimeId = null;
      state.showtime = null;
      state.selectedSeats = [];
      state.snackQty = {};
      state.promo = '';
      state.quote = null;

      notify('Choose a new showtime for your booking.');
      nav('details');
    };
  });

document.querySelectorAll('[data-cancel]').forEach(btn => {
  btn.onclick = async () => {
    if (!confirm('Cancel this booking? Seats will be released.')) return;

    btn.disabled = true;
    btn.textContent = 'Cancelling…';

    try {
      await api(`/bookings/${btn.dataset.cancel}/cancel`, {});

      notify('Booking cancelled.');
      await showBookings(state, nav, notify);

    } catch (e) {
      notify(e.message);
      btn.disabled = false;
      btn.textContent = 'Cancel Booking';
    }
  };
});
}

export function showTicket(state,nav){
  const b=state.ticket;if(!b){nav('bookings');return;}
  document.getElementById('app').innerHTML=`<section class="section"><div class="title-row no-print"><h1>🎟️ Your E-Ticket</h1><button class="secondary" id="ticket-back">← My Bookings</button></div><article class="ticket"><span class="eyebrow">CINEVERSE · DEMO TICKET</span><h1>${esc(b.movie_title)}</h1><p class="muted">${esc(b.show_date)} · ${esc(b.show_time)}</p><div class="ticket-dash"></div><div class="line"><span>Hall</span><strong>${esc(b.hall)}</strong></div><div class="line"><span>Seats</span><strong>${esc(b.seats.join(', ')||'Cancelled')}</strong></div><div class="line"><span>Guest</span><strong>${esc(b.guest_name)}</strong></div><div class="line"><span>Status</span><strong>${esc(b.status)}</strong></div><div class="line"><span>Paid (Demo)</span><strong>${money(b.total)}</strong></div><div class="ticket-dash"></div><p class="muted small" style="text-align:center">Booking reference</p><div class="ticket-code">${esc(b.code)}</div>${b.status==='confirmed'?`<div style="text-align:center;margin:16px 0"><img src="/api/bookings/${b.id}/qr" width="160" height="160" alt="QR code for demo ticket" style="border:10px solid white"></div>`:''}<p class="muted small" style="text-align:center">Not valid for admission · No real payment</p></article><div class="actions no-print" style="justify-content:center"><button class="primary" id="print-ticket">Print Ticket</button></div></section>`;
  document.getElementById('ticket-back').onclick=()=>nav('bookings');
  document.getElementById('print-ticket').onclick=()=>window.print();
}
