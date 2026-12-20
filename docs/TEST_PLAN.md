# CineVerse — Software Testing and Quality Assurance Plan

**Version:** 2.0  
**Project:** Cinema Booking System  
**Phase:** Phase 1 and Phase 2  
**Team Size:** 5 Members  
**Last Updated:** December 20, 2026

## 1. Introduction

### 1.1 Purpose

This document defines the testing strategy, verification procedures, test scenarios, acceptance criteria, and quality assurance practices for CineVerse.

It extends the original Phase 1 test plan to include Phase 2 customer functionality, advanced seat selection, security verification, administrative management, analytics, and continuous integration.

### 1.2 Testing Objectives

- Verify that the system satisfies its functional requirements.
- Detect software defects before final integration.
- Validate interactions between frontend, backend, and database components.
- Verify authentication and authorization.
- Prevent duplicate seat allocation.
- Validate customer profile operations.
- Verify administrative functionality and analytics.
- Maintain software reliability through regression testing.
- Verify the live deployment before final assessment.

## 2. Testing Scope

The testing scope includes:

- Movie catalog and filtering.
- Movie details and showtimes.
- Authentication and session management.
- Role-based access control.
- Customer profile management.
- Password changes.
- Favorites and watchlist.
- Interactive 2D and 3D seat selection.
- Booking and checkout.
- Ticket pricing and promotional discounts.
- Booking cancellation.
- Digital tickets.
- Administrative movie and showtime management.
- Revenue and occupancy analytics.
- Responsive user interfaces.
- CI/CD workflows.
- Live deployment verification.

Real financial transactions are outside the testing scope because CineVerse is an educational demonstration system.

## 3. Testing Strategy

| Testing Type | Purpose | Approach |
|---|---|---|
| Unit Testing | Verify individual functions | Isolated function-level checks where applicable |
| Integration Testing | Verify interactions between system components | Automated HTTP API and database tests |
| Functional Testing | Verify feature requirements | Automated and manual test scenarios |
| System Testing | Verify the integrated application | End-to-end browser testing |
| Security Testing | Verify authentication and access restrictions | Unauthorized requests and invalid input tests |
| Regression Testing | Detect failures introduced by changes | Re-execution of existing automated tests |
| Concurrency Testing | Verify simultaneous booking behavior | Concurrent booking requests |
| UI Testing | Verify interface behavior | Manual browser testing |
| Smoke Testing | Verify essential application availability | Health endpoint and core user journey |
| Acceptance Testing | Verify readiness for assessment | Requirements and acceptance criteria review |

## 4. Testing Environment

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript, Three.js |
| Backend | Python HTTP Server |
| Database | SQLite |
| Automated Testing Framework | Python unittest |
| Version Control | Git and GitHub |
| Continuous Integration | GitHub Actions |
| Deployment Target | Render |
| Manual Testing | Modern desktop and mobile browsers |

Automated integration tests use an isolated SQLite database and a local HTTP server running on an available port.

This prevents automated tests from modifying the main demonstration database.

## 5. Automated Test Execution

Run the following commands from the repository root:

```bash
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
```

The verbose option displays individual test names and their execution results.

The automated suite should be executed:

- Before submitting a feature Pull Request.
- After resolving integration conflicts.
- After modifying shared components.
- During configured GitHub Actions checks.
- Before the final project demonstration.

## 6. Automated Test Inventory

The reviewed source contains the following test modules:

| Test Module | Defined Test Methods |
|---|---:|
| tests/test_system.py | 25 |
| tests/test_analytics.py | 10 |
| Total | 35 |

These numbers represent defined test methods in the reviewed source, not confirmed passing results.

### 6.1 Core System Integration Tests

