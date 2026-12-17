
/** Member 3: interactive 2D/3D seat selection and booking summary. */

import { api, esc, money } from './api.js';
import { mountCinema3D } from './cinema3d.js';

export function calculatePreview(show, seats, products, quantities, code) {
    const ticketTotal = seats.reduce(
        (sum, seat) =>
            sum + show.base_price + ('KL'.includes(seat[0]) ? 70 : 0),
        0
    );

    const foodTotal = products.reduce(
        (sum, snack) => sum + snack.price * (quantities[snack.id] || 0),
        0
    );

    const percent =
        code === 'CINE10' ? 10 :
        code === 'STUDENT15' ? 15 : 0;

    const discount = Math.floor(
        (ticketTotal + foodTotal) * percent / 100
    );

    return {
        tickets: ticketTotal,
        snacks: foodTotal,
        discount,
        total: ticketTotal + foodTotal - discount
    };
}


export async function showSeats(state, nav, notify) {

    // Get actual seat availability from the backend.
    const [{ showtime, occupied }, snackData] = await Promise.all([
        api(`/showtimes/${state.showtimeId}/seats`),
        api('/snacks')
    ]);

    state.showtime = showtime;
    state.products = snackData.snacks;

    if (state.rescheduleBooking) {
        state.snackQty = Object.fromEntries(
            (state.rescheduleBooking.snack_items || [])
                .map(item => [item.id, item.quantity])
        );

        state.promo = state.rescheduleBooking.promo_code || '';
    }

    const taken = new Set(occupied);

    state.selectedSeats = state.selectedSeats.filter(
        seat => !taken.has(seat)
    );

    const app = document.getElementById('app');

    app.innerHTML = `
        <div class="breadcrumb">
            <button id="back-details">Movie details</button>
            / Choose seats
        </div>

        <div class="row">
            <div>
                <span class="eyebrow">THE BEST SEAT IN THE HOUSE</span>
                <h1>${esc(showtime.movie_title)}</h1>
                <p class="muted">
                    ${esc(showtime.hall)}
                    · ${esc(showtime.show_date)}
                    · ${esc(showtime.show_time)}
                </p>
            </div>

            <span class="chip">Maximum 8 seats per booking</span>
        </div>

        <section class="two-col section">

            <div class="panel">

                <div class="row">
                    <h2>Select Your Seats</h2>

                    <div class="cv-seat-toggle">
                        <button
                            type="button"
                            id="view-3d"
                            class="secondary tiny active">
                            3D Hall
                        </button>

                        <button
                            type="button"
                            id="view-2d"
                            class="secondary tiny">
                            2D Map
                        </button>
                    </div>

                    <button
                        id="clear-seats"
                        class="secondary tiny"
                        disabled>
                        Clear Selection
                    </button>
                </div>

                <!-- Three.js cinema hall -->
                <div
                    id="cinema3d-view"
                    class="cv3d-panel">
                </div>

                <!-- Original 2D seat map -->
                <div
                    id="seat-map-panel"
                    class="cv2d-panel"
                    hidden>

                    <div class="seat-screen">
                        CINEMA SCREEN
                    </div>

                    <div class="seatrows" id="seat-map"></div>

                    <div class="legend">
                        <span>
                            <i class="swatch" style="background:#708098"></i>
                            Available
                        </span>

                        <span>
                            <i class="swatch" style="background:#bb9350"></i>
                            VIP
                        </span>

                        <span>
                            <i class="swatch" style="background:#ef475e"></i>
                            Selected
                        </span>

                        <span>
                            <i class="swatch" style="background:#303747"></i>
                            Booked
                        </span>
                    </div>
                </div>

            </div>

            <aside class="panel sticky-side">

                <h2>Booking Summary</h2>

                <div class="line">
                    <span>Selected seats</span>
                    <strong id="selected-label">None</strong>
                </div>

                <div class="line">
                    <span>Tickets</span>
                    <strong id="ticket-price">0 EGP</strong>
                </div>

                <h3 style="margin-top:21px">
                    🍿 Snacks & Drinks
                </h3>

                <div class="snacks" id="snacks"></div>

                <div class="line">
                    <span>Snacks</span>
                    <strong id="snack-price">0 EGP</strong>
                </div>

                <div class="field">
                    <label for="promo">
                        Promo code (CINE10 / STUDENT15)
                    </label>

                    <div class="row">
                        <input
                            id="promo"
                            placeholder="Optional"
                            maxlength="20"
                            style="flex:1;min-width:90px">

                        <button
                            class="secondary"
                            id="apply-promo">
                            Apply
                        </button>
                    </div>
                </div>

                <div class="line">
                    <span>Discount</span>
                    <strong id="discount-price">0 EGP</strong>
                </div>

                <div class="line">
                    <strong>Total</strong>
                    <span class="price" id="full-price">0 EGP</span>
                </div>

                <div class="actions">
                    <button
                        id="continue"
                        class="primary"
                        disabled>
                        Proceed to Checkout →
                    </button>
                </div>

                <p class="muted small">
                    Prices are calculated again on the server when you confirm.
                </p>

            </aside>
        </section>
    `;

    document.getElementById('back-details').onclick =
        () => nav('details');

    const seatMap = document.getElementById('seat-map');
    const seatMapPanel = document.getElementById('seat-map-panel');
    const cinema3DPanel = document.getElementById('cinema3d-view');

    const view3DButton = document.getElementById('view-3d');
    const view2DButton = document.getElementById('view-2d');

    let cinema3D = null;

    // Change between the 3D hall and the original 2D map.
    function setView(view) {
        const is3D = view === '3d';

        cinema3DPanel.hidden = !is3D;
        seatMapPanel.hidden = is3D;

        view3DButton.classList.toggle('active', is3D);
        view2DButton.classList.toggle('active', !is3D);

        if (is3D && cinema3D) {
            cinema3D.resize();
        }
    }

    view3DButton.onclick = () => setView('3d');
    view2DButton.onclick = () => setView('2d');

    // A single selection function is shared by both views.
    function toggleSeat(seat) {

        if (taken.has(seat)) return;

        if (state.selectedSeats.includes(seat)) {
            state.selectedSeats =
                state.selectedSeats.filter(s => s !== seat);

        } else if (state.selectedSeats.length < 8) {
            state.selectedSeats.push(seat);

        } else {
            notify('Maximum 8 seats per booking.');
            return;
        }

        renderMap();
        update();
    }

    // Render the original 2D map and synchronize the 3D seats.

function renderMap() {

    const rows = 'ABCDEFGHIJKL'.split('');

    seatMap.innerHTML = rows.map(row => {

        const vip = 'KL'.includes(row);

        const count = vip ? 10 : 18;

        const cuts = vip ? [2, 8] : [4, 14];

        const seats = Array.from({ length: count }, (_, i) => {

            const seat = `${row}${i + 1}`;

            const blocked = taken.has(seat);

            const selected = state.selectedSeats.includes(seat);

            return `
                ${cuts.includes(i)
                    ? '<span class="aisle"></span>'
                    : ''}

                <button
                    title="Seat ${seat}"
                    aria-label="Seat ${seat}"
                    aria-pressed="${selected}"
                    class="
                        seat
                        ${vip ? 'vip' : ''}
                        ${blocked ? 'occupied' : ''}
                        ${selected ? 'selected' : ''}
                    "
                    ${blocked ? 'disabled' : ''}
                    data-seat="${seat}">

                    ${i + 1}

                </button>
            `;

        }).join('');

        return `
            <div class="seatrow">
                <span class="seatlabel">${row}</span>
                ${seats}
            </div>
        `;

    }).join('');

    seatMap.querySelectorAll('[data-seat]').forEach(button => {

        button.onclick = () => toggleSeat(button.dataset.seat);

    });

    if (cinema3D) {

        cinema3D.updateSeatState({
            occupied: [...taken],
            selected: [...state.selectedSeats]
        });
    }
}


    // Clear all selected seats.
    document.getElementById('clear-seats').onclick = () => {

        state.selectedSeats = [];

        renderMap();
        update();

        notify('Seat selection cleared.');
    };

    // Snacks.
    const food = document.getElementById('snacks');

    function renderSnacks() {

        food.innerHTML = state.products.map(product => `
            <div class="snack">

                <div>
                    ${esc(product.emoji)}
                    <b>${esc(product.name)}</b>

                    <br>

                    <span class="muted small">
                        ${money(product.price)}
                    </span>
                </div>

                <div class="counter">

                    <button
                        data-snack="${product.id}"
                        data-delta="-1"
                        aria-label="Remove ${esc(product.name)}">
                        −
                    </button>

                    <b>${state.snackQty[product.id] || 0}</b>

                    <button
                        data-snack="${product.id}"
                        data-delta="1"
                        aria-label="Add ${esc(product.name)}">
                        +
                    </button>

                </div>
            </div>
        `).join('');

        food.querySelectorAll('[data-snack]').forEach(button => {

            button.disabled = Boolean(state.rescheduleBooking);

            button.onclick = () => {

                if (state.rescheduleBooking) return;

                const id = button.dataset.snack;
                const delta = Number(button.dataset.delta);

                state.snackQty[id] = Math.max(
                    0,
                    Math.min(10, (state.snackQty[id] || 0) + delta)
                );

                renderSnacks();
                update();
            };
        });
    }

    // Update booking totals.
    function update() {

        const quote = calculatePreview(
            showtime,
            state.selectedSeats,
            state.products,
            state.snackQty,
            state.promo
        );

        state.quote = quote;

        document.getElementById('selected-label').textContent =
            state.selectedSeats.slice().sort().join(', ') || 'None';

        document.getElementById('ticket-price').textContent =
            money(quote.tickets);

        document.getElementById('snack-price').textContent =
            money(quote.snacks);

        document.getElementById('discount-price').textContent =
            '−' + money(quote.discount);

        document.getElementById('full-price').textContent =
            money(quote.total);

        document.getElementById('continue').disabled =
            !state.selectedSeats.length;

        document.getElementById('clear-seats').disabled =
            !state.selectedSeats.length;
    }

    // Promo codes.
    if (state.rescheduleBooking) {
        document.getElementById('promo').value = state.promo;
        document.getElementById('promo').disabled = true;
        document.getElementById('apply-promo').disabled = true;
    }

    document.getElementById('apply-promo').onclick = () => {

        const code = document
            .getElementById('promo')
            .value
            .trim()
            .toUpperCase();

        if (code && !['CINE10', 'STUDENT15'].includes(code)) {
            return notify('Invalid promo code.');
        }

        state.promo = code;

        notify(code ? `${code} applied` : 'Promo cleared');

        update();
    };

    // Checkout.
    document.getElementById('continue').onclick = () => {

        if (!state.user) {
            state.afterLogin = 'checkout';
            notify('Please sign in before checkout.');
            nav('login');
            return;
        }

        nav('checkout');
    };

    // Initialize the 3D hall.
    try {

        cinema3D = mountCinema3D(cinema3DPanel, {
            occupied: [...taken],
            selected: [...state.selectedSeats],

            onSeatClick: seat => {
                toggleSeat(seat);
            }
        });

        if (!cinema3D.available) {
            setView('2d');
            notify('3D unavailable. Using the 2D seat map.');
        }

    } catch (error) {

        console.error('Cinema 3D initialization failed:', error);

        setView('2d');

        notify('Could not load the 3D hall. Using the 2D map.');
    }

    // Release the WebGL resources when leaving the booking page.
    const cleanupObserver = new MutationObserver(() => {

        if (!app.contains(cinema3DPanel)) {

            cinema3D?.dispose();
            cleanupObserver.disconnect();
        }
    });

    cleanupObserver.observe(app, {
        childList: true
    });

    // Initial page rendering.
    renderMap();
    renderSnacks();
    update();

    setView(cinema3D?.available ? '3d' : '2d');
}
