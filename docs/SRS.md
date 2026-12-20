# Software Requirements Specification (SRS) — CineVerse

**Version:** 2.0  
**Application:** Cinema Booking System  
**Team:** 5 Student Developers  
**Phase:** Phase 2  
**Date:** December 20, 2026

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification defines the functional and non-functional requirements of CineVerse, a web-based cinema booking system developed as a university software engineering project.

This document extends the Phase 1 requirements to include advanced customer functionality, security verification, interactive seat selection, administrative management, analytics, and software quality improvements introduced during Phase 2.

### 1.2 Project Scope

CineVerse provides an integrated platform that allows customers to discover movies, explore showtimes, select cinema seats, purchase simulated tickets, manage bookings, maintain personal movie collections, and manage their accounts.

Administrators can manage cinema operations, movies, showtimes, and monitor booking and revenue statistics through an interactive dashboard.

The system is intended for educational demonstration purposes and does not process real financial transactions.

### 1.3 Project Objectives

- Provide a convenient cinema booking experience.
- Improve customer interaction through advanced seat visualization.
- Maintain secure authentication and authorization.
- Provide personalized customer account management.
- Support administrative cinema operations.
- Provide database-driven business analytics.
- Maintain software quality through automated testing and continuous integration.
- Support collaborative development using Agile and GitHub.

## 2. Overall System Description

### 2.1 System Architecture

CineVerse follows a modular client-server architecture consisting of:

- Frontend: HTML, CSS, JavaScript, and Three.js.
- Backend: Python HTTP server and application services.
- Database: SQLite.
- Communication: HTTP API requests and JSON responses.
- Version Control: Git and GitHub.
- Continuous Integration and Deployment: GitHub Actions.
- Deployment Platform: Render.

### 2.2 User Roles

#### Visitor

- Browse available movies.
- Search and filter the movie catalog.
- View movie details and reviews.
- Explore available showtimes.
- View cinema seat availability.
- Register or log in.

#### Registered Customer

- Access all visitor functionality.
- Select seats and create bookings.
- Add refreshments and apply promotional codes.
- View booking history and digital tickets.
- Cancel eligible bookings.
- Manage favorite movies.
- Maintain a personal watchlist.
- Submit movie reviews.
- Update personal profile information.
- Change account password securely.

#### Administrator

- Access protected administrative functionality.
- Manage movies and showtimes.
- Monitor booking statistics.
- View simulated revenue.
- Analyze movie performance.
- Monitor cinema occupancy.
- Access interactive administrative charts and reports.

## 3. Functional Requirements

### 3.1 Movie Catalog and Discovery

| ID | Requirement |
|---|---|
| FR-01 | The system shall display available movies and their details. |
| FR-02 | The system shall support searching by movie title, genre, and description. |
| FR-03 | The system shall support genre and minimum-rating filters. |
| FR-04 | The system shall allow users to reset applied filters. |
| FR-05 | The system shall display the number of matching movies. |
| FR-06 | The system shall display movie showtimes, dates, times, and cinema halls. |
| FR-07 | The system shall provide appropriate loading, empty-result, and error messages. |

### 3.2 Seat Selection and Booking

| ID | Requirement |
|---|---|
| FR-08 | The system shall display available and occupied cinema seats. |
| FR-09 | The system shall prevent customers from booking occupied seats. |
| FR-10 | The system shall support interactive 2D seat selection. |
| FR-11 | The system shall provide an interactive 3D cinema hall visualization. |
| FR-12 | The system shall support camera rotation, zoom, and seat previews in the 3D cinema. |
| FR-13 | The system shall support an expanded cinema layout of 200 seats, with consistent backend capacity validation. |
| FR-14 | The system shall allow customers to clear their selected seats. |
| FR-15 | The system shall dynamically update booking prices and selected-seat summaries. |
| FR-16 | The system shall enforce the configured maximum of eight seats per booking. |
| FR-17 | The system shall calculate standard and VIP ticket prices on the backend. |
| FR-18 | The system shall allow customers to select refreshments. |
| FR-19 | The system shall validate promotional codes and calculate applicable discounts. |
| FR-20 | The system shall require authentication before confirming a booking. |
| FR-21 | The system shall prevent duplicate seat bookings through database constraints and transactions. |
| FR-22 | The system shall generate a simulated booking confirmation and digital ticket. |
| FR-23 | The system shall provide customers with access to their booking history. |
| FR-24 | The system shall allow eligible bookings to be cancelled and their seats released. |
| FR-25 | The system shall prevent duplicate cancellation requests from causing inconsistent booking states. |

