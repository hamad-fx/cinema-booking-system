
import { esc, money } from './api.js';

const colors = [
    '#facc15',
    '#38bdf8',
    '#34d399',
    '#a78bfa',
    '#fb7185',
    '#fb923c'
];

function number(value) {
    return Math.max(0, Number(value) || 0);
}

function counter(value, currency = false) {
    return `
        <span
            data-count="${number(value)}"
            data-currency="${currency}">
            ${currency ? '0 EGP' : '0'}
        </span>
    `;
}

function barChart(title, items, currency = false) {

    const max = Math.max(
        1,
        ...items.map(item => number(item.value))
    );

    return `
        <div class="visual-chart">

            <h3>${esc(title)}</h3>

            ${items.length ? items.map((item, i) => `

                <div class="chart-row">

                    <div class="chart-row-header">

                        <span>${esc(item.label)}</span>

                        <strong>
                            ${counter(item.value, currency)}
                        </strong>

                    </div>

                    <div class="chart-track">

                        <div
                            class="chart-fill"
                            data-width="${number(item.value) / max * 100}"
                            style="background:${colors[i % colors.length]}">
                        </div>

                    </div>

                </div>

            `).join('') : `
                <p class="muted">No data available.</p>
            `}

        </div>
    `;
}

function donutChart(title, items) {

    const total = items.reduce(
        (sum, item) => sum + number(item.value), 0
    );

    let offset = 0;

    const segments = items.map((item, i) => {

        const percent = total
            ? number(item.value) / total * 100
            : 0;

        const start = offset;

        offset += percent;

        return `
            <circle
                class="donut-segment"
                cx="100"
                cy="100"
                r="75"
                fill="none"
                stroke="${colors[i % colors.length]}"
                stroke-width="24"
                pathLength="100"
                stroke-dasharray="0 100"
                stroke-dashoffset="${-start}"
                data-percent="${percent}"
            />
        `;
    }).join('');

    return `
        <div class="visual-chart">

            <h3>${esc(title)}</h3>

            <div class="donut-wrapper">

                <svg viewBox="0 0 200 200"
                     class="donut-svg">

                    <circle
                        cx="100"
                        cy="100"
                        r="75"
                        fill="none"
                        stroke="#293140"
                        stroke-width="24"
                    />

                    <g transform="rotate(-90 100 100)">
                        ${segments}
                    </g>

                </svg>

                <div class="donut-center">

                    <small>Total Revenue</small>

                    <strong>
                        ${counter(total, true)}
                    </strong>

                </div>

            </div>

            <div class="chart-legend">

                ${items.map((item, i) => `

                    <div class="legend-row">

                        <span class="legend-dot"
                            style="background:${colors[i % colors.length]}">
                        </span>

                        <span>${esc(item.label)}</span>

                        <strong>
                            ${counter(item.value, true)}
                        </strong>

                    </div>

                `).join('')}

            </div>

        </div>
    `;
}

function occupancyChart(occupancy = {}) {

    const rate = number(occupancy.rate);

    const booked = number(occupancy.booked_seats);

    const available = number(occupancy.available_seats);

    const capacity = number(occupancy.total_capacity);

    const showtimes = number(occupancy.upcoming_showtimes);

    const seatsPerShowtime = number(
        occupancy.seats_per_showtime
    );

    return `
        <div class="visual-chart">

            <h3>Upcoming Showtime Occupancy</h3>

            <p class="muted">
                Confirmed seat reservations for
                upcoming active showtimes.
            </p>

            <div class="donut-wrapper">

                <svg viewBox="0 0 200 200"
                     class="donut-svg">

                    <circle
                        cx="100"
                        cy="100"
                        r="75"
                        fill="none"
                        stroke="#293140"
                        stroke-width="24"
                    />

                    <g transform="rotate(-90 100 100)">

                        <circle
                            class="donut-segment"
                            cx="100"
                            cy="100"
                            r="75"
                            fill="none"
                            stroke="#facc15"
                            stroke-width="24"
                            pathLength="100"
                            stroke-dasharray="0 100"
                            data-percent="${Math.min(rate, 100)}"
                        />

                    </g>

                </svg>

                <div class="donut-center">

                    <small>Occupancy Rate</small>

                    <strong>
                        ${rate.toFixed(1)}%
                    </strong>

                </div>

            </div>

            <div class="chart-legend">

                <div class="legend-row">

                    <span class="legend-dot"
                          style="background:#facc15">
                    </span>

                    <span>Booked Seats</span>

                    <strong>${counter(booked)}</strong>

                </div>

                <div class="legend-row">

                    <span class="legend-dot"
                          style="background:#293140">
                    </span>

                    <span>Available Seats</span>

                    <strong>${counter(available)}</strong>

                </div>

                <div class="legend-row">

                    <span>Total Capacity</span>

                    <strong>${counter(capacity)}</strong>

                </div>

                <div class="legend-row">

                    <span>Upcoming Showtimes</span>

                    <strong>${counter(showtimes)}</strong>

                </div>

                <div class="legend-row">

                    <span>Seats per Showtime</span>

                    <strong>
                        ${counter(seatsPerShowtime)}
                    </strong>

                </div>

            </div>

            ${capacity === 0 ? `
                <p class="muted">
                    No upcoming showtimes available.
                </p>
            ` : ''}

        </div>
    `;
}

