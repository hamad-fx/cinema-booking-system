
"""Movie booking domain services (members 1–4). Server always computes prices and seat availability."""

import re
import secrets
import sqlite3
from datetime import date, datetime
from .db import connect, as_dict


# ==================================================
# CINEMA SEAT CONFIGURATION - 200 SEATS
# ==================================================

SEAT_ROW_COLUMNS = {
    'A': 18,
    'B': 18,
    'C': 18,
    'D': 18,
    'E': 18,
    'F': 18,
    'G': 18,
    'H': 18,
    'I': 18,
    'J': 18,
    'K': 10,
    'L': 10
}

SEAT_ROWS = ''.join(SEAT_ROW_COLUMNS)
SEAT_COLUMNS = range(1, 19)

VALID_SEATS = {
    f'{row}{col}'
    for row, count in SEAT_ROW_COLUMNS.items()
    for col in range(1, count + 1)
}

MAX_SEATS = 8


class ServiceError(Exception):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.status = status


def list_movies(search='', genre=''):
    with connect() as db:
        return [as_dict(x) for x in db.execute('''SELECT * FROM movies WHERE active=1
             AND LOWER(title) LIKE ? AND (?='' OR genre=?) ORDER BY id''',
             (f'%{search.strip().lower()}%', genre, genre))]


def list_showtimes(movie_id, requested_date=''):
    with connect() as db:
        return [as_dict(x) for x in db.execute('''SELECT s.*,m.title movie_title FROM showtimes s
            JOIN movies m ON m.id=s.movie_id WHERE s.movie_id=? AND s.active=1 AND m.active=1
            AND s.show_date>=? AND (?='' OR s.show_date=?)
            ORDER BY s.show_date,s.show_time,s.hall''',
            (movie_id, date.today().isoformat(), requested_date, requested_date))]


# ==================================================
# SHARED 2D AND 3D SEAT MAP
# ==================================================

def get_seatmap(showtime_id):
    with connect() as db:
        row = db.execute('''SELECT s.*,m.title movie_title FROM showtimes s
          JOIN movies m ON m.id=s.movie_id WHERE s.id=? AND s.active=1''',
          (showtime_id,)).fetchone()

        if not row:
            raise ServiceError('Showtime not found', 404)

        occupied = [
            x['seat']
            for x in db.execute(
                'SELECT seat FROM booking_seats WHERE showtime_id=?',
                (showtime_id,)
            )
        ]

        return {
            'showtime': as_dict(row),
            'occupied': occupied,
            'vip_rows': ['K', 'L'],
            'rows': list(SEAT_ROWS),
            'columns': 18,
            'row_columns': SEAT_ROW_COLUMNS
        }


def calculate_quote(db, showtime_id, seats, snacks=None, promo=''):
    if not isinstance(seats, list) or not (1 <= len(seats) <= MAX_SEATS) or any(not isinstance(x, str) or x not in VALID_SEATS for x in seats) or len(set(seats)) != len(seats):
        raise ServiceError('Select 1–8 unique valid seats')

    show = db.execute('''SELECT s.*,m.title movie_title FROM showtimes s
        JOIN movies m ON m.id=s.movie_id
        WHERE s.id=? AND s.active=1 AND m.active=1''',(showtime_id,)).fetchone()

    if not show or show['show_date'] < date.today().isoformat():
        raise ServiceError('Showtime unavailable', 404)

    ticket_prices = {
        s: show['base_price'] + (70 if s[0] in 'KL' else 0)
        for s in seats
    }

    items = []
    snack_total = 0

    if snacks is None:
        snacks = []

    if not isinstance(snacks, list) or len(snacks) > 10:
        raise ServiceError('Invalid snack items')

    ids_seen = set()

    for item in snacks:
        if not isinstance(item, dict):
            raise ServiceError('Invalid snack item')

        try:
            sid, qty = int(item['id']), int(item['quantity'])
        except (KeyError, ValueError, TypeError):
            raise ServiceError('Invalid snack item')

        if sid in ids_seen or not 1 <= qty <= 10:
            raise ServiceError('Invalid snack quantity')

        ids_seen.add(sid)

        s = db.execute(
            'SELECT * FROM snacks WHERE id=?',
            (sid,)
        ).fetchone()

        if not s:
            raise ServiceError('Snack not found', 404)

        items.append({
            'id': sid,
            'quantity': qty,
            'price': s['price'],
            'name': s['name']
        })

        snack_total += qty * s['price']

    promo = str(promo or '').strip().upper()

    if promo not in ('', 'CINE10', 'STUDENT15'):
        raise ServiceError('Invalid promo code')

    subtotal = sum(ticket_prices.values()) + snack_total

    discount_percent = {
        '': 0,
        'CINE10': 10,
        'STUDENT15': 15
    }[promo]

    discount = (subtotal * discount_percent) // 100

    return {
        'tickets': sum(ticket_prices.values()),
        'snacks': snack_total,
        'discount': discount,
        'total': subtotal - discount,
        'ticket_prices': ticket_prices,
        'snack_items': items,
        'promo': promo
    }