### 3.3 Authentication and Authorization

| ID | Requirement |
|---|---|
| FR-26 | The system shall allow users to register using valid account information. |
| FR-27 | The system shall authenticate users using their email addresses and passwords. |
| FR-28 | The system shall allow authenticated users to log out. |
| FR-29 | The system shall provide password visibility controls in authentication forms. |
| FR-30 | The system shall reject duplicate registration email addresses. |
| FR-31 | The system shall assign the customer role to publicly registered accounts. |
| FR-32 | The system shall prevent customers from assigning themselves administrator privileges. |
| FR-33 | The system shall restrict administrative API endpoints to authorized administrators. |
| FR-34 | The system shall reject unauthenticated requests to protected resources. |
| FR-35 | The system shall manage authenticated sessions and expired session cleanup. |

### 3.4 Customer Profile Management

| ID | Requirement |
|---|---|
| FR-36 | The system shall provide a profile page for authenticated users. |
| FR-37 | The system shall display the current user's name and email address. |
| FR-38 | The system shall allow authenticated users to update their names and email addresses. |
| FR-39 | The system shall validate profile information before saving changes. |
| FR-40 | The system shall reject email addresses already associated with another account. |
| FR-41 | The system shall allow authenticated users to change their passwords. |
| FR-42 | The system shall verify the current password before accepting a new password. |
| FR-43 | The system shall enforce a new password length of 8–128 characters. |
| FR-44 | The system shall store updated passwords as secure password hashes. |
| FR-45 | The system shall preserve the user's existing role during profile updates. |
| FR-46 | The system shall prevent users from modifying another user's profile through the profile API. |

### 3.5 Favorites, Watchlist, and Reviews

| ID | Requirement |
|---|---|
| FR-47 | The system shall allow customers to add and remove favorite movies. |
| FR-48 | The system shall provide a dedicated favorites collection interface. |
| FR-49 | The system shall allow customers to add and remove movies from a personal watchlist. |
| FR-50 | The system shall maintain favorites and watchlist functionality independently. |
| FR-51 | The system shall persist customer movie collections in the database. |
| FR-52 | The system shall allow customers to submit or update movie ratings and reviews. |
| FR-53 | The system shall restrict customers to one review per movie. |

### 3.6 Administrative Management

| ID | Requirement |
|---|---|
| FR-54 | The system shall provide an administrator-only dashboard. |
| FR-55 | The system shall allow administrators to create movie records. |
| FR-56 | The system shall allow administrators to edit movie information. |
| FR-57 | The system shall allow administrators to deactivate movie records while preserving historical data. |
| FR-58 | The system shall allow administrators to create showtimes. |
| FR-59 | The system shall allow administrators to edit showtime information. |
| FR-60 | The system shall provide searchable showtime management functionality. |
| FR-61 | The system shall prevent showtime cancellation when confirmed bookings exist. |
| FR-62 | The system shall validate administrative inputs before database updates. |

### 3.7 Administrative Analytics

| ID | Requirement |
|---|---|
| FR-63 | The system shall display total confirmed bookings. |
| FR-64 | The system shall calculate simulated cinema revenue. |
| FR-65 | The system shall provide ticket and concession revenue breakdowns. |
| FR-66 | The system shall display movie performance statistics. |
| FR-67 | The system shall calculate lifetime movie revenue. |
| FR-68 | The system shall calculate upcoming showtime occupancy rates. |
| FR-69 | The system shall display booked seats, available seats, and total capacity. |
| FR-70 | The system shall provide interactive charts and animated statistical counters. |
| FR-71 | The system shall exclude cancelled bookings from confirmed revenue and occupancy calculations. |
| FR-72 | The system shall retrieve analytics from database records rather than static demonstration values. |