function renderTable(headers, rows) {

    return `
        <div class="insights-scroll">

            <table class="table">

                <thead>
                    <tr>
                        ${headers.map(h => `
                            <th>${esc(h)}</th>
                        `).join('')}
                    </tr>
                </thead>

                <tbody>

                    ${rows.length ? rows.map(row => `
                        <tr>
                            ${row.map(cell => `
                                <td>${esc(cell)}</td>
                            `).join('')}
                        </tr>
                    `).join('') : `
                        <tr>
                            <td colspan="${headers.length}">
                                No records available
                            </td>
                        </tr>
                    `}

                </tbody>

            </table>

        </div>
    `;
}

function animateCharts(container) {

    const duration = 1400;

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            container.querySelectorAll('[data-width]')
                .forEach(bar => {

                    bar.style.width =
                        `${bar.dataset.width}%`;

                });

            container.querySelectorAll('[data-percent]')
                .forEach(circle => {

                    const percent =
                        Number(circle.dataset.percent);

                    circle.style.strokeDasharray =
                        `${percent} ${100 - percent}`;

                });

        });

    });

    container.querySelectorAll('[data-count]')
        .forEach(element => {

            const target = number(element.dataset.count);

            const currency =
                element.dataset.currency === 'true';

            function display(value) {

                element.textContent = currency
                    ? money(value)
                    : value.toLocaleString('en-EG');

            }

            if (reducedMotion) {
                display(target);
                return;
            }

            const start = performance.now();

            function update(now) {

                if (!element.isConnected) return;

                const progress = Math.min(
                    (now - start) / duration, 1
                );

                const eased =
                    1 - Math.pow(1 - progress, 3);

                const value = Math.round(
                    target * eased
                );

                display(value);

                if (progress < 1) {
                    requestAnimationFrame(update);
                }

            }

            requestAnimationFrame(update);

        });
}

export function renderAnalytics(stats, insights = null) {

    const tabs = [
        {
            id: 'revenue',
            icon: '💰',
            label: 'Total Revenue',
            value: insights
                ? money(insights.active_revenue)
                : 'Unavailable'
        },
        {
            id: 'bookings',
            icon: '🎟️',
            label: 'Confirmed Bookings',
            value: insights?.confirmed_bookings
                ?? stats.bookings
        },
        {
            id: 'movies',
            icon: '🎬',
            label: 'Total Movies',
            value: insights?.active_movies
                ?? stats.movies
        },
        {
            id: 'lifetime',
            icon: '📊',
            label: 'Lifetime Insights',
            value: 'All-time Analytics'
        },
        {
            id: 'management',
            icon: '⚙️',
            label: 'Management',
            value: 'Manage Cinema'
        }
    ];

    return `
        <section class="admin-analytics">

            <div class="dashboard-tabs">

                ${tabs.map(tab => `

                    <button
                        type="button"
                        class="dashboard-tab"
                        data-insight="${tab.id}"
                        aria-expanded="false">

                        <span class="dashboard-icon">
                            ${tab.icon}
                        </span>

                        <span class="analytics-label">
                            ${esc(tab.label)}
                        </span>

                        <strong class="dashboard-value">
                            ${esc(tab.value)}
                        </strong>

                        <span class="analytics-hint">
                            Explore →
                        </span>

                    </button>

                `).join('')}

            </div>

            <div id="insight-detail"
                 class="dashboard-content"
                 hidden>
            </div>

        </section>
    `;
}

