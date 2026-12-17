
"""Admin services for managing cinema movies and showtimes."""

import re
from datetime import date

from .db import connect
from .service import ServiceError


VALID_HALLS = ('Hall 1', 'Hall 2', 'IMAX')


def validate_showtime(movie_id, hall, show_date, show_time, base_price):
    """Validate all showtime fields."""

    try:
        movie_id = int(movie_id)
        base_price = int(base_price)
    except (TypeError, ValueError):
        raise ServiceError('Invalid movie ID or price')

    hall = str(hall).strip()
    show_date = str(show_date).strip()
    show_time = str(show_time).strip()

    if movie_id < 1:
        raise ServiceError('Invalid movie ID')

    if hall not in VALID_HALLS:
        raise ServiceError('Invalid cinema hall')

    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', show_date):
        raise ServiceError('Invalid show date')

    try:
        parsed_date = date.fromisoformat(show_date)
    except ValueError:
        raise ServiceError('Invalid show date')

    if parsed_date < date.today():
        raise ServiceError('Show date cannot be in the past')

    if not re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d', show_time):
        raise ServiceError('Invalid show time')

    if not 50 <= base_price <= 1000:
        raise ServiceError('Price must be between 50 and 1000')

    return movie_id, hall, show_date, show_time, base_price


def update_showtime(showtime_id, data):
    """Update an existing active showtime."""

    if not isinstance(data, dict):
        raise ServiceError('Invalid showtime data')

    try:
        showtime_id = int(showtime_id)
    except (TypeError, ValueError):
        raise ServiceError('Invalid showtime ID')

    if showtime_id < 1:
        raise ServiceError('Invalid showtime ID')

    movie_id, hall, show_date, show_time, base_price = validate_showtime(
        data.get('movie_id'),
        data.get('hall'),
        data.get('show_date'),
        data.get('show_time'),
        data.get('base_price')
    )

    with connect() as db:
        existing = db.execute(
            'SELECT id FROM showtimes WHERE id=? AND active=1',
            (showtime_id,)
        ).fetchone()

        if not existing:
            raise ServiceError('Active showtime not found', 404)

        movie = db.execute(
            'SELECT id FROM movies WHERE id=? AND active=1',
            (movie_id,)
        ).fetchone()

        if not movie:
            raise ServiceError('Active movie not found', 404)

        try:
            db.execute(
                '''UPDATE showtimes
                   SET movie_id=?, hall=?, show_date=?, show_time=?, base_price=?
                   WHERE id=? AND active=1''',
                (movie_id, hall, show_date, show_time, base_price, showtime_id)
            )
        except Exception as error:
            if 'UNIQUE constraint failed' in str(error):
                raise ServiceError('This showtime already exists', 409)
            raise

    return {'updated': True, 'showtime_id': showtime_id}


def deactivate_showtime(showtime_id):
    """Deactivate a showtime without deleting its booking history."""

    try:
        showtime_id = int(showtime_id)
    except (TypeError, ValueError):
        raise ServiceError('Invalid showtime ID')

    if showtime_id < 1:
        raise ServiceError('Invalid showtime ID')

    with connect() as db:
        show = db.execute(
            'SELECT id FROM showtimes WHERE id=? AND active=1',
            (showtime_id,)
        ).fetchone()

        if not show:
            raise ServiceError('Active showtime not found', 404)

        confirmed = db.execute(
            '''SELECT COUNT(*) AS total
               FROM bookings
               WHERE showtime_id=? AND status='confirmed' ''',
            (showtime_id,)
        ).fetchone()['total']

        if confirmed:
            raise ServiceError(
                'Cannot deactivate a showtime with confirmed bookings',
                409
            )

        db.execute(
            'UPDATE showtimes SET active=0 WHERE id=?',
            (showtime_id,)
        )

    return {'deactivated': True, 'showtime_id': showtime_id}


def update_movie(movie_id, data):
    """Update an existing active movie."""

    if not isinstance(data, dict):
        raise ServiceError('Invalid movie data')

    try:
        movie_id = int(movie_id)
        duration = int(data.get('duration'))
    except (TypeError, ValueError):
        raise ServiceError('Invalid movie ID or duration')

    if movie_id < 1:
        raise ServiceError('Invalid movie ID')

    title = str(data.get('title', '')).strip()
    genre = str(data.get('genre', '')).strip()
    summary = str(data.get('summary', '')).strip()

    if not (
        2 <= len(title) <= 100
        and 3 <= len(genre) <= 40
        and 5 <= len(summary) <= 1000
        and 30 <= duration <= 300
    ):
        raise ServiceError('Enter valid movie details')

    with connect() as db:
        movie = db.execute(
            'SELECT id FROM movies WHERE id=? AND active=1',
            (movie_id,)
        ).fetchone()

        if not movie:
            raise ServiceError('Active movie not found', 404)

        db.execute(
            '''UPDATE movies
               SET title=?, genre=?, duration=?, summary=?
               WHERE id=? AND active=1''',
            (title, genre, duration, summary, movie_id)
        )

    return {'updated': True, 'movie_id': movie_id}


def deactivate_movie(movie_id):
    """Deactivate a movie without deleting its records."""

    try:
        movie_id = int(movie_id)
    except (TypeError, ValueError):
        raise ServiceError('Invalid movie ID')

    if movie_id < 1:
        raise ServiceError('Invalid movie ID')

    with connect() as db:
        movie = db.execute(
            'SELECT id FROM movies WHERE id=? AND active=1',
            (movie_id,)
        ).fetchone()

        if not movie:
            raise ServiceError('Active movie not found', 404)

        db.execute(
            'UPDATE movies SET active=0 WHERE id=? AND active=1',
            (movie_id,)
        )

    return {'deactivated': True, 'movie_id': movie_id}
