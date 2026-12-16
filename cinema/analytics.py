
"""Admin analytics and lifetime cinema performance."""

from datetime import datetime
from .db import connect
from .service import VALID_SEATS


def get_admin_insights():

    movies = {}
    products = {}
    confirmed_bookings = []

    now = datetime.now().strftime('%Y-%m-%d %H:%M')

    with connect() as db:

        # Keep all queries in one consistent database snapshot.
        db.execute('BEGIN')

        # 1. Load active and archived movies.

        movie_rows = db.execute("""
            SELECT id, title, active, release_date
            FROM movies
            ORDER BY title
        """).fetchall()

        for row in movie_rows:

            movies[row['id']] = {
                'id': row['id'],
                'title': row['title'],
                'active': bool(row['active']),
                'release_date': row['release_date'],
                'showtimes_scheduled': 0,
                'showtimes_past': 0,
                'confirmed_bookings': 0,
                'tickets_sold': 0,
                'ticket_revenue': 0,
                'concession_revenue': 0,
                'lifetime_revenue': 0
            }

        # 2. Count scheduled and past showtimes.

        showtimes = db.execute("""
            SELECT movie_id, show_date, show_time
            FROM showtimes
            WHERE active = 1
        """).fetchall()

        for show in showtimes:

            movie = movies[show['movie_id']]

            movie['showtimes_scheduled'] += 1

            show_datetime = (
                f"{show['show_date']} {show['show_time']}"
            )

            if show_datetime < now:
                movie['showtimes_past'] += 1
                # Calculate occupancy for upcoming active showtimes.

        occupancy_rows = db.execute("""
            SELECT
                s.id,
                COUNT(bs.booking_id) AS booked_seats
            FROM showtimes s
            JOIN movies m ON m.id = s.movie_id
            LEFT JOIN bookings b
                ON b.showtime_id = s.id
                AND b.status = 'confirmed'
            LEFT JOIN booking_seats bs
                ON bs.booking_id = b.id
            WHERE s.active = 1
                AND m.active = 1
                AND (s.show_date || ' ' || s.show_time) >= ?
            GROUP BY s.id
        """, (now,)).fetchall()

        upcoming_showtimes = len(occupancy_rows)

        seats_per_showtime = len(VALID_SEATS)

        total_capacity = (
            upcoming_showtimes * seats_per_showtime
        )

        booked_seats = sum(
            row['booked_seats']
            for row in occupancy_rows
        )

        available_seats = max(
            0, total_capacity - booked_seats
        )

        occupancy_rate = round(
            booked_seats / total_capacity * 100, 2
        ) if total_capacity else 0
        # 3. Load confirmed bookings only.

        bookings = db.execute("""
            SELECT
                b.id,
                b.code,
                b.total,
                b.discount,
                u.email,
                m.id AS movie_id,
                m.title AS movie_title
            FROM bookings b
            JOIN users u ON u.id = b.user_id
            JOIN showtimes s ON s.id = b.showtime_id
            JOIN movies m ON m.id = s.movie_id
            WHERE b.status = 'confirmed'
            ORDER BY b.id DESC
        """).fetchall()

        # 4. Calculate revenue for each booking.

        for booking in bookings:

            movie = movies[booking['movie_id']]

            seats = db.execute("""
                SELECT price
                FROM booking_seats
                WHERE booking_id = ?
            """, (booking['id'],)).fetchall()

            snacks = db.execute("""
                SELECT
                    sn.id,
                    sn.name,
                    bs.quantity,
                    bs.price
                FROM booking_snacks bs
                JOIN snacks sn ON sn.id = bs.snack_id
                WHERE bs.booking_id = ?
                ORDER BY sn.id
            """, (booking['id'],)).fetchall()

            ticket_gross = sum(
                seat['price'] for seat in seats
            )

            snack_gross = sum(
                snack['quantity'] * snack['price']
                for snack in snacks
            )

            subtotal = ticket_gross + snack_gross

            total = booking['total']

            # Allocate the booking discount proportionally
            # between tickets and concessions.

            ticket_net = (
                total * ticket_gross // subtotal
                if subtotal > 0 else 0
            )

            snack_net = total - ticket_net

            movie['confirmed_bookings'] += 1

            movie['tickets_sold'] += len(seats)

            movie['ticket_revenue'] += ticket_net

            movie['concession_revenue'] += snack_net

            movie['lifetime_revenue'] += total

            # 5. Calculate product revenue for active movies.

            if movie['active'] and snack_gross > 0:

                remaining = snack_net
                remaining_gross = snack_gross

                for snack in snacks:

                    gross = (
                        snack['quantity'] * snack['price']
                    )

                    net = (
                        remaining * gross // remaining_gross
                        if remaining_gross > 0 else 0
                    )

                    remaining -= net
                    remaining_gross -= gross

                    product_id = snack['id']

                    if product_id not in products:

                        products[product_id] = {
                            'name': snack['name'],
                            'quantity': 0,
                            'revenue': 0
                        }

                    products[product_id]['quantity'] += (
                        snack['quantity']
                    )

                    products[product_id]['revenue'] += net

            # 6. Store confirmed booking details.

            confirmed_bookings.append({
                'code': booking['code'],
                'movie_title': booking['movie_title'],
                'email': booking['email'],
                'tickets': len(seats),
                'total': total
            })

    # 7. Separate current movies from lifetime history.

    all_movies = list(movies.values())

    active_movies = [
        movie for movie in all_movies
        if movie['active']
    ]

    active_ticket_revenue = sum(
        movie['ticket_revenue']
        for movie in active_movies
    )

    active_concession_revenue = sum(
        movie['concession_revenue']
        for movie in active_movies
    )

    # 8. Rank movies by lifetime revenue.

    all_movies.sort(
        key=lambda movie: movie['lifetime_revenue'],
        reverse=True
    )

    active_products = sorted(
        products.values(),
        key=lambda product: product['revenue'],
        reverse=True
    )

    # 9. Return analytics data to the frontend.

    return {
        'occupancy': {
            'rate': occupancy_rate,
            'booked_seats': booked_seats,
            'available_seats': available_seats,
            'total_capacity': total_capacity,
            'upcoming_showtimes': upcoming_showtimes,
            'seats_per_showtime': seats_per_showtime
        },

        'active_movies': len(active_movies),

        'confirmed_bookings': len(confirmed_bookings),

        'active_ticket_revenue': active_ticket_revenue,

        'active_concession_revenue':
            active_concession_revenue,

        'active_revenue':
            active_ticket_revenue +
            active_concession_revenue,

        'lifetime_revenue': sum(
            movie['lifetime_revenue']
            for movie in all_movies
        ),

        'active_products': active_products,

        'movies': all_movies,

        'bookings': confirmed_bookings
    }