def create_booking(user_id, data):
    if not isinstance(data, dict):
        raise ServiceError('Invalid booking')

    try:
        showtime_id = int(data.get('showtime_id'))
    except (KeyError, ValueError, TypeError):
        raise ServiceError('Choose a showtime')

    seats = data.get('seats')

    # Begin an immediate transaction to serialize bookings.
    # UNIQUE seat keys provide a second defense.

    db = connect()

    try:
        db.execute('BEGIN IMMEDIATE')

        quote = calculate_quote(
            db,
            showtime_id,
            seats,
            data.get('snacks'),
            data.get('promo', '')
        )

        used = db.execute(
            'SELECT seat FROM booking_seats WHERE showtime_id=?',
            (showtime_id,)
        ).fetchall()

        occupied = {x['seat'] for x in used}

        if occupied.intersection(seats):
            raise ServiceError(
                'One or more seats were just booked. Choose other seats.',
                409
            )

        guest = db.execute(
            'SELECT name FROM users WHERE id=?',
            (user_id,)
        ).fetchone()

        if not guest:
            raise ServiceError('Login required', 401)

        code = 'CV-' + secrets.token_hex(5).upper()

        cur = db.execute(
            '''INSERT INTO bookings(
                code,
                user_id,
                showtime_id,
                total,
                discount,
                promo_code,
                guest_name
            )
            VALUES(?,?,?,?,?,?,?)''',
            (
                code,
                user_id,
                showtime_id,
                quote['total'],
                quote['discount'],
                quote['promo'],
                guest['name']
            )
        )

        booking_id = cur.lastrowid

        db.executemany(
            '''INSERT INTO booking_seats(
                showtime_id,
                seat,
                booking_id,
                price
            )
            VALUES(?,?,?,?)''',
            [
                (
                    showtime_id,
                    seat,
                    booking_id,
                    quote['ticket_prices'][seat]
                )
                for seat in seats
            ]
        )

        db.executemany(
            '''INSERT INTO booking_snacks(
                booking_id,
                snack_id,
                quantity,
                price
            )
            VALUES(?,?,?,?)''',
            [
                (
                    booking_id,
                    x['id'],
                    x['quantity'],
                    x['price']
                )
                for x in quote['snack_items']
            ]
        )

        db.commit()

        return {
            'id': booking_id,
            'code': code,
            'total': quote['total']
        }

    except sqlite3.IntegrityError:
        db.rollback()
        raise ServiceError('Seats are no longer available', 409)

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


def get_bookings(user_id):
    with connect() as db:
        bookings = []

        for row in db.execute(
            '''SELECT b.*,m.id movie_id,m.title movie_title,m.emoji movie_emoji,
               s.show_date,s.show_time,s.hall
               FROM bookings b
               JOIN showtimes s ON s.id=b.showtime_id
               JOIN movies m ON m.id=s.movie_id
               WHERE b.user_id=?
               ORDER BY b.id DESC''',
            (user_id,)
        ).fetchall():

            item = as_dict(row)

            item['seats'] = [
                x['seat']
                for x in db.execute(
                    'SELECT seat FROM booking_seats WHERE booking_id=? ORDER BY seat',
                    (item['id'],)
                )
            ]

            item['snack_items'] = [
                as_dict(x)
                for x in db.execute(
                    '''SELECT sn.id,sn.name,bs.quantity,bs.price
                       FROM booking_snacks bs
                       JOIN snacks sn ON sn.id=bs.snack_id
                       WHERE bs.booking_id=?''',
                    (item['id'],)
                )
            ]

            bookings.append(item)

        return bookings


