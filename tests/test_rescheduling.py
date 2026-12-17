"""Automated tests for the booking rescheduling feature."""

import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from cinema import db
from cinema.service import (
    create_booking,
    reschedule_booking,
    cancel_booking,
    get_bookings,
    get_seatmap,
    ServiceError
)


class ReschedulingTests(unittest.TestCase):

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.original_db_path = db.DB_PATH

        db.DB_PATH = str(
            Path(self.tmp.name) / "rescheduling.sqlite3"
        )

        self.addCleanup(self.tmp.cleanup)
        self.addCleanup(
            setattr, db, "DB_PATH", self.original_db_path
        )

        db.init_db()

        future = (
            date.today() + timedelta(days=30)
        ).isoformat()

        with db.connect() as conn:

            self.user = conn.execute(
                """INSERT INTO users(name,email,password_hash)
                   VALUES(?,?,?)""",
                ("Test User", "user@test.com", "test_hash")
            ).lastrowid

            self.other_user = conn.execute(
                """INSERT INTO users(name,email,password_hash)
                   VALUES(?,?,?)""",
                ("Other User", "other@test.com", "test_hash")
            ).lastrowid

            self.old_show = conn.execute(
                """INSERT INTO showtimes(
                    movie_id,hall,show_date,show_time,base_price
                ) VALUES(?,?,?,?,?)""",
                (1, "Hall 1", future, "15:00", 100)
            ).lastrowid

            self.new_show = conn.execute(
                """INSERT INTO showtimes(
                    movie_id,hall,show_date,show_time,base_price
                ) VALUES(?,?,?,?,?)""",
                (1, "Hall 2", future, "19:00", 150)
            ).lastrowid

            self.other_movie_show = conn.execute(
                """INSERT INTO showtimes(
                    movie_id,hall,show_date,show_time,base_price
                ) VALUES(?,?,?,?,?)""",
                (2, "Hall 1", future, "21:00", 120)
            ).lastrowid

            self.snack = dict(conn.execute(
                "SELECT id,price FROM snacks ORDER BY id LIMIT 1"
            ).fetchone())

        self.booking = create_booking(
            self.user,
            {
                "showtime_id": self.old_show,
                "seats": ["A1", "A2"],
                "snacks": [
                    {
                        "id": self.snack["id"],
                        "quantity": 2
                    }
                ],
                "promo": "CINE10"
            }
        )

    def payload(self, **changes):
        data = {
            "booking_id": self.booking["id"],
            "showtime_id": self.new_show,
            "seats": ["B1", "B2"]
        }

        data.update(changes)
        return data

    def reschedule(self, **changes):
        return reschedule_booking(
            self.user,
            self.payload(**changes)
        )

    def assert_rejected(self, status=400, **changes):
        with self.assertRaises(ServiceError) as error:
            self.reschedule(**changes)

        self.assertEqual(error.exception.status, status)

    def test_successful_rescheduling(self):
        result = self.reschedule()

        self.assertTrue(result["rescheduled"])
        self.assertEqual(result["id"], self.booking["id"])
        self.assertEqual(
            result["new_showtime_id"], self.new_show
        )

        bookings = get_bookings(self.user)

        self.assertEqual(len(bookings), 1)
        self.assertEqual(
            bookings[0]["showtime_id"], self.new_show
        )
        self.assertEqual(
            bookings[0]["seats"], ["B1", "B2"]
        )
        self.assertEqual(bookings[0]["status"], "confirmed")

    def test_booking_code_preserved(self):
        result = self.reschedule()

        self.assertEqual(
            result["code"], self.booking["code"]
        )

        booking = get_bookings(self.user)[0]

        self.assertEqual(
            booking["code"], self.booking["code"]
        )

    def test_old_seats_released(self):
        self.reschedule()

        occupied = get_seatmap(self.old_show)["occupied"]

        self.assertNotIn("A1", occupied)
        self.assertNotIn("A2", occupied)

    def test_new_seats_reserved(self):
        self.reschedule()

        occupied = get_seatmap(self.new_show)["occupied"]

        self.assertIn("B1", occupied)
        self.assertIn("B2", occupied)

    def test_invalid_booking_id(self):
        self.assert_rejected(
            status=404,
            booking_id=999999
        )

    def test_another_users_booking(self):
        with self.assertRaises(ServiceError) as error:
            reschedule_booking(
                self.other_user,
                self.payload()
            )

        self.assertEqual(error.exception.status, 404)

    def test_cancelled_booking_rejected(self):
        cancel_booking(
            self.user,
            self.booking["id"]
        )

        self.assert_rejected()

    def test_past_booking_rejected(self):
        yesterday = (
            date.today() - timedelta(days=1)
        ).isoformat()

        with db.connect() as conn:
            conn.execute(
                "UPDATE showtimes SET show_date=? WHERE id=?",
                (yesterday, self.old_show)
            )

        self.assert_rejected()

    def test_past_new_showtime_rejected(self):
        yesterday = (
            date.today() - timedelta(days=1)
        ).isoformat()

        with db.connect() as conn:
            conn.execute(
                "UPDATE showtimes SET show_date=? WHERE id=?",
                (yesterday, self.new_show)
            )

        self.assert_rejected()

    def test_different_movie_rejected(self):
        self.assert_rejected(
            showtime_id=self.other_movie_show
        )

    def test_same_showtime_rejected(self):
        self.assert_rejected(
            showtime_id=self.old_show
        )

    def test_invalid_showtime_rejected(self):
        self.assert_rejected(
            status=404,
            showtime_id=999999
        )

    def test_inactive_showtime_rejected(self):
        with db.connect() as conn:
            conn.execute(
                "UPDATE showtimes SET active=0 WHERE id=?",
                (self.new_show,)
            )

        self.assert_rejected(status=404)

    def test_invalid_seats_rejected(self):
        self.assert_rejected(seats=["Z99"])

    def test_duplicate_seats_rejected(self):
        self.assert_rejected(seats=["B1", "B1"])

    def test_empty_seats_rejected(self):
        self.assert_rejected(seats=[])

    def test_seat_limit_enforced(self):
        self.assert_rejected(
            seats=["A" + str(i) for i in range(1, 10)]
        )

    def test_occupied_seats_rejected(self):
        create_booking(
            self.other_user,
            {
                "showtime_id": self.new_show,
                "seats": ["B1"]
            }
        )

        self.assert_rejected(status=409)

    def test_booking_unchanged_after_conflict(self):
        before = get_bookings(self.user)[0]

        create_booking(
            self.other_user,
            {
                "showtime_id": self.new_show,
                "seats": ["B1"]
            }
        )

        self.assert_rejected(status=409)

        after = get_bookings(self.user)[0]

        self.assertEqual(before, after)

        occupied = get_seatmap(self.old_show)["occupied"]

        self.assertIn("A1", occupied)
        self.assertIn("A2", occupied)

    def test_transaction_rollback_after_write_failure(self):
        before = get_bookings(self.user)[0]

        with db.connect() as conn:
            conn.execute(
                """CREATE TRIGGER force_reschedule_failure
                   BEFORE INSERT ON booking_seats
                   BEGIN
                       SELECT RAISE(ABORT, 'Test failure');
                   END"""
            )

        self.assert_rejected(status=409)

        self.assertEqual(
            get_bookings(self.user)[0], before
        )

        self.assertIn(
            "A1",
            get_seatmap(self.old_show)["occupied"]
        )

        self.assertNotIn(
            "B1",
            get_seatmap(self.new_show)["occupied"]
        )

    def test_price_recalculation(self):
        result = self.reschedule(
            seats=["B1", "K1"]
        )

        subtotal = 150 + 220 + (2 * self.snack["price"])
        discount = subtotal * 10 // 100
        expected = subtotal - discount

        self.assertEqual(result["new_total"], expected)

        self.assertEqual(
            result["price_difference"],
            expected - self.booking["total"]
        )

        self.assertEqual(
            get_bookings(self.user)[0]["total"],
            expected
        )

    def test_snacks_and_promo_preserved(self):
        before = get_bookings(self.user)[0]

        self.reschedule()

        after = get_bookings(self.user)[0]

        self.assertEqual(
            before["snack_items"],
            after["snack_items"]
        )

        self.assertEqual(
            after["promo_code"], "CINE10"
        )

    def test_invalid_request_rejected(self):
        with self.assertRaises(ServiceError):
            reschedule_booking(self.user, None)

    def test_invalid_id_type_rejected(self):
        self.assert_rejected(booking_id="invalid")


if __name__ == "__main__":
    unittest.main()