| ID | Test Method | Expected Result |
|---|---|---|
| AT-01 | test_health_and_static_site | Health endpoint and static application are accessible |
| AT-02 | test_movies_catalog_and_genre_filter | Movie catalog and genre filtering return appropriate results |
| AT-03 | test_movie_details_and_showtimes | Movie details and associated showtimes are retrieved |
| AT-04 | test_authentication_and_login | Registration and authentication operate correctly |
| AT-05 | test_duplicate_user_rejected | Duplicate account registration is rejected |
| AT-06 | test_customer_cannot_register_as_admin | Public registration assigns the customer role |
| AT-07 | test_customer_can_update_profile | Valid profile changes are saved |
| AT-08 | test_profile_update_rejects_invalid_details | Invalid profile information is rejected |
| AT-09 | test_profile_update_rejects_duplicate_email | Duplicate profile email is rejected |
| AT-10 | test_profile_update_requires_authentication | Unauthenticated profile changes are rejected |
| AT-11 | test_customer_can_change_password | Valid password change succeeds |
| AT-12 | test_change_password_rejects_wrong_current_password | Incorrect current password is rejected |
| AT-13 | test_change_password_rejects_short_password | Invalid password length is rejected |
| AT-14 | test_change_password_requires_authentication | Unauthenticated password changes are rejected |
| AT-15 | test_booking_requires_authentication | Unauthorized booking creation is rejected |
| AT-16 | test_booking_seat_lock_and_conflict | Duplicate seat allocation is prevented |
| AT-17 | test_price_vip_snacks_promo | Ticket, refreshment, and discount calculations are correct |
| AT-18 | test_invalid_seats_and_promo_rejected | Invalid seat identifiers and promotional codes are rejected |
| AT-19 | test_favorites_and_reviews | Favorite movies and reviews operate correctly |
| AT-20 | test_cancel_and_release_seat | Booking cancellation releases allocated seats |
| AT-21 | test_qr_ticket_requires_owner_and_returns_png | Ticket access requires ownership and returns PNG data |
| AT-22 | test_concurrent_attempts_cannot_double_book | Concurrent requests cannot allocate the same seat twice |
| AT-23 | test_admin_authorization_and_create | Administrative authorization and creation operations work correctly |
| AT-24 | test_customer_cannot_create_admin_resources | Customers cannot create administrative resources |
| AT-25 | test_unauthenticated_user_cannot_access_admin_endpoints | Unauthenticated administrative requests are rejected |

### 6.2 Advanced Analytics Tests

| ID | Test Method | Expected Result |
|---|---|---|
| AT-26 | test_analytics_requires_admin | Analytics access requires administrator privileges |
| AT-27 | test_empty_analytics | Analytics handles an empty dataset correctly |
| AT-28 | test_confirmed_booking_revenue | Confirmed booking revenue is calculated correctly |
| AT-29 | test_cancelled_booking_excluded | Cancelled bookings are excluded from relevant calculations |
| AT-30 | test_discount_and_concession_revenue | Discounts and concession revenue are calculated correctly |
| AT-31 | test_archived_movie_lifetime_revenue | Archived movie revenue remains available for historical analysis |
| AT-32 | test_movie_release_date | Movie release date information is handled correctly |
| AT-33 | test_invalid_release_date_rejected | Invalid release dates are rejected |
| AT-34 | test_upcoming_showtime_occupancy | Upcoming showtime occupancy is calculated correctly |
| AT-35 | test_occupancy_without_upcoming_showtimes | Occupancy calculations handle the absence of upcoming showtimes |

## 7. Security and Authorization Testing

Security testing verifies that protected operations enforce server-side access restrictions.