def cancel_booking(user_id, booking_id):
    with connect() as db:

        row = db.execute(
            '''SELECT b.id,b.status,s.show_date,s.show_time
               FROM bookings b
               JOIN showtimes s ON s.id=b.showtime_id
               WHERE b.id=? AND b.user_id=?''',
            (booking_id, user_id)
        ).fetchone()

        if not row:
            raise ServiceError('Booking not found', 404)

        if row['status'] != 'confirmed':
            raise ServiceError('Booking already cancelled')

        # Demo cancellation policy:
        # Permitted until the calendar day of the show.

        if row['show_date'] <= date.today().isoformat():
            raise ServiceError(
                'Bookings cannot be cancelled on the show date'
            )

        db.execute(
            "UPDATE bookings SET status='cancelled' WHERE id=?",
            (booking_id,)
        )

        db.execute(
            'DELETE FROM booking_seats WHERE booking_id=?',
            (booking_id,)
        )

        return {'cancelled': True}

def reschedule_booking(user_id, data):
    """Reschedule an existing confirmed booking."""

    if not isinstance(data, dict):
        raise ServiceError('Invalid rescheduling request')

    try:
        booking_id = int(data.get('booking_id'))
        showtime_id = int(data.get('showtime_id'))
    except (TypeError, ValueError):
        raise ServiceError('Invalid booking or showtime')

    seats = data.get('seats')

    db = connect()

    try:
        db.execute('BEGIN IMMEDIATE')

        # 1. Validate booking ownership
        booking = db.execute(
            '''SELECT b.*, s.movie_id,
                      s.show_date, s.show_time
               FROM bookings b
               JOIN showtimes s
               ON s.id = b.showtime_id
               WHERE b.id = ? AND b.user_id = ?''',
            (booking_id, user_id)
        ).fetchone()

        if not booking:
            raise ServiceError('Booking not found', 404)

        # 2. Validate booking status
        if booking['status'] != 'confirmed':
            raise ServiceError(
                'Only confirmed bookings can be rescheduled'
            )

        # 3. Prevent rescheduling expired bookings
        old_show_datetime = datetime.fromisoformat(
            f"{booking['show_date']}T{booking['show_time']}"
        )

        if old_show_datetime <= datetime.now():
            raise ServiceError(
                'Past bookings cannot be rescheduled'
            )

        # 4. Validate new showtime
        new_show = db.execute(
            '''SELECT s.*
               FROM showtimes s
               JOIN movies m ON m.id = s.movie_id
               WHERE s.id = ?
               AND s.active = 1
               AND m.active = 1''',
            (showtime_id,)
        ).fetchone()

        if not new_show:
            raise ServiceError('Showtime unavailable', 404)

        if new_show['movie_id'] != booking['movie_id']:
            raise ServiceError(
                'You can only reschedule the same movie'
            )

        new_show_datetime = datetime.fromisoformat(
            f"{new_show['show_date']}T{new_show['show_time']}"
        )

        if new_show_datetime <= datetime.now():
            raise ServiceError(
                'Choose a future showtime'
            )

        if showtime_id == booking['showtime_id']:
            raise ServiceError(
                'Choose a different showtime'
            )

        # 5. Preserve existing snacks and promo code
        snacks = [
            {
                'id': row['snack_id'],
                'quantity': row['quantity']
            }
            for row in db.execute(
                '''SELECT snack_id, quantity
                   FROM booking_snacks
                   WHERE booking_id = ?''',
                (booking_id,)
            )
        ]

        # 6. Recalculate booking price
        quote = calculate_quote(
            db,
            showtime_id,
            seats,
            snacks,
            booking['promo_code'] or ''
        )

        # 7. Check seat availability
        occupied = {
            row['seat']
            for row in db.execute(
                '''SELECT seat
                   FROM booking_seats
                   WHERE showtime_id = ?
                   AND booking_id != ?''',
                (showtime_id, booking_id)
            )
        }

        if occupied.intersection(seats):
            raise ServiceError(
                'Selected seats are no longer available',
                409
            )

        old_total = booking['total']

        # 8. Release old seats
        db.execute(
            'DELETE FROM booking_seats WHERE booking_id = ?',
            (booking_id,)
        )

        # 9. Reserve new seats
        db.executemany(
            '''INSERT INTO booking_seats(
                   showtime_id,
                   seat,
                   booking_id,
                   price
               )
               VALUES (?, ?, ?, ?)''',
            [
                (
                    showtime_id,
                    seat,
                    booking_id,
                    quote['ticket_prices'][seat]
                )
                for seat in seats
            ]
        )

        # 10. Update existing snack prices
        db.executemany(
            '''UPDATE booking_snacks
               SET price = ?
               WHERE booking_id = ?
               AND snack_id = ?''',
            [
                (item['price'], booking_id, item['id'])
                for item in quote['snack_items']
            ]
        )

        # 11. Update the original booking
        db.execute(
            '''UPDATE bookings
               SET showtime_id = ?,
                   total = ?,
                   discount = ?,
                   promo_code = ?
               WHERE id = ?''',
            (
                showtime_id,
                quote['total'],
                quote['discount'],
                quote['promo'],
                booking_id
            )
        )

        db.commit()

        return {
            'rescheduled': True,
            'id': booking_id,
            'code': booking['code'],
            'old_showtime_id': booking['showtime_id'],
            'new_showtime_id': showtime_id,
            'old_total': old_total,
            'new_total': quote['total'],
            'price_difference': quote['total'] - old_total,
            'seats': seats
        }

    except sqlite3.IntegrityError:
        db.rollback()
        raise ServiceError(
            'Seats are no longer available', 409
        )

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()

