
/** Member 1: browse movies, favorites, watchlist and reviews. */
import {api, esc} from './api.js';

export async function showCatalog(
  state,
  nav,
  notify,
  favoritesOnly = false,
  unused = false,
  watchlistOnly = false
) {
  const app = document.getElementById('app');
  let currentPage = 1;
  const moviesPerPage = 6;

  if (!state.watchlist) state.watchlist = [];
  if (!state.favorites) state.favorites = [];

  const collectionOnly = favoritesOnly || watchlistOnly;

  const collectionName = watchlistOnly ? 'Watchlist' : 'Favorites';

  app.innerHTML = `${collectionOnly ? `
    <section class="favorites-hero">
      <span class="eyebrow">YOUR PERSONAL COLLECTION</span>
      <h1>My <em>${collectionName}</em></h1>
      <p class="muted">
        ${watchlistOnly
          ? 'Keep track of the movies you want to watch.'
          : 'All the movies you love, collected in one place.'}
      </p>

      <div class="favorites-stats">
        <div class="favorite-stat">
          <span class="favorite-stat-number" id="collection-count">0</span>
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
        <span class="eyebrow">
          ${watchlistOnly ? 'YOUR WATCHLIST' : favoritesOnly ? 'YOUR COLLECTION' : 'NOW SHOWING'}
        </span>

        <h2 class="section-title">
          ${watchlistOnly ? 'Movies to Watch' : favoritesOnly ? 'Your Saved Movies' : 'Movies at CineVerse'}
        </h2>

        <p class="muted small">
          ${watchlistOnly
            ? 'Your personal list of movies you plan to watch.'
            : favoritesOnly
              ? 'Your favorite movies, all together.'
              : 'Discover movies and find your next cinema experience.'}
        </p>
      </div>

      <span class="chip">
        ${watchlistOnly ? '🎬 My Watchlist' : favoritesOnly ? '♥ My Collection' : '🎟 Book your experience'}
      </span>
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

      ${collectionOnly ? `
        <select id="movie-sort" aria-label="Sort collection">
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

      <button type="button" id="reset-filters" class="secondary">
        Reset Filters
      </button>
    </div>

    <p id="results-count" class="muted small"></p>
    <div id="movie-grid" class="grid"></div>
    <div id="movie-pagination"></div>
  </section>
  `;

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

    const rating = collectionOnly
      ? 0
      : Number(document.getElementById('movie-rating').value) || 0;

    const savedIds = watchlistOnly
      ? state.watchlist
      : state.favorites;

    const movies = state.movies.filter(m => {
      const matchesSearch =
        String(m.title || '').toLowerCase().includes(search) ||
        String(m.genre || '').toLowerCase().includes(search) ||
        String(m.summary || '').toLowerCase().includes(search);

      const matchesGenre = !genre || m.genre === genre;
      const matchesRating = rating === 0 || Number(m.rating) >= rating;

      const matchesCollection =
        !collectionOnly || savedIds.includes(Number(m.id));

      return (
        matchesSearch &&
        matchesGenre &&
        matchesRating &&
        matchesCollection
      );
    });

    if (collectionOnly) {
      const collectionMovies = state.movies.filter(m =>
        savedIds.includes(Number(m.id))
      );

      const validRatings = collectionMovies
        .map(m => Number(m.rating))
        .filter(r => Number.isFinite(r) && r > 0);

      const averageRating = validRatings.length
        ? (
            validRatings.reduce((sum, r) => sum + r, 0) /
            validRatings.length
          ).toFixed(1)
        : '0.0';

      const genreCount = new Set(
        collectionMovies.map(m => m.genre).filter(Boolean)
      ).size;

      document.getElementById('collection-count').textContent =
        collectionMovies.length;

      document.getElementById('favorite-average').textContent =
        averageRating;

      document.getElementById('favorite-genres').textContent =
        genreCount;
    }

    const totalMovies = collectionOnly
      ? state.movies.filter(m => savedIds.includes(Number(m.id))).length
      : state.movies.length;

    document.getElementById('results-count').textContent =
      `Showing ${movies.length} of ${totalMovies} movies`;

    const displayedMovies = [...movies];
    const totalPages = Math.ceil(movies.length / moviesPerPage);

    currentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
);

    if (collectionOnly) {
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
      const startIndex = (currentPage - 1) * moviesPerPage;

    const pageMovies = displayedMovies.slice(
    startIndex,
    startIndex + moviesPerPage
);
    grid.innerHTML = pageMovies.length
      ? pageMovies.map(m => {
          const isFavorite = state.favorites.includes(Number(m.id));
          const isWatchlisted = state.watchlist.includes(Number(m.id));

          return `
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
                  ${esc((m.summary || '').slice(0, 78))}${(m.summary || '').length > 78 ? '…' : ''}
                </p>

                <div class="card-actions">
                  <button class="primary" data-view="${m.id}">
                    View & Book →
                  </button>

                  <button
                    class="iconbtn ${isFavorite ? 'liked' : ''}"
                    data-favorite="${m.id}"
                    aria-label="${isFavorite ? 'Remove from favorites' : 'Add to favorites'}"
                    title="${isFavorite ? 'Remove from favorites' : 'Add to favorites'}"
                  >
                    ${isFavorite ? '♥' : '♡'}
                  </button>

                  <button
                    class="iconbtn ${isWatchlisted ? 'liked' : ''}"
                    data-watchlist="${m.id}"
                    aria-label="${isWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}"
                    title="${isWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}"
                  >
                    ${isWatchlisted ? '✓' : '+'}
                  </button>
                </div>
              </div>
            </article>
          `;
        }).join('')
      : `
        <div class="empty favorites-empty">
          ${collectionOnly
            ? totalMovies === 0
              ? `<span class="empty-icon">${watchlistOnly ? '🎬' : '♡'}</span>
                 <h3>${watchlistOnly ? 'Your watchlist is empty!' : 'Your collection is waiting!'}</h3>
                 <p>${watchlistOnly
                   ? 'Add movies you want to watch later.'
                   : 'You haven’t saved any favorite movies yet.'}</p>
                 <button class="primary" id="browse-movies">Discover Movies</button>`
              : 'No saved movies match your search or filters.'
            : 'No movies match your search.'}
        </div>
      `;
    const pagination = document.getElementById('movie-pagination');

pagination.innerHTML = totalPages > 1 ? `
  <div class="actions" style="justify-content:center; margin:24px 0; gap:8px">
    <button class="secondary" id="prev-page"
      ${currentPage === 1 ? 'disabled' : ''}>
      ← Previous
    </button>

    ${Array.from({length: totalPages}, (_, i) => `
      <button
        class="${currentPage === i + 1 ? 'primary' : 'secondary'}"
        data-page="${i + 1}">
        ${i + 1}
      </button>
    `).join('')}

    <button class="secondary" id="next-page"
      ${currentPage === totalPages ? 'disabled' : ''}>
      Next →
    </button>
  </div>
` : '';

document.getElementById('prev-page')?.addEventListener('click', () => {
  currentPage--;
  draw();
});

document.getElementById('next-page')?.addEventListener('click', () => {
  currentPage++;
  draw();
});

pagination.querySelectorAll('[data-page]').forEach(button => {
  button.onclick = () => {
    currentPage = Number(button.dataset.page);
    draw();
  };
});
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

    // FAVORITES BUTTON
    grid.querySelectorAll('[data-favorite]').forEach(button => {
      button.onclick = async () => {
        if (!state.user) {
          state.afterLogin = favoritesOnly ? 'favorites' : 'home';
          notify('Log in to save favorites.');
          nav('login');
          return;
        }

        try {
          await api(`/favorites/${button.dataset.favorite}`, {});

          const fresh = await api('/favorites');
          state.favorites = fresh.movie_ids || [];

          draw();

        } catch (e) {
          notify(e.message);
        }
      };
    });

    // WATCHLIST BUTTON
    grid.querySelectorAll('[data-watchlist]').forEach(button => {
      button.onclick = async () => {
        if (!state.user) {
          state.afterLogin = watchlistOnly ? 'watchlist' : 'home';
          notify('Log in to manage your watchlist.');
          nav('login');
          return;
        }

        try {
          const movieId = Number(button.dataset.watchlist);
          const alreadyAdded = state.watchlist.includes(movieId);

          if (alreadyAdded) {
            await api('/watchlist/remove', {
              movie_id: movieId
            });
          } else {
            await api('/watchlist', {
              movie_id: movieId
            });
          }

          const fresh = await api('/watchlist');

          state.watchlist = (fresh.watchlist || []).map(movie =>
            Number(movie.id)
          );

          notify(
            state.watchlist.includes(movieId)
              ? 'Added to your watchlist!'
              : 'Removed from your watchlist.'
          );

          draw();

        } catch (e) {
          notify(e.message);
        }
      };
    });
  }

  draw();

document.getElementById('movie-search').oninput = () => {
  currentPage = 1;
  draw();
};

document.getElementById('movie-genre').onchange = () => {
  currentPage = 1;
  draw();
};

  if (collectionOnly) {
    document.getElementById('movie-sort').onchange = () => {
  currentPage = 1;
  draw();
};
  } else {
    document.getElementById('movie-rating').onchange = () => {
  currentPage = 1;
  draw();
};
  }

  document.getElementById('reset-filters').onclick = () => {
    document.getElementById('movie-search').value = '';
    document.getElementById('movie-genre').value = '';

    if (collectionOnly) {
      document.getElementById('movie-sort').value = 'default';
    } else {
      document.getElementById('movie-rating').value = '';
    }

    draw();
  };
}