## 4. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Usability | The system shall provide clear and consistent navigation. |
| NFR-02 | Responsiveness | The interface shall support desktop, tablet, and mobile screen sizes. |
| NFR-03 | Security | Passwords shall not be stored in plaintext. |
| NFR-04 | Security | Protected endpoints shall enforce server-side authentication and authorization. |
| NFR-05 | Security | Database queries containing user input shall use parameterized SQL. |
| NFR-06 | Security | User input shall be validated on the backend. |
| NFR-07 | Security | Untrusted data shall be escaped when inserted into HTML where required. |
| NFR-08 | Reliability | Booking operations shall preserve database consistency. |
| NFR-09 | Reliability | Concurrent booking requests shall not allocate the same seat twice. |
| NFR-10 | Maintainability | The system shall maintain modular frontend and backend components. |
| NFR-11 | Compatibility | The system shall support modern web browsers. |
| NFR-12 | Compatibility | Automated checks shall verify supported Python versions. |
| NFR-13 | Testability | Critical functionality shall be covered by automated integration tests. |
| NFR-14 | Feedback | The interface shall display meaningful success and error messages. |
| NFR-15 | Availability | The project shall provide a live deployment for Phase 2 assessment. |
| NFR-16 | Persistence | Persistent database storage shall be addressed for the deployed system. |
| NFR-17 | Traceability | Individual contributions shall be traceable through GitHub Issues, commits, branches, and Pull Requests. |
| NFR-18 | Quality Assurance | Proposed changes shall undergo testing and review before integration. |

## 5. Main Use Cases

### UC-01: Browse Movies

**Actor:** Visitor

**Main Flow:**

1. The visitor opens the movie catalog.
2. The system displays available movies.
3. The visitor searches or applies filters.
4. The visitor selects a movie.
5. The system displays movie details and showtimes.

**Alternative Flow:** If no movies match the selected filters, the system displays an appropriate message.

### UC-02: Book Cinema Tickets

**Actor:** Registered Customer

**Preconditions:** The customer is authenticated and a valid showtime is available.

**Main Flow:**

1. The customer selects a movie and showtime.
2. The system displays seat availability.
3. The customer selects available seats.
4. The customer optionally adds refreshments and promotional codes.
5. The backend validates the booking and calculates the total price.
6. The booking is saved.
7. The system displays the digital ticket.

**Alternative Flow:** If a selected seat becomes unavailable, the system rejects the conflicting booking request and informs the customer.

### UC-03: Cancel Booking

**Actor:** Registered Customer

**Preconditions:** The customer owns an eligible confirmed booking.

**Main Flow:**

1. The customer opens booking history.
2. The customer selects an eligible booking.
3. The customer confirms cancellation.
4. The system updates the booking status.
5. Previously allocated seats become available.

**Alternative Flow:** Ineligible or unauthorized cancellation requests are rejected.

### UC-04: Update Customer Profile

**Actor:** Authenticated User

**Main Flow:**

1. The user opens the Profile page.
2. The system displays existing account information.
3. The user updates their name or email address.
4. The backend validates the submitted information.
5. The database is updated.
6. The system displays a success message.

**Alternative Flow:** Invalid information or duplicate email addresses are rejected.

### UC-05: Change Password

**Actor:** Authenticated User

**Main Flow:**

1. The user opens the Profile page.
2. The user enters their current password.
3. The user enters a new password.
4. The backend verifies the current password.
5. The backend validates and hashes the new password.
6. The database stores the updated password hash.
7. The system confirms the successful password change.

**Alternative Flow:** Incorrect current passwords and invalid new passwords are rejected.

### UC-06: Manage Watchlist

**Actor:** Registered Customer

**Main Flow:**

1. The customer browses the movie catalog.
2. The customer adds a movie to the watchlist.
3. The system saves the movie association.
4. The customer opens the watchlist.
5. The customer can view or remove saved movies.

### UC-07: Manage Movies and Showtimes

**Actor:** Administrator

**Preconditions:** The user is authenticated with the administrator role.

**Main Flow:**

1. The administrator opens the management interface.
2. The administrator selects a movie or showtime.
3. The administrator creates, edits, or deactivates a record.
4. The backend validates the operation.
5. The database is updated.
6. The system displays the updated information.

**Alternative Flow:** Unauthorized requests, invalid inputs, or operations conflicting with confirmed bookings are rejected.

### UC-08: View Administrative Analytics

**Actor:** Administrator

**Main Flow:**

1. The administrator opens the dashboard.
2. The backend retrieves booking and cinema data.
3. The system calculates revenue, occupancy, and movie performance.
4. The dashboard displays statistical cards and interactive charts.
5. The administrator navigates between analytics sections.

