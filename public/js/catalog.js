
/** Member 1: browse movies, filtering, favorites and review discovery. */
import {api, esc} from './api.js';

export async function showCatalog(state, nav, notify, favoritesOnly = false) {
  const app = document.getElementById('app');

  app.innerHTML = `${favoritesOnly ? `
    <section class="favorites-hero">
      <span class="eyebrow">YOUR PERSONAL COLLECTION</span>
      <h1>My <em>Favorites</em></h1>
      <p class="muted">All the movies you love, collected in one place.</p>
      <div class="favorites-stats">
        <div class="favorite-stat">
          <span class="favorite-stat-number" id="favorite-count">0</span>
          <span class="muted small">Saved Movies</span>
        </div>
        <div class="favorite-stat">
          <span class="favorite-stat-number" id="favorite-average">0.0</span>
          <span class="muted small">Average Rating</span>
        </div>
        <div class="favorite-stat">
          <span class="favorite-stat-number" id="favorite-genres">0</span>
          <span class="muted small">Genres</span>
        </div>
      </div>
    </section>
  ` : `
    <section class="hero">
      <div>
        <span class="eyebrow">THE CINEMA EXPERIENCE</span>
        <h1>Big screen.<br><em>Big stories.</em></h1>
        <p>Find your next favorite movie, pick the best seats, and own the moment.</p>
        <button class="primary" id="explore">Explore Movies →</button>
      </div>
      <div class="hero-art" aria-hidden="true">🎬</div>
    </section>
  `}
  <section class="section" id="catalog">
    <div class="title-row">
      <div>
        <span class="eyebrow">${favoritesOnly ? 'YOUR COLLECTION' : 'NOW SHOWING'}</span>
        <h2 class="section-title">${favoritesOnly ? 'Your Saved Movies' : 'Movies at CineVerse'}</h2>
        <p class="muted small">${favoritesOnly
          ? 'Your favorite movies, all together.'
          : 'Discover movies and find your next cinema experience.'}</p>
      </div>
      <span class="chip">${favoritesOnly ? '♥ My Collection' : '🎟 Book your experience'}</span>
    </div>

    <div class="filters">
      <input
        id="movie-search"
        placeholder="Search movies by title, genre or description..."
        aria-label="Search movies"
      >

      <select id="movie-genre" aria-label="Filter by genre">
        <option value="">All Genres</option>
        ${[...new Set(state.movies.map(m => m.genre))]
          .map(g => `<option value="${esc(g)}">${esc(g)}</option>`)
          .join('')}
      </select>

      ${favoritesOnly ? `
        <select id="movie-sort" aria-label="Sort favorite movies">
          <option value="default">Default Order</option>
          <option value="title-asc">Title: A to Z</option>
          <option value="title-desc">Title: Z to A</option>
          <option value="rating-desc">Highest Rating</option>
          <option value="rating-asc">Lowest Rating</option>
        </select>
      ` : `
        <select id="movie-rating" aria-label="Filter by minimum rating">
          <option value="">All Ratings</option>
          <option value="7">7+ Stars</option>
          <option value="8">8+ Stars</option>
          <option value="9">9+ Stars</option>
        </select>
      `}

      <button type="button" id="reset-filters" class="secondary">Reset Filters</button>
    </div>

    <p id="results-count" class="muted small"></p>
    <div id="movie-grid" class="grid"></div>
  </section>`;

  const exploreButton = document.getElementById('explore');

  if (exploreButton) {
    exploreButton.onclick = () => {
      document.getElementById('catalog').scrollIntoView({
        behavior: 'smooth'
      });
    };
  }

  const grid = document.getElementById('movie-grid');

  function draw() {
    const search = document
      .getElementById('movie-search')
      .value.trim()
      .toLowerCase();

    const genre = document.getElementById('movie-genre').value;

    const rating = favoritesOnly
      ? 0
      : Number(document.getElementById('movie-rating').value) || 0;

    const movies = state.movies.filter(m => {
      const matchesSearch =
        String(m.title || '').toLowerCase().includes(search) ||
        String(m.genre || '').toLowerCase().includes(search) ||
        String(m.summary || '').toLowerCase().includes(search);

      const matchesGenre = !genre || m.genre === genre;
      const matchesRating = Number(m.rating) >= rating;
      const matchesFavorites =
        !favoritesOnly || (state.favorites || []).includes(m.id);

      return (
        matchesSearch &&
        matchesGenre &&
        matchesRating &&
        matchesFavorites
      );
    });

    if (favoritesOnly) {
      const favoriteMovies = state.movies.filter(
        m => (state.favorites || []).includes(m.id)
      );

      const validRatings = favoriteMovies
        .map(m => Number(m.rating))
        .filter(r => Number.isFinite(r) && r > 0);

      const averageRating = validRatings.length
        ? (validRatings.reduce((sum, r) => sum + r, 0) / validRatings.length).toFixed(1)
        : '0.0';

      const genreCount = new Set(
        favoriteMovies.map(m => m.genre).filter(Boolean)
      ).size;

      document.getElementById('favorite-count').textContent =
        favoriteMovies.length;

      document.getElementById('favorite-average').textContent =
        averageRating;

      document.getElementById('favorite-genres').textContent =
        genreCount;
    }

    const totalMovies = favoritesOnly
      ? state.movies.filter(m => (state.favorites || []).includes(m.id)).length
      : state.movies.length;

    document.getElementById('results-count').textContent =
      `Showing ${movies.length} of ${totalMovies} movies`;

    const displayedMovies = [...movies];

    if (favoritesOnly) {
      const sort = document.getElementById('movie-sort').value;

      if (sort === 'title-asc') {
        displayedMovies.sort((a, b) =>
          a.title.localeCompare(b.title)
        );
      } else if (sort === 'title-desc') {
        displayedMovies.sort((a, b) =>
          b.title.localeCompare(a.title)
        );
      } else if (sort === 'rating-desc') {
        displayedMovies.sort((a, b) =>
          Number(b.rating) - Number(a.rating)
        );
      } else if (sort === 'rating-asc') {
        displayedMovies.sort((a, b) =>
          Number(a.rating) - Number(b.rating)
        );
      }
    }

    grid.innerHTML = displayedMovies.length
      ? displayedMovies.map(m => `
        <article class="card">
          <div
            class="poster"
            style="--accent:${/^#[\da-f]{6}$/i.test(m.accent) ? m.accent : '#704e6c'}"
          >
            <span class="rating">★ ${esc(m.rating)}</span>
            <span class="art">${esc(m.emoji)}</span>
            <span class="poster-title">${esc(m.title)}</span>
          </div>

          <div class="card-body">
            <h3>${esc(m.title)}</h3>
            <p class="muted small">
              ${esc(m.genre)} · ${m.duration} min
            </p>
            <p class="muted small">
              ${esc(m.summary.slice(0, 78))}${m.summary.length > 78 ? '…' : ''}
            </p>

            <div class="card-actions">
              <button class="primary" data-view="${m.id}">
                View & Book →
              </button>

              <button
                class="iconbtn ${(state.favorites || []).includes(m.id) ? 'liked' : ''}"
                data-favorite="${m.id}"
                aria-label="${(state.favorites || []).includes(m.id) ? 'Remove from favorites' : 'Add to favorites'}"
                title="${(state.favorites || []).includes(m.id) ? 'Remove from favorites' : 'Add to favorites'}"
              >
                ${(state.favorites || []).includes(m.id) ? '♥' : '♡'}
              </button>
            </div>
          </div>
        </article>
      `).join('')
      : `<div class="empty favorites-empty">
          ${favoritesOnly
            ? (totalMovies === 0
              ? '<span class="empty-icon">♡</span><h3>Your collection is waiting!</h3><p>You haven’t saved any favorite movies yet.</p><button class="primary" id="browse-movies">Discover Movies</button>'
              : 'No favorite movies match your search or filters.')
            : 'No movies match your search.'}
        </div>`;

    const browseButton = document.getElementById('browse-movies');

    if (browseButton) {
      browseButton.onclick = () => nav('home');
    }

    grid.querySelectorAll('[data-view]').forEach(button => {
      button.onclick = () => {
        state.movieId = Number(button.dataset.view);
        nav('details');
      };
    });

    grid.querySelectorAll('[data-favorite]').forEach(button => {
      button.onclick = async () => {
        if (!state.user) {
          notify('Log in to save favorites.');
          nav('login');
          return;
        }

        try {
          await api(`/favorites/${button.dataset.favorite}`, {});

          const fresh = await api('/favorites');
          state.favorites = fresh.movie_ids;

          draw();
        } catch (e) {
          notify(e.message);
        }
      };
    });
  }

  draw();

  document.getElementById('movie-search').oninput = draw;
  document.getElementById('movie-genre').onchange = draw;

  if (favoritesOnly) {
    document.getElementById('movie-sort').onchange = draw;
  } else {
    document.getElementById('movie-rating').onchange = draw;
  }

  document.getElementById('reset-filters').onclick = () => {
    document.getElementById('movie-search').value = '';
    document.getElementById('movie-genre').value = '';

    if (favoritesOnly) {
      document.getElementById('movie-sort').value = 'default';
    } else {
      document.getElementById('movie-rating').value = '';
    }

    draw();
  };
}