def review_movie(user_id, data):
    try:
        movie_id, stars = int(data.get('movie_id')), int(data.get('stars'))

    except (TypeError, ValueError):
        raise ServiceError('Invalid movie or rating')

    comment = str(data.get('comment', '')).strip()

    if not (1 <= stars <= 5) or not (3 <= len(comment) <= 500):
        raise ServiceError(
            'Rating must be 1–5 and comment must be 3–500 characters'
        )

    with connect() as db:

        if not db.execute(
            'SELECT id FROM movies WHERE id=? AND active=1',
            (movie_id,)
        ).fetchone():

            raise ServiceError('Movie not found', 404)

        db.execute(
            '''INSERT INTO reviews(user_id,movie_id,stars,comment)
               VALUES(?,?,?,?)
               ON CONFLICT(user_id,movie_id)
               DO UPDATE SET
               stars=excluded.stars,
               comment=excluded.comment''',
            (user_id, movie_id, stars, comment)
        )

    return {'saved': True}


# WATCHLIST FUNCTIONS

def add_to_watchlist(user_id, movie_id):
    db = connect()
    try:
        movie = db.execute(
            'SELECT id FROM movies WHERE id=?',
            (movie_id,)
        ).fetchone()

        if not movie:
            raise ServiceError('Movie not found', 404)

        db.execute(
            'INSERT OR IGNORE INTO watchlist (user_id, movie_id) VALUES (?, ?)',
            (user_id, movie_id)
        )
        db.commit()

        return {'success': True, 'message': 'Movie added to watchlist'}
    finally:
        db.close()


def remove_from_watchlist(user_id, movie_id):
    db = connect()
    try:
        db.execute(
            'DELETE FROM watchlist WHERE user_id=? AND movie_id=?',
            (user_id, movie_id)
        )
        db.commit()

        return {'success': True, 'message': 'Movie removed from watchlist'}
    finally:
        db.close()


def get_watchlist(user_id):
    db = connect()
    try:
        movies = db.execute(
            '''SELECT movies.*
            FROM watchlist
            JOIN movies ON watchlist.movie_id = movies.id
            WHERE watchlist.user_id = ?
            ORDER BY watchlist.created_at DESC''',
            (user_id,)
        ).fetchall()

        return [as_dict(movie) for movie in movies]
    finally:
        db.close()