## 6. Data Requirements

The system uses SQLite to store application data.

The principal data entities include:

| Entity | Purpose |
|---|---|
| Users | Account information, password hashes, and roles |
| Sessions | Authentication session information |
| Movies | Movie catalog information |
| Showtimes | Movie screening schedules |
| Favorites | Customer favorite movies |
| Watchlist | Movies saved for future viewing |
| Reviews | Customer ratings and comments |
| Snacks | Available refreshments |
| Bookings | Customer booking records |
| Booking Seats | Allocated cinema seats |
| Booking Snacks | Refreshments associated with bookings |

The existing database schema shall be extended or migrated when necessary to support Phase 2 functionality while preserving existing records.

## 7. Business Rules

- Public registration shall create customer accounts rather than administrator accounts.
- Email addresses shall be unique.
- Profile names shall contain between 2 and 80 characters.
- Profile email addresses shall use a valid format and contain no more than 180 characters.
- Password changes shall require verification of the current password.
- New passwords shall contain between 8 and 128 characters.
- A customer shall only access or modify their own account and booking records.
- A cinema seat shall not be allocated to multiple active bookings for the same showtime.
- Booking prices and discounts shall be validated by the backend.
- The supported demonstration promotional codes include CINE10 and STUDENT15.
- Customers shall only cancel bookings before the calendar date of the show.
- Cancelled bookings shall release their allocated seats while preserving booking history.
- Cancelled bookings shall not contribute to confirmed revenue or occupancy statistics.
- Administrative operations shall require administrator authorization.
- Movie and showtime deactivation shall preserve relevant historical records.
- All payment and revenue values shall represent simulated transactions.

## 8. External Interface Requirements

### 8.1 User Interface

The application shall provide:

- Movie catalog and search interface.
- Movie details and showtime selection.
- Interactive 2D and 3D cinema seat selection.
- Booking and checkout interface.
- Digital ticket and booking history.
- Login and registration forms.
- Customer profile management.
- Favorites and watchlist interfaces.
- Administrative dashboard.
- Movie and showtime management interface.
- Interactive analytics charts.

### 8.2 Software Interfaces

The frontend communicates with the Python backend using HTTP requests and JSON responses.

The backend communicates with SQLite through SQL queries and database transactions.

### 8.3 API Summary

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | System health |
| GET | /api/movies | Retrieve movie catalog |
| GET | /api/movies/{id} | Retrieve movie details |
| GET | /api/showtimes | Retrieve showtimes |
| GET | /api/showtimes/{id}/seats | Retrieve seat availability |
| GET | /api/snacks | Retrieve refreshments |
| POST | /api/auth/register | Register account |
| POST | /api/auth/login | Authenticate user |
| POST | /api/auth/logout | End session |
| GET | /api/me | Retrieve current user |
| POST | /api/profile | Update personal information |
| POST | /api/profile/password | Change password |
| GET | /api/bookings | Retrieve booking history |
| POST | /api/bookings | Create booking |
| POST | /api/bookings/{id}/cancel | Cancel booking |
| GET | /api/bookings/{id}/qr | Retrieve ticket QR code |
| GET | /api/favorites | Retrieve favorites |
| POST | /api/favorites/{id} | Toggle favorite movie |
| GET | /api/watchlist | Retrieve personal watchlist |
| POST | /api/reviews | Submit or update review |
| GET | /api/admin/stats | Retrieve administrative statistics |
| GET | /api/admin/insights | Retrieve advanced analytics |
| POST | /api/admin/movies | Create movie |
| POST | /api/admin/showtimes | Create showtime |

This table summarizes principal endpoints. Additional management and watchlist operations are defined in the backend implementation.

### 8.4 HTTP Response Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request or input |
| 401 | Authentication missing or failed |
| 403 | Forbidden operation |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Unexpected server error |

## 9. Testing and Verification Requirements

The system shall be verified through automated integration testing and manual browser testing.

Testing shall cover:

- Movie catalog and filtering.
- Authentication and session management.
- Prevention of unauthorized administrator access.
- Profile updates and duplicate email validation.
- Password changes and password validation.
- Booking creation and seat conflicts.
- Booking cancellation.
- Favorites and watchlist operations.
- Administrative authorization.
- Movie and showtime management.
- Revenue and occupancy calculations.
- Responsive interface behavior.
- Frontend and backend integration.
- Deployment smoke testing.