| ID | Scenario | Expected Result |
|---|---|---|
| SEC-01 | Register with a submitted administrator role | Account remains a customer |
| SEC-02 | Guest requests administrative statistics | HTTP 401 |
| SEC-03 | Customer attempts to create a movie | HTTP 403 |
| SEC-04 | Customer attempts to create a showtime | HTTP 403 |
| SEC-05 | Guest attempts to create administrative resources | HTTP 401 |
| SEC-06 | Guest attempts to update a profile | HTTP 401 |
| SEC-07 | Guest attempts to change a password | HTTP 401 |
| SEC-08 | User submits an incorrect current password | HTTP 401 |
| SEC-09 | User submits an already registered email | HTTP 409 |
| SEC-10 | User submits invalid profile information | HTTP 400 |
| SEC-11 | User attempts to access another customer's ticket | Access denied |
| SEC-12 | Customer attempts to retrieve administrative analytics | Access denied |
| SEC-13 | User submits an expired or invalid session | Protected operation rejected |
| SEC-14 | User attempts to change account role through profile data | Existing role remains unchanged |
| SEC-15 | User submits special characters in profile or catalog inputs | Data is safely handled without unintended execution |

SEC-13 through SEC-15 require explicit verification evidence and are not claimed as separate existing automated tests.

Security verification does not constitute a comprehensive production security audit.

## 8. Customer Profile Management Test Cases

**Responsible Member:** Yasmen

| ID | Test Scenario | Expected Result |
|---|---|---|
| CP-01 | Open Profile while authenticated | Current name and email are displayed |
| CP-02 | Update name and email with valid values | HTTP 200 and updated information |
| CP-03 | Submit a name shorter than two characters | HTTP 400 |
| CP-04 | Submit an invalid email format | HTTP 400 |
| CP-05 | Submit another user's email address | HTTP 409 |
| CP-06 | Attempt profile update without authentication | HTTP 401 |
| CP-07 | Change password using correct current password | HTTP 200 |
| CP-08 | Submit incorrect current password | HTTP 401 |
| CP-09 | Submit new password shorter than eight characters | HTTP 400 |
| CP-10 | Attempt password change without authentication | HTTP 401 |
| CP-11 | Log in using the previous password after changing it | Authentication fails |
| CP-12 | Log in using the updated password | Authentication succeeds |
| CP-13 | Refresh the page after updating profile | Updated information remains available |
| CP-14 | Submit a role value during profile update | Account role remains unchanged |
| CP-15 | Submit a name longer than 80 characters | HTTP 400 |
| CP-16 | Submit an email longer than 180 characters | HTTP 400 |
| CP-17 | Submit a new password longer than 128 characters | HTTP 400 |

Eight dedicated profile and password integration test methods are present in the reviewed test suite.

Additional boundary and browser scenarios should be verified separately where not covered by existing assertions.

## 9. Manual End-to-End Test Plan

All manual scenarios require actual execution evidence before being marked as passed.

### 9.1 Movie Catalog and Showtime Testing

| ID | Test Scenario | Expected Result | Verification Owner |
|---|---|---|---|
| MT-01 | Open the application | Movie catalog loads successfully | Yasmen |
| MT-02 | Search for an available movie | Matching movies are displayed | Yasmen |
| MT-03 | Apply genre and rating filters | Correct movie results are displayed | Yasmen |
| MT-04 | Clear active filters | Default catalog is restored | Yasmen |
| MT-05 | Search for a nonexistent movie | Appropriate empty-result message appears | Yasmen |
| MT-06 | Open movie details | Correct movie information is displayed | Maryam |
| MT-07 | Select an available showtime | Selected screening is correctly identified | Maryam |
| MT-08 | Test showtime loading and error states | Appropriate feedback is displayed | Maryam |

### 9.2 Seat Selection and Booking Testing

