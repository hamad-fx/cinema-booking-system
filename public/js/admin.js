
/** Admin dashboard and movie/showtime management. */
import {api, esc, money} from './api.js';
import {renderAnalytics, bindAnalytics} from './admin-analytics.js';

export async function showAdmin(state, nav, notify) {
  if (state.user?.role !== 'admin') {
    notify('Admin access required.');
    nav('home');
    return;
  }

  try {
    const [dashboard, movieResult, showtimeResult] = await Promise.all([
      api('/admin/stats'),
      api('/admin/movies'),
      api('/admin/showtimes')
    ]);

    const {stats, recent} = dashboard;
    let insights = null;

    const reopenManagement = Boolean(
      document.querySelector('[data-insight="management"].selected')
    );

    try {
      insights = await api('/admin/insights');
    } catch (err) {
      console.warn('Analytics unavailable:', err.message);
    }

    const movies = movieResult.movies || [];
    const showtimes = showtimeResult.showtimes || [];
    const activeMovies = movies.filter(m => Number(m.active) === 1);
    state.movies = [...activeMovies].sort((a, b) => a.id - b.id);

    const movieOptions = activeMovies.map(m =>
      `<option value="${m.id}">${esc(m.title)}</option>`
    ).join('');

    const movieRows = movies.map(m => `
      <tr>
        <td>${esc(m.title)}</td>
        <td>${esc(m.genre)}</td>
        <td>${m.duration} min</td>
        <td>${Number(m.active) === 1 ? 'Active' : 'Inactive'}</td>
        <td>
          ${Number(m.active) === 1 ? `
            <button class="secondary" type="button"
              data-edit-movie="${m.id}">Edit</button>
            <button class="secondary" type="button"
              data-deactivate-movie="${m.id}">Deactivate</button>
          ` : 'Unavailable'}
        </td>
      </tr>
    `).join('');

    const showtimeRows = showtimes.map(s => `
      <tr data-showtime-row
          data-search="${esc([
            s.movie_title, s.hall, s.show_date, s.show_time
          ].join(' ').toLowerCase())}">
        <td>${esc(s.movie_title)}</td>
        <td>${esc(s.hall)}</td>
        <td>${esc(s.show_date)}</td>
        <td>${esc(s.show_time)}</td>
        <td>${money(s.base_price)}</td>
        <td>${Number(s.active) === 1 ? 'Active' : 'Cancelled'}</td>
        <td>
          ${Number(s.active) === 1 ? `
            <button class="secondary" type="button"
              data-edit-showtime="${s.id}">Edit</button>
            <button class="secondary" type="button"
              data-deactivate-showtime="${s.id}">Cancel</button>
          ` : 'Unavailable'}
        </td>
      </tr>
    `).join('');

    document.getElementById('app').innerHTML = `
      <section class="section">
        <span class="eyebrow">Administration · Restricted</span>
        <h1 class="section-title">Cinema Operations Dashboard</h1>
        <p class="muted">
          Manage movies, showtimes and cinema operations.
          Revenue shown below is simulated booking revenue.
        </p>

        ${renderAnalytics(stats, insights)}

        <div id="admin-management" hidden>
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
                <input name="duration" type="number"
                  min="30" max="300" value="120" required>
              </div>
              <div class="field">
                <label>Release Date</label>
                <input name="release_date" type="date">
              </div>
              <div class="field">
                <label>Summary</label>
                <textarea name="summary" required
                  minlength="5" maxlength="1000" rows="3"></textarea>
              </div>
              <button class="primary">Create Movie</button>
            </form>
          </div>

          <div class="panel">
            <h2>Add Showtime</h2>
            <form id="add-show">
              <div class="field">
                <label>Movie</label>
                <select name="movie_id" required>${movieOptions}</select>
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
                <input name="show_date" id="admin-date"
                  type="date" required>
              </div>
              <div class="field">
                <label>Time</label>
                <input name="show_time" type="time"
                  value="18:00" required>
              </div>
              <div class="field">
                <label>Standard Price (EGP)</label>
                <input name="base_price" type="number"
                  min="50" max="1000" value="150" required>
              </div>
              <button class="primary">Create Showtime</button>
            </form>
          </div>
        </div>

        <div class="panel">
          <h2>Movie Management</h2>
          <div style="overflow-x:auto">
            <table class="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Genre</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${movieRows || '<tr><td colspan="5">No movies found</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Showtime popup launcher -->
        <div class="panel">
          <h2>Showtime Management</h2>
          <p class="muted">
            Search, edit and cancel cinema showtimes.
          </p>
          <button class="primary" type="button" id="open-showtimes">
            Manage Showtimes (${showtimes.length})
          </button>
        </div>

        <!-- Showtime popup -->
        <div id="showtime-modal" hidden
          style="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.75);padding:20px;overflow-y:auto;">

          <div class="panel"
            style="max-width:1100px;margin:30px auto;padding:24px;">

            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <div>
                <h2 style="margin:0;">Manage Showtimes</h2>
                <p class="muted">Search and manage all cinema showtimes.</p>
              </div>
              <button class="secondary" type="button" id="close-showtimes">
                Close
              </button>
            </div>

            <div class="field" style="margin:20px 0;">
              <label for="showtime-search">Search Showtimes</label>
              <input
                id="showtime-search"
                type="search"
                placeholder="Search by movie, hall, date or time..."
              >
            </div>

            <div style="overflow-x:auto;">
              <table class="table">
                <thead>
                  <tr>
                    <th>Movie</th>
                    <th>Hall</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="showtime-table-body">
                  ${showtimeRows || '<tr><td colspan="7">No showtimes found</td></tr>'}
                </tbody>
              </table>
            </div>

            <p id="showtime-empty" class="muted" hidden>
              No matching showtimes found.
            </p>
          </div>
        </div>

        <div class="panel" id="edit-movie-panel" hidden>
          <h2>Edit Movie</h2>
          <form id="edit-movie-form">
            <input type="hidden" name="movie_id">
            <div class="field">
              <label>Movie Title</label>
              <input name="title" required minlength="2" maxlength="100">
            </div>
            <div class="field">
              <label>Genre</label>
              <input name="genre" required minlength="3" maxlength="40">
            </div>
            <div class="field">
              <label>Duration in minutes</label>
              <input name="duration" type="number"
                min="30" max="300" required>
            </div>
            <div class="field">
              <label>Summary</label>
              <textarea name="summary" required
                minlength="5" maxlength="1000" rows="3"></textarea>
            </div>
            <button class="primary">Save Movie Changes</button>
            <button class="secondary" type="button"
              id="cancel-edit-movie">Close</button>
          </form>
        </div>

        <div class="panel" id="edit-showtime-panel" hidden>
          <h2>Edit Showtime</h2>
          <form id="edit-showtime-form">
            <input type="hidden" name="showtime_id">
            <div class="field">
              <label>Movie</label>
              <select name="movie_id" required>${movieOptions}</select>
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
              <input name="show_date" type="date" required>
            </div>
            <div class="field">
              <label>Time</label>
              <input name="show_time" type="time" required>
            </div>
            <div class="field">
              <label>Standard Price (EGP)</label>
              <input name="base_price" type="number"
                min="50" max="1000" required>
            </div>
            <button class="primary">Save Showtime Changes</button>
            <button class="secondary" type="button"
              id="cancel-edit-showtime">Close</button>
          </form>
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
                `).join('') : '<tr><td colspan="5">No bookings yet</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      </section>
    `;

    bindAnalytics(insights);

    if (reopenManagement) {
      document.querySelector('[data-insight="management"]')?.click();
    }

    const app = document.getElementById('admin-management');
    const modal = document.getElementById('showtime-modal');

    const dateInput = document.getElementById('admin-date');
    dateInput.min = new Date().toLocaleDateString('en-CA');
    dateInput.value = dateInput.min;

    // Open and close showtime popup
    document.getElementById('open-showtimes').onclick = () => {
      modal.hidden = false;
      document.getElementById('showtime-search').focus();
    };

    document.getElementById('close-showtimes').onclick = () => {
      modal.hidden = true;
    };

    modal.addEventListener('click', e => {
      if (e.target === modal) modal.hidden = true;
    });

    // Search showtimes
    document.getElementById('showtime-search').addEventListener('input', e => {
      const query = e.target.value.trim().toLowerCase();
      const rows = [...document.querySelectorAll('[data-showtime-row]')];
      let visibleCount = 0;

      rows.forEach(row => {
        const matches = row.dataset.search.includes(query);
        row.hidden = !matches;
        if (matches) visibleCount++;
      });

      document.getElementById('showtime-empty').hidden =
        visibleCount !== 0;
    });

    // Add movie
    document.getElementById('add-movie').onsubmit = async e => {
      e.preventDefault();
      const f = new FormData(e.target);

      try {
        await api('/admin/movies', {
          title: f.get('title'),
          genre: f.get('genre'),
          duration: Number(f.get('duration')),
          summary: f.get('summary'),
          release_date: f.get('release_date')
        });

        notify('Movie added successfully.');
        await showAdmin(state, nav, notify);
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

        notify('Showtime added successfully.');
        await showAdmin(state, nav, notify);
      } catch (err) {
        notify(err.message);
      }
    };

    // Edit movie
    document.getElementById('edit-movie-form').onsubmit = async e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const id = Number(f.get('movie_id'));

      try {
        await api(`/admin/movies/${id}/update`, {
          title: f.get('title'),
          genre: f.get('genre'),
          duration: Number(f.get('duration')),
          summary: f.get('summary')
        });

        notify('Movie updated successfully.');
        await showAdmin(state, nav, notify);
      } catch (err) {
        notify(err.message);
      }
    };

    // Edit showtime
    document.getElementById('edit-showtime-form').onsubmit = async e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const id = Number(f.get('showtime_id'));

      try {
        await api(`/admin/showtimes/${id}/update`, {
          movie_id: Number(f.get('movie_id')),
          hall: f.get('hall'),
          show_date: f.get('show_date'),
          show_time: f.get('show_time'),
          base_price: Number(f.get('base_price'))
        });

        notify('Showtime updated successfully.');
        await showAdmin(state, nav, notify);
      } catch (err) {
        notify(err.message);
      }
    };

    // Close edit forms
    document.getElementById('cancel-edit-movie').onclick = () => {
      document.getElementById('edit-movie-panel').hidden = true;
    };

    document.getElementById('cancel-edit-showtime').onclick = () => {
      document.getElementById('edit-showtime-panel').hidden = true;
    };

    // Management actions
    app.addEventListener('click', async e => {
      const movieEdit = e.target.closest('[data-edit-movie]');
      const movieDeactivate = e.target.closest('[data-deactivate-movie]');
      const showEdit = e.target.closest('[data-edit-showtime]');
      const showDeactivate = e.target.closest('[data-deactivate-showtime]');

      if (movieEdit) {
        const id = Number(movieEdit.dataset.editMovie);
        const movie = movies.find(m => Number(m.id) === id);
        if (!movie) return;

        const form = document.getElementById('edit-movie-form');
        form.elements.movie_id.value = movie.id;
        form.elements.title.value = movie.title;
        form.elements.genre.value = movie.genre;
        form.elements.duration.value = movie.duration;
        form.elements.summary.value = movie.summary;

        const panel = document.getElementById('edit-movie-panel');
        panel.hidden = false;
        panel.scrollIntoView({behavior: 'smooth', block: 'start'});
        return;
      }

      if (movieDeactivate) {
        const id = Number(movieDeactivate.dataset.deactivateMovie);

        if (!confirm('Deactivate this movie? It will no longer appear in the public catalog.')) {
          return;
        }

        try {
          await api(`/admin/movies/${id}/deactivate`, {});
          notify('Movie deactivated successfully.');
          await showAdmin(state, nav, notify);
        } catch (err) {
          notify(err.message);
        }
        return;
      }

      if (showEdit) {
        const id = Number(showEdit.dataset.editShowtime);
        const show = showtimes.find(s => Number(s.id) === id);
        if (!show) return;

        modal.hidden = true;

        const form = document.getElementById('edit-showtime-form');
        form.elements.showtime_id.value = show.id;
        form.elements.movie_id.value = show.movie_id;
        form.elements.hall.value = show.hall;
        form.elements.show_date.value = show.show_date;
        form.elements.show_time.value = show.show_time;
        form.elements.base_price.value = show.base_price;

        const panel = document.getElementById('edit-showtime-panel');
        panel.hidden = false;
        panel.scrollIntoView({behavior: 'smooth', block: 'start'});
        return;
      }

      if (showDeactivate) {
        const id = Number(showDeactivate.dataset.deactivateShowtime);

        if (!confirm('Cancel this showtime?')) return;

        try {
          await api(`/admin/showtimes/${id}/deactivate`, {});
          notify('Showtime cancelled successfully.');
          await showAdmin(state, nav, notify);
        } catch (err) {
          notify(err.message);
        }
      }
    });

  } catch (err) {
    notify(err.message || 'Could not load admin dashboard.');
  }
}