Automated tests are maintained in the tests directory.

Manual test scenarios are maintained in docs/TEST_PLAN.md.

Final test results shall be recorded using actual execution evidence.

## 10. Requirements Traceability

| Feature | Related Requirements | Responsible Member |
|---|---|---|
| Movie catalog improvements | FR-01–FR-05 | Yasmen |
| Showtime loading and error handling | FR-06–FR-07 | Maryam |
| Advanced seat selection | FR-08–FR-17 | Hamad |
| Booking cancellation improvements | FR-24–FR-25 | Seif |
| Authentication improvements | FR-26–FR-30, FR-35 | Omar |
| Registration security verification | FR-31–FR-34 | Yasmen |
| Customer profile management | FR-36–FR-46 | Yasmen |
| Favorites and watchlist enhancements | FR-47–FR-51 | Maryam |
| Administrative dashboard | FR-54 | Omar |
| Movie and showtime management | FR-55–FR-62 | Seif |
| Advanced cinema analytics | FR-63–FR-72 | Omar |
| CI/CD and system integration | NFR-12–NFR-18 | Hamad and development team |

The table identifies primary feature responsibilities. Shared baseline functionality and integration activities remain collective team responsibilities.

## 11. Agile Development and Project Management

The team follows an Agile Scrum-inspired development methodology divided into two main sprints.

Each development task follows the feature-first workflow:

1. Define requirements and acceptance criteria.
2. Create and assign a GitHub Issue.
3. Create a dedicated feature branch.
4. Implement the assigned functionality.
5. Perform local testing.
6. Create meaningful individual commits.
7. Submit a Pull Request.
8. Request peer review.
9. Execute automated CI checks.
10. Resolve integration issues.
11. Merge approved changes into the main branch.
12. Update project tracking and documentation.

The project requires each student to contribute at least two features. Individual contributions are documented through GitHub development history.

## 12. Acceptance Criteria

The system shall be considered ready for final assessment when:

- Core cinema booking functionality operates correctly.
- Phase 2 features are integrated into the main branch.
- Authentication and authorization operate correctly.
- Customer profile management is functional.
- Favorites and watchlist functionality operate independently.
- Administrative management and analytics are functional.
- Cinema seat availability remains consistent between the frontend and backend.
- Automated tests execute successfully.
- Required manual verification is completed.
- The live deployment is accessible.
- Individual contributions are traceable.
- Required documentation is complete and reviewed.

## 13. Assumptions and Constraints

- CineVerse is an educational demonstration system.
- Internet access is required to access the hosted application.
- Users require a supported modern web browser.
- The application uses SQLite rather than an enterprise database.
- Hosting resources may be limited by the selected deployment plan.
- Database persistence depends on the deployment configuration.
- The application does not process real financial transactions.
- The system has not undergone an independent production security audit.

## 14. Limitations and Future Enhancements

Potential future improvements include:

- Real payment gateway integration.
- Email ownership verification.
- Password recovery and reset functionality.
- Session invalidation after password changes.
- Real email and SMS notifications.
- Production database infrastructure.
- Advanced accessibility testing.
- Real ticket admission verification.
- Improved monitoring, backups, and security controls.
- Additional browser-based and performance testing.

Booking rescheduling remains a planned or pending-verification requirement until its implementation and acceptance evidence are confirmed.

## 15. References

- GitHub Repository: https://github.com/hamad-fx/cinema-booking-system
- Database Schema: cinema/db.py
- Backend API: server.py
- Frontend Modules: public/js/
- Automated Tests: tests/
- Test Plan: docs/TEST_PLAN.md
- Team Backlog: docs/TEAM_BACKLOG.md
- Deployment Documentation: docs/DEPLOYMENT.md
- Agile Sprint Cycle: docs/scrum/SPRINT_CYCLE.md
- Project Delivery Checklist: docs/PROJECT_DELIVERY_CHECKLIST.md

## 16. Conclusion

This Software Requirements Specification defines the expected behavior, quality requirements, business rules, and engineering objectives of CineVerse.

Version 2.0 extends the original requirements to reflect Phase 2 development, including advanced cinema interaction, customer account management, security verification, personalized movie collections, administrative management, and business analytics.

Final compliance with these requirements shall be established through testing, peer review, integration, and deployment verification.