export function bindAnalytics(insights = null) {

    const detail =
        document.getElementById('insight-detail');

    const management =
        document.getElementById('admin-management');

    const buttons =
        document.querySelectorAll('[data-insight]');

    if (!detail) return;

    if (management) management.hidden = true;

    buttons.forEach(button => {

        button.addEventListener('click', () => {

            const selected = button.dataset.insight;

            const wasOpen =
                button.classList.contains('selected');

            buttons.forEach(item => {

                item.classList.remove('selected');

                item.setAttribute(
                    'aria-expanded', 'false'
                );

            });

            detail.hidden = true;
            detail.innerHTML = '';

            if (management) management.hidden = true;

            if (wasOpen) return;

            button.classList.add('selected');

            button.setAttribute(
                'aria-expanded', 'true'
            );

            // MANAGEMENT TAB

            if (selected === 'management') {

                if (management) {
                    management.hidden = false;
                }

                return;
            }

            detail.hidden = false;

            if (!insights) {

                detail.innerHTML = `
                    <p>Analytics data is unavailable.</p>
                `;

                return;
            }

            const movies = insights.movies ?? [];

            const activeMovies = movies.filter(
                movie => movie.active
            );

            // REVENUE TAB

            if (selected === 'revenue') {

                const sources = [
                    {
                        label: 'Movie Tickets',
                        value: insights.active_ticket_revenue
                    },
                    ...(insights.active_products ?? [])
                        .map(product => ({
                            label: product.name,
                            value: product.revenue
                        }))
                ];

                detail.innerHTML = `

                    <h2>Revenue Analytics</h2>

                    <p class="muted">
                        Confirmed booking revenue
                        from currently active movies.
                    </p>

                    <div class="visual-grid">

                        ${donutChart(
                            'Revenue Sources',
                            sources
                        )}

                        ${barChart(
                            'Ticket Revenue by Movie',
                            activeMovies.map(movie => ({
                                label: movie.title,
                                value: movie.ticket_revenue
                            })),
                            true
                        )}

                    </div>

                `;
            }

            // BOOKINGS TAB

            if (selected === 'bookings') {

                detail.innerHTML = `

                    <h2>Confirmed Bookings</h2>
                    ${occupancyChart(insights.occupancy)}
                    ${barChart(
                        'Bookings by Movie',
                        movies
                            .filter(m => m.confirmed_bookings > 0)
                            .map(movie => ({
                                label: movie.title,
                                value: movie.confirmed_bookings
                            }))
                    )}

                    <details class="booking-details">

                        <summary>
                            View individual bookings
                        </summary>

                        ${renderTable(
                            [
                                'Code',
                                'Movie',
                                'Customer',
                                'Tickets',
                                'Total'
                            ],
                            (insights.bookings ?? []).map(b => [
                                b.code,
                                b.movie_title,
                                b.email,
                                b.tickets,
                                money(b.total)
                            ])
                        )}

                    </details>

                `;
            }

            // MOVIES TAB

            if (selected === 'movies') {

                detail.innerHTML = `

                    <h2>Currently Showing Movies</h2>

                    <div class="movie-insights-grid">

                        ${activeMovies.map(movie => `

                            <div class="movie-insight-card">

                                <span class="movie-insight-icon">
                                    🎬
                                </span>

                                <h3>${esc(movie.title)}</h3>

                                <p class="muted">
                                    Release Date:
                                    ${esc(
                                        movie.release_date
                                        || 'Not recorded'
                                    )}
                                </p>

                                <strong class="movie-show-count">
                                    ${counter(movie.showtimes_past)}
                                </strong>

                                <small>
                                    Past Scheduled Shows
                                </small>

                                <p class="muted">
                                    Total Scheduled:
                                    ${counter(movie.showtimes_scheduled)}
                                </p>

                            </div>

                        `).join('')}

                    </div>

                    ${barChart(
                        'Past Scheduled Shows by Movie',
                        activeMovies.map(movie => ({
                            label: movie.title,
                            value: movie.showtimes_past
                        }))
                    )}

                    <p class="muted">
                        Past scheduled shows are not verified
                        completed screenings.
                    </p>

                `;
            }

            // LIFETIME INSIGHTS TAB

            if (selected === 'lifetime') {

                const rankedMovies = [...movies].sort(
                    (a, b) =>
                        b.lifetime_revenue - a.lifetime_revenue
                );

                detail.innerHTML = `

                    <h2>Lifetime Cinema Insights</h2>

                    <p class="muted">
                        Historical performance including
                        archived movies.
                    </p>

                    <div class="lifetime-total">

                        <small>Lifetime Revenue</small>

                        <strong>
                            ${counter(
                                insights.lifetime_revenue,
                                true
                            )}
                        </strong>

                    </div>

                    ${barChart(
                        'All-Time Movie Revenue Ranking',
                        rankedMovies.map(movie => ({
                            label: movie.title +
                                (movie.active
                                    ? ' · Active'
                                    : ' · Archived'),
                            value: movie.lifetime_revenue
                        })),
                        true
                    )}

                    <p class="muted">
                        Revenue is recorded booking value,
                        not net profit or collected cash.
                    </p>

                `;
            }

            animateCharts(detail);

        });

    });
}