| ID | Test Scenario | Expected Result | Verification Owner |
|---|---|---|---|
| MT-09 | Open seat selection | Cinema seat layout is displayed | Hamad |
| MT-10 | Select and deselect an available seat | Selection state updates correctly | Hamad |
| MT-11 | Attempt to select an occupied seat | Selection is prevented | Hamad |
| MT-12 | Open interactive 3D cinema view | Cinema environment renders correctly | Hamad |
| MT-13 | Rotate and zoom the 3D camera | Camera responds correctly | Hamad |
| MT-14 | Select a seat using the 3D interface | Selected-seat information updates | Hamad |
| MT-15 | Switch between supported seat views | Seat selections remain consistent | Hamad |
| MT-16 | Clear selected seats | Selection is reset | Hamad |
| MT-17 | Select standard and VIP seats | Appropriate prices are calculated | Hamad |
| MT-18 | Attempt to exceed the configured seat limit | Invalid selection is prevented or rejected | Hamad |
| MT-19 | Add refreshments and apply a valid promo code | Correct total is displayed | Seif and Hamad |
| MT-20 | Attempt booking without authentication | Authentication is required | Omar |
| MT-21 | Complete a valid demo booking | Booking confirmation is displayed | Seif |
| MT-22 | Attempt to book an already reserved seat | Conflicting booking is rejected | Hamad |
| MT-23 | Open booking history | Customer's own bookings are displayed | Seif |
| MT-24 | Open and print digital ticket | Booking reference and QR are available | Seif |
| MT-25 | Cancel an eligible booking | Booking status updates and seats are released | Seif |
| MT-26 | Attempt to cancel an ineligible booking | Cancellation is rejected | Seif |

Booking rescheduling scenarios must be added to the final execution report when the feature implementation is confirmed.

### 9.3 Authentication and Customer Account Testing

| ID | Test Scenario | Expected Result | Verification Owner |
|---|---|---|---|
| MT-27 | Register with valid information | Customer account is created | Omar |
| MT-28 | Register with an existing email | Duplicate registration is rejected | Omar |
| MT-29 | Log in with valid credentials | Authentication succeeds | Omar |
| MT-30 | Log in with incorrect credentials | Authentication fails | Omar |
| MT-31 | Toggle password visibility | Password visibility changes correctly | Omar |
| MT-32 | Log out | Session is terminated | Omar |
| MT-33 | Open customer profile | Current account information appears | Yasmen |
| MT-34 | Save valid profile changes | Updated information is displayed | Yasmen |
| MT-35 | Submit duplicate or invalid profile information | Appropriate error appears | Yasmen |
| MT-36 | Change password with valid credentials | Password is updated | Yasmen |
| MT-37 | Change password using an incorrect current password | Operation is rejected | Yasmen |
| MT-38 | Log in using the new password | Authentication succeeds | Yasmen |

### 9.4 Favorites and Watchlist Testing

| ID | Test Scenario | Expected Result | Verification Owner |
|---|---|---|---|
| MT-39 | Add a movie to favorites | Movie appears in favorites | Maryam |
| MT-40 | Remove a favorite movie | Movie disappears from favorites | Maryam |
| MT-41 | Add a movie to watchlist | Movie appears in watchlist | Maryam |
| MT-42 | Remove a watchlist movie | Movie disappears from watchlist | Maryam |
| MT-43 | Refresh after saving a movie | Saved association remains available | Maryam |
| MT-44 | Add the same movie to favorites and watchlist | Both collections operate independently | Maryam |
| MT-45 | Log in using another customer account | Private movie collections remain separated | Maryam |
| MT-46 | Submit a valid movie review | Review is saved and displayed | Maryam |

### 9.5 Administrative Management Testing

| ID | Test Scenario | Expected Result | Verification Owner |
|---|---|---|---|
| MT-47 | Log in as an administrator | Administrative navigation becomes available | Omar |
| MT-48 | Log in as a customer | Administrative functionality remains restricted | Yasmen and Omar |
| MT-49 | Open administrative dashboard | Relevant statistics are displayed | Omar |
| MT-50 | Create a valid movie | New movie record is saved | Seif |
| MT-51 | Edit movie information | Updated movie information is displayed | Seif |
| MT-52 | Deactivate an eligible movie | Movie availability is updated | Seif |
| MT-53 | Create a valid showtime | Showtime is saved | Seif |
| MT-54 | Submit invalid or duplicate showtime information | Operation is rejected | Seif |
| MT-55 | Edit an eligible showtime | Showtime information is updated | Seif |
| MT-56 | Attempt an operation conflicting with confirmed bookings | Restricted operation is rejected | Seif |

