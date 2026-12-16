
"""Integration tests for advanced cinema analytics."""

import json
import os
import tempfile
import threading
import unittest
import uuid

from datetime import date, timedelta
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from unittest.mock import patch

from cinema import db
from server import Handler, seed_admin_from_environment


class AnalyticsIntegrationTests(unittest.TestCase):

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)

        db_patch = patch.object(
            db,
            'DB_PATH',
            os.path.join(self.tmp.name, 'analytics.sqlite3')
        )
        db_patch.start()
        self.addCleanup(db_patch.stop)

        env_patch = patch.dict(os.environ, {
            'DEMO_ADMIN_EMAIL': 'admin@analytics.test',
            'DEMO_ADMIN_PASSWORD': 'AnalyticsTestPassword#123'
        })
        env_patch.start()
        self.addCleanup(env_patch.stop)

        db.init_db()
        seed_admin_from_environment()

        self.httpd = ThreadingHTTPServer(
            ('127.0.0.1', 0), Handler
        )

        self.base = (
            f'http://127.0.0.1:'
            f'{self.httpd.server_address[1]}'
        )

        self.thread = threading.Thread(
            target=self.httpd.serve_forever,
            daemon=True
        )
        self.thread.start()
        self.addCleanup(self.stop_server)

        self.cookie = ''

        tomorrow = (
            date.today() + timedelta(days=1)
        ).isoformat()

        shows = self.request(
            'GET',
            '/api/showtimes?movie_id=1'
        )['showtimes']

        self.show = next(
            s for s in shows
            if s['show_date'] == tomorrow
        )

    def stop_server(self):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=5)

    def request(
        self, method, path, payload=None, expect=200
    ):
        headers = {}

        if payload is not None:
            headers['Content-Type'] = 'application/json'

        if self.cookie:
            headers['Cookie'] = self.cookie

        req = Request(
            self.base + path,
            method=method,
            headers=headers,
            data=(
                json.dumps(payload).encode()
                if payload is not None else None
            )
        )

        try:
            with urlopen(req, timeout=10) as response:
                status = response.status
                result = json.load(response)

                cookie = response.headers.get('Set-Cookie')

                if cookie:
                    self.cookie = cookie.split(';', 1)[0]

        except HTTPError as error:
            status = error.code
            result = json.load(error)

        self.assertEqual(
            status,
            expect,
            f'Expected {expect}, got {status}: {result}'
        )

        return result

    def register_customer(self):
        self.cookie = ''

        return self.request(
            'POST',
            '/api/auth/register',
            {
                'name': 'Analytics Tester',
                'email': (
                    f'test-{uuid.uuid4().hex[:10]}'
                    '@example.com'
                ),
                'password': 'LongPassword#123'
            },
            expect=201
        )

    def login_admin(self):
        self.cookie = ''

        return self.request(
            'POST',
            '/api/auth/login',
            {
                'email': 'admin@analytics.test',
                'password': 'AnalyticsTestPassword#123'
            }
        )

    def insights(self):
        return self.request(
            'GET', '/api/admin/insights'
        )

    def create_booking(
        self, seats, snacks=None, promo=''
    ):
        return self.request(
            'POST',
            '/api/bookings',
            {
                'showtime_id': self.show['id'],
                'seats': seats,
                'snacks': snacks or [],
                'promo': promo
            },
            expect=201
        )['booking']

    def test_analytics_requires_admin(self):
        self.request(
            'GET',
            '/api/admin/insights',
            expect=401
        )

        self.register_customer()

        self.request(
            'GET',
            '/api/admin/insights',
            expect=403
        )

        self.login_admin()

        result = self.insights()

        self.assertIn('lifetime_revenue', result)
        self.assertIn('movies', result)

    def test_empty_analytics(self):
        self.login_admin()

        result = self.insights()

        self.assertEqual(result['active_revenue'], 0)
        self.assertEqual(result['lifetime_revenue'], 0)
        self.assertEqual(result['confirmed_bookings'], 0)
        self.assertEqual(result['bookings'], [])
        self.assertEqual(result['active_products'], [])

    def test_confirmed_booking_revenue(self):
        self.register_customer()

        booking = self.create_booking(['A1', 'A2'])

        self.login_admin()

        result = self.insights()

        self.assertEqual(
            result['active_revenue'],
            booking['total']
        )

        self.assertEqual(
            result['active_ticket_revenue'],
            booking['total']
        )

        self.assertEqual(
            result['active_concession_revenue'], 0
        )

        self.assertEqual(
            result['lifetime_revenue'],
            booking['total']
        )

        self.assertEqual(
            result['confirmed_bookings'], 1
        )

        movie = next(
            m for m in result['movies']
            if m['id'] == 1
        )

        self.assertEqual(movie['tickets_sold'], 2)
        self.assertEqual(movie['confirmed_bookings'], 1)

    def test_cancelled_booking_excluded(self):
        self.register_customer()

        booking = self.create_booking(['B1'])

        self.request(
            'POST',
            f"/api/bookings/{booking['id']}/cancel",
            {}
        )

        self.login_admin()

        result = self.insights()

        self.assertEqual(result['confirmed_bookings'], 0)
        self.assertEqual(result['active_revenue'], 0)
        self.assertEqual(result['lifetime_revenue'], 0)

    def test_discount_and_concession_revenue(self):
        self.register_customer()

        snack = self.request(
            'GET', '/api/snacks'
        )['snacks'][0]

        booking = self.create_booking(
            ['A1'],
            snacks=[
                {
                    'id': snack['id'],
                    'quantity': 2
                }
            ],
            promo='CINE10'
        )

        ticket_gross = self.show['base_price']
        snack_gross = snack['price'] * 2
        subtotal = ticket_gross + snack_gross

        expected_total = (
            subtotal - (subtotal * 10) // 100
        )

        expected_ticket = (
            expected_total * ticket_gross // subtotal
        )

        expected_snack = (
            expected_total - expected_ticket
        )

        self.login_admin()

        result = self.insights()

        self.assertEqual(
            booking['total'], expected_total
        )

        self.assertEqual(
            result['active_ticket_revenue'],
            expected_ticket
        )

        self.assertEqual(
            result['active_concession_revenue'],
            expected_snack
        )

        self.assertEqual(
            result['active_revenue'],
            expected_total
        )

        self.assertEqual(
            sum(
                p['revenue']
                for p in result['active_products']
            ),
            expected_snack
        )

    def test_archived_movie_lifetime_revenue(self):
        self.register_customer()

        booking = self.create_booking(['C1'])

        with db.connect() as conn:
            conn.execute(
                'UPDATE movies SET active=0 WHERE id=?',
                (1,)
            )

        self.login_admin()

        result = self.insights()

        self.assertEqual(result['active_revenue'], 0)

        self.assertEqual(
            result['lifetime_revenue'],
            booking['total']
        )

        movie = next(
            m for m in result['movies']
            if m['id'] == 1
        )

        self.assertFalse(movie['active'])

        self.assertEqual(
            movie['lifetime_revenue'],
            booking['total']
        )

    def test_movie_release_date(self):
        self.login_admin()

        movie = self.request(
            'POST',
            '/api/admin/movies',
            {
                'title': 'Analytics Test Movie',
                'genre': 'Drama',
                'duration': 120,
                'summary': 'A movie for analytics testing.',
                'release_date': '2025-06-15'
            },
            expect=201
        )

        result = self.insights()

        created = next(
            m for m in result['movies']
            if m['id'] == movie['movie_id']
        )

        self.assertEqual(
            created['release_date'],
            '2025-06-15'
        )

    def test_invalid_release_date_rejected(self):
        self.login_admin()

        self.request(
            'POST',
            '/api/admin/movies',
            {
                'title': 'Invalid Date Movie',
                'genre': 'Drama',
                'duration': 120,
                'summary': 'A movie with an invalid date.',
                'release_date': '2025-99-99'
            },
            expect=400
        )


    def test_upcoming_showtime_occupancy(self):
        from cinema.service import VALID_SEATS

        with db.connect() as conn:
            conn.execute(
                'UPDATE showtimes SET active=0 WHERE id != ?',
                (self.show['id'],)
            )

        self.register_customer()

        self.create_booking(['A1', 'A2'])

        cancelled = self.create_booking(['B1'])

        self.request(
            'POST',
            f"/api/bookings/{cancelled['id']}/cancel",
            {}
        )

        self.login_admin()

        result = self.insights()['occupancy']

        capacity = len(VALID_SEATS)

        self.assertEqual(
            result['upcoming_showtimes'], 1
        )

        self.assertEqual(
            result['seats_per_showtime'], capacity
        )

        self.assertEqual(
            result['total_capacity'], capacity
        )

        self.assertEqual(
            result['booked_seats'], 2
        )

        self.assertEqual(
            result['available_seats'], capacity - 2
        )

        self.assertEqual(
            result['rate'],
            round(2 / capacity * 100, 2)
        )

    def test_occupancy_without_upcoming_showtimes(self):

        with db.connect() as conn:
            conn.execute(
                'UPDATE showtimes SET active=0'
            )

        self.login_admin()

        result = self.insights()['occupancy']

        self.assertEqual(
            result['upcoming_showtimes'], 0
        )

        self.assertEqual(
            result['total_capacity'], 0
        )

        self.assertEqual(
            result['booked_seats'], 0
        )

        self.assertEqual(
            result['available_seats'], 0
        )

        self.assertEqual(result['rate'], 0)


if __name__ == '__main__':
    unittest.main()
