
/** Admin movie/showtime management and analytics dashboard. */

import { api, esc, money } from './api.js';
import { renderAnalytics } from './admin-analytics.js';

export async function showAdmin(state, nav, notify) {

    // Check admin permissions
    if (state.user?.role !== 'admin') {
        notify('Admin access required.');
        nav('home');
        return;
    }

    // Fetch dashboard data
    const { stats, recent } = await api('/admin/stats');

    const options = state.movies.map(m => `
        <option value="${m.id}">
            ${esc(m.title)}
        </option>
    `).join('');

    // Render admin dashboard
    document.getElementById('app').innerHTML = `

        <section class="section">

            <span class="eyebrow">
                Administration · Restricted
            </span>

            <h1 class="section-title">
                Cinema Operations Dashboard
            </h1>

            <p class="muted">
                Manage movies, showtimes and cinema performance.
            </p>

            ${renderAnalytics(stats)}

            <div class="admin-forms">

                <div class="panel">

                    <h2>Add Movie</h2>

                    <form id="add-movie">

                        <div class="field">
                            <label>Movie Title</label>
                            <input name="title" required minlength="2">
                        </div>

                        <div class="field">
                            <label>Genre</label>
                            <select name="genre">
                                <option>Sci-Fi</option>
                                <option>Action</option>
                                <option>Drama</option>
                                <option>Animation</option>
                                <option>Thriller</option>
                            </select>
                        </div>

                        <div class="field">
                            <label>Duration in minutes</label>
                            <input name="duration"
                                   type="number"
                                   min="30"
                                   max="300"
                                   value="120"
                                   required>
                        </div>

                        <div class="field">
                            <label>Summary</label>
                            <textarea name="summary"
                                      required
                                      minlength="5"
                                      maxlength="1000"
                                      rows="3"></textarea>
                        </div>

                        <button class="primary">
                            Create Movie
                        </button>

                    </form>

                </div>

                <div class="panel">

                    <h2>Add Showtime</h2>

                    <form id="add-show">

                        <div class="field">
                            <label>Movie</label>
                            <select name="movie_id">
                                ${options}
                            </select>
                        </div>

                        <div class="field">
                            <label>Cinema Hall</label>
                            <select name="hall">
                                <option>Hall 1</option>
                                <option>Hall 2</option>
                                <option>IMAX</option>
                            </select>
                        </div>

                        <div class="field">
                            <label>Date</label>
                            <input name="show_date"
                                   id="admin-date"
                                   type="date"
                                   required>
                        </div>

                        <div class="field">
                            <label>Time</label>
                            <input name="show_time"
                                   type="time"
                                   value="18:00"
                                   required>
                        </div>

                        <div class="field">
                            <label>Standard Price (EGP)</label>
                            <input name="base_price"
                                   type="number"
                                   min="50"
                                   max="1000"
                                   value="150"
                                   required>
                        </div>

                        <button class="primary">
                            Create Showtime
                        </button>

                    </form>

                </div>

            </div>

            <div class="panel">

                <h2>Recent Bookings</h2>

                <div style="overflow-x:auto">

                    <table class="table">

                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Movie</th>
                                <th>Customer</th>
                                <th>Status</th>
                                <th>Total</th>
                            </tr>
                        </thead>

                        <tbody>

                            ${recent.length ? recent.map(b => `
                                <tr>
                                    <td>${esc(b.code)}</td>
                                    <td>${esc(b.movie_title)}</td>
                                    <td>${esc(b.email)}</td>
                                    <td>${esc(b.status)}</td>
                                    <td>${money(b.total)}</td>
                                </tr>
                            `).join('') : `
                                <tr>
                                    <td colspan="5">
                                        No bookings yet
                                    </td>
                                </tr>
                            `}

                        </tbody>

                    </table>

                </div>

            </div>

        </section>
    `;

    // Set minimum showtime date
    const dateInput = document.getElementById('admin-date');

    dateInput.min = new Date().toLocaleDateString('en-CA');
    dateInput.value = dateInput.min;

    // Add movie
    document.getElementById('add-movie').onsubmit = async e => {

        e.preventDefault();

        const f = new FormData(e.target);

        try {

            await api('/admin/movies', {
                title: f.get('title'),
                genre: f.get('genre'),
                duration: Number(f.get('duration')),
                summary: f.get('summary')
            });

            const r = await api('/movies');

            state.movies = r.movies;

            notify('Movie added.');

            showAdmin(state, nav, notify);

        } catch (err) {
            notify(err.message);
        }

    };

    // Add showtime
    document.getElementById('add-show').onsubmit = async e => {

        e.preventDefault();

        const f = new FormData(e.target);

        try {

            await api('/admin/showtimes', {
                movie_id: Number(f.get('movie_id')),
                hall: f.get('hall'),
                show_date: f.get('show_date'),
                show_time: f.get('show_time'),
                base_price: Number(f.get('base_price'))
            });

            notify('Showtime added.');

            showAdmin(state, nav, notify);

        } catch (err) {
            notify(err.message);
        }

    };

}