### 9.6 Administrative Analytics Testing

| ID | Test Scenario | Expected Result | Verification Owner |
|---|---|---|---|
| MT-57 | Open analytics dashboard | Analytics data loads successfully | Omar |
| MT-58 | View revenue statistics | Revenue values reflect relevant booking data | Omar |
| MT-59 | View movie performance | Appropriate movie statistics are displayed | Omar |
| MT-60 | View cinema occupancy | Occupancy values reflect seat and booking information | Omar |
| MT-61 | Interact with analytics charts | Supported chart interactions respond correctly | Omar |
| MT-62 | Compare analytics before and after cancellation | Relevant confirmed totals are updated | Omar |
| MT-63 | Test an empty analytics dataset | Appropriate empty-state information appears | Omar |

## 10. Responsive Interface and Compatibility Testing

The interface should be tested using desktop and mobile viewport sizes.

| ID | Test Scenario | Expected Result |
|---|---|---|
| UI-01 | Open catalog on desktop | Layout is readable and usable |
| UI-02 | Open catalog on mobile | Movie cards adapt to screen width |
| UI-03 | Open authentication forms on mobile | Forms remain accessible |
| UI-04 | Open customer profile on mobile | Inputs and buttons remain usable |
| UI-05 | Open seat selection on mobile | Seat controls remain accessible |
| UI-06 | Open 3D cinema on supported devices | Rendering and controls operate acceptably |
| UI-07 | Open administrative dashboard | Statistics and charts remain readable |
| UI-08 | Navigate using keyboard controls | Essential interactive elements are reachable |
| UI-09 | Test application in supported browsers | Core functionality remains consistent |

These scenarios require manual or browser-based verification.

## 11. Requirements Traceability

| Requirement Area | SRS Reference | Test Coverage |
|---|---|---|
| Movie discovery | FR-01–FR-07 | AT-01–AT-03, MT-01–MT-08 |
| Seat selection and booking | FR-08–FR-25 | AT-15–AT-18, AT-20–AT-22, MT-09–MT-26 |
| Authentication and authorization | FR-26–FR-35 | AT-04–AT-06, AT-23–AT-25, SEC scenarios |
| Profile management | FR-36–FR-46 | AT-07–AT-14, CP scenarios |
| Favorites, watchlist, and reviews | FR-47–FR-53 | AT-19, MT-39–MT-46 |
| Administrative management | FR-54–FR-62 | AT-23–AT-25, MT-47–MT-56 |
| Administrative analytics | FR-63–FR-72 | AT-26–AT-35, MT-57–MT-63 |

The mapping identifies relevant verification activities. It does not establish complete automated coverage of every requirement.

## 12. Testing Responsibilities

| Team Member | Primary Verification Responsibilities |
|---|---|
| Hamad | Seat selection, 3D visualization, booking conflicts, CI/CD, and integration |
| Yasmen | Catalog behavior, registration security, profile updates, and password changes |
| Maryam | Movie details, showtimes, favorites, and watchlist |
| Omar | Authentication, administrative dashboard, and analytics |
| Seif | Booking management, movie management, and showtime management |

All team members are responsible for testing their own changes and reviewing relevant contributions from other members.

## 13. Continuous Integration Testing

GitHub Actions supports automated verification of repository changes.

The verification workflow should include:

1. Repository checkout.
2. Python environment setup.
3. Dependency installation.
4. Configured syntax and quality checks.
5. Automated integration test execution.
6. Reporting of successful or failed checks.
7. Resolution of failures before integration.

The exact workflow configuration and execution results should be verified through the repository's Actions tab.

## 14. Deployment Smoke Testing

