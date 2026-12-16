
import { esc, money } from './api.js';

export function renderAnalytics(stats) {
    const metrics = [
        {
            label: 'Total Revenue',
            value: money(stats.revenue),
            icon: '💰'
        },
        {
            label: 'Confirmed Bookings',
            value: stats.bookings,
            icon: '🎟️'
        },
        {
            label: 'Total Movies',
            value: stats.movies,
            icon: '🎬'
        },
        {
            label: 'Total Showtimes',
            value: stats.shows,
            icon: '🕒'
        }
    ];

    return `
        <section class="admin-analytics">
            <h2>Business Analytics</h2>
            <p class="analytics-subtitle">
                Monitor cinema performance and booking revenue.
            </p>

            <div class="analytics-grid">
                ${metrics.map(metric => `
                    <div class="analytics-card">
                        <div class="analytics-icon">
                            ${metric.icon}
                        </div>

                        <span class="analytics-label">
                            ${esc(metric.label)}
                        </span>

                        <strong class="analytics-value">
                            ${esc(metric.value)}
                        </strong>
                    </div>
                `).join('')}
            </div>

            <p class="analytics-subtitle">
                Revenue represents simulated confirmed bookings.
            </p>
        </section>
    `;
}