| ID | Scenario | Expected Result |
|---|---|---|
| DT-01 | Open the deployed application URL | Application loads successfully |
| DT-02 | Request the health endpoint | Successful health response |
| DT-03 | Browse available movies | Movie catalog loads |
| DT-04 | Register or log in using a test account | Authentication succeeds |
| DT-05 | Retrieve available showtimes | Valid showtimes are displayed |
| DT-06 | Complete a simulated booking | Booking confirmation is displayed |
| DT-07 | Open customer profile | Account functionality is accessible |
| DT-08 | Open administrator dashboard | Authorized administrative access succeeds |
| DT-09 | Open application from another device | Application remains accessible |
| DT-10 | Verify configured database persistence | Data behavior matches hosting configuration |

Deployment tests must be performed against the actual hosted application.

## 15. Defect Management

Identified defects should be recorded as GitHub Issues.

Each bug report should include:

- Defect title.
- Affected feature.
- Environment.
- Steps to reproduce.
- Expected behavior.
- Actual behavior.
- Severity and priority.
- Assigned team member.
- Screenshots or relevant logs.
- Associated fix Pull Request.
- Retest result.

### Defect Severity

| Severity | Description |
|---|---|
| Critical | Security failure, data corruption, or unavailable core system |
| High | Major functionality is unavailable or incorrect |
| Medium | Feature works partially or has a significant usability issue |
| Low | Minor visual or non-blocking issue |

## 16. Test Entry and Exit Criteria

### Entry Criteria

- Relevant feature implementation is available.
- Required dependencies are configured.
- Test environment is accessible.
- Acceptance criteria are documented.
- Appropriate test accounts and data are available.

### Exit Criteria

- Required automated tests have been executed.
- Critical manual scenarios have been verified.
- Blocking defects have been resolved.
- Security and booking consistency requirements have been checked.
- Required Pull Request reviews are completed.
- Actual test evidence is available.
- Deployment smoke tests are completed before final assessment.

## 17. Test Execution Evidence

The final execution report should record:

| Field | Required Evidence |
|---|---|
| Execution Date | Actual test execution date |
| Tested Commit | Git commit SHA |
| Environment | Local, CI, or deployed application |
| Total Tests Executed | Actual reported test count |
| Passed Tests | Actual passing count |
| Failed Tests | Actual failing count |
| Skipped Tests | Actual skipped count |
| CI Run | GitHub Actions run link |
| Manual Results | Completed scenario records |
| Defects | Related GitHub Issues |

### Current Documentation Status

- Defined system integration test methods: 25.
- Defined analytics test methods: 10.
- Total defined test methods: 35.
- Final execution results: pending recorded evidence.
- Manual acceptance results: pending recorded evidence.
- Deployment smoke test results: pending recorded evidence.

Test results must not be fabricated or marked as passed without execution.

## 18. Testing Limitations and Future Improvements

Additional verification opportunities include:

- Expanded automated watchlist coverage.
- Browser-based automated testing.
- Automated accessibility checks.
- Session expiration testing.
- Additional administrative update and deactivation tests.
- Booking rescheduling tests when implementation is confirmed.
- Performance and load testing.
- Database backup and recovery testing.
- Cross-browser compatibility testing.
- Additional security verification.
- Automated 3D visualization interaction testing.

## 19. References

- Repository: https://github.com/hamad-fx/cinema-booking-system
- System Integration Tests: tests/test_system.py
- Analytics Tests: tests/test_analytics.py
- Software Requirements Specification: docs/SRS.md
- Software Design Document: docs/SDD.md
- Team Backlog: docs/TEAM_BACKLOG.md
- Deployment Documentation: docs/DEPLOYMENT.md
- Project Delivery Checklist: docs/PROJECT_DELIVERY_CHECKLIST.md

## 20. Conclusion

The CineVerse testing strategy combines automated integration testing, security verification, regression testing, manual browser testing, and deployment smoke testing.

Phase 2 expands the original verification scope to include customer profile management, role-based access control, advanced cinema visualization, personal movie collections, administrative management, and analytics.

Final project quality must be demonstrated through actual test execution, documented results, defect resolution, peer review, and successful system integration.
