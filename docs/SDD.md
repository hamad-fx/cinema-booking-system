# Software Design Document (SDD) — CineVerse

**Version:** 2.0  
**Project:** Cinema Booking System  
**Phase:** Phase 2  
**Team:** 5 Student Developers  
**Date:** December 20, 2026

## 1. Introduction

### 1.1 Purpose

This Software Design Document describes the technical architecture, component design, database structure, communication mechanisms, security design, and deployment architecture of CineVerse.

It complements the Software Requirements Specification by explaining how the system is designed to satisfy its functional and non-functional requirements.

### 1.2 Design Objectives

- Maintain a modular and understandable architecture.
- Separate presentation, application logic, and data management.
- Support secure customer and administrator operations.
- Maintain consistency between frontend and backend functionality.
- Prevent duplicate seat allocations.
- Support independent feature development.
- Facilitate automated testing and future maintenance.

## 2. System Architecture

### 2.1 Architectural Pattern

CineVerse follows a modular three-layer client-server architecture.

The architecture consists of:

1. Presentation Layer.
2. Application Layer.
3. Data Layer.

These are logical layers rather than three independently deployed services.

### 2.2 Presentation Layer

The presentation layer is responsible for displaying information, collecting user input, managing navigation, and communicating with the backend.

Technologies:

- HTML5.
- CSS3.
- Vanilla JavaScript.
- Three.js for interactive 3D cinema visualization.

The frontend communicates with the backend using HTTP requests and JSON responses.

### 2.3 Application Layer

The application layer is implemented using Python.

It handles:

- HTTP request processing.
- API routing.
- Authentication and authorization.
- Input validation.
- Booking calculations.
- Customer profile management.
- Administrative operations.
- Revenue and occupancy calculations.
- Database communication.
- Error handling.

The application uses Python's ThreadingHTTPServer to handle HTTP requests.

### 2.4 Data Layer

The data layer uses SQLite as a relational database management system.

It is responsible for:

- Persistent application records.
- User accounts and sessions.
- Movie and showtime information.
- Customer bookings.
- Seat allocation.
- Favorites and watchlist records.
- Movie reviews.
- Refreshment information.
- Referential integrity and database constraints.

## 3. High-Level Architecture

The system follows this communication structure:

**User → Browser → JavaScript Frontend → Python HTTP API → Application Services → SQLite Database**

Responses travel back through the same architecture to update the user interface.

The frontend does not directly access the database. Database operations are controlled by the backend.

This separation improves maintainability, validation, and security.

## 4. Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Frontend structure | HTML5 | Page structure and forms |
| Frontend styling | CSS3 | Layout and visual design |
| Frontend logic | JavaScript | Interaction and navigation |
| 3D visualization | Three.js | Interactive cinema hall |
| Backend | Python | Application logic |
| HTTP server | ThreadingHTTPServer | HTTP request handling |
| Database | SQLite | Relational data storage |
| Data exchange | JSON | Frontend-backend communication |
| Version control | Git | Source code history |
| Collaboration | GitHub | Issues, branches, and Pull Requests |
| Automated testing | Python unittest | Integration testing |
| CI/CD | GitHub Actions | Automated validation and deployment workflow |
| Hosting | Render | Target live deployment platform |

## 5. Frontend Component Design

### 5.1 Application Controller — app.js

The application controller manages:

- Global application state.
- Navigation between application views.
- Current authenticated user.
- Authentication-dependent navigation.
- Administrator interface visibility.
- Selected movie and showtime.
- Booking-related state.
- Notification messages.
- Application initialization.

It coordinates communication between frontend modules.

### 5.2 API Communication — api.js

This module provides shared API communication utilities.

Responsibilities include:

- Sending HTTP requests.
- Serializing request data as JSON.
- Processing backend responses.
- Handling API errors.
- Supporting authenticated same-origin requests.
- Escaping untrusted HTML values.
- Formatting monetary values.

Centralizing API communication reduces duplicated request-handling logic.

### 5.3 Movie Catalog — catalog.js

Responsibilities include:

- Displaying movie cards.
- Searching movies.
- Applying genre and rating filters.
- Displaying matching result counts.
- Supporting favorites and watchlist interactions.
- Navigating to movie details.

### 5.4 Movie Details and Showtimes — showtimes.js

Responsibilities include:

- Displaying selected movie information.
- Retrieving available showtimes.
- Displaying dates, times, and cinema halls.
- Handling showtime selection.
- Displaying loading and error states.

### 5.5 Seat Selection — seats.js

Responsibilities include:

- Retrieving seat availability.
- Displaying available and occupied seats.
- Managing selected seats.
- Updating selection summaries.
- Clearing selected seats.
- Displaying estimated ticket prices.
- Coordinating booking navigation.
- Synchronizing seat selection with the 3D cinema interface.

The backend remains responsible for final seat availability and price validation.

### 5.6 Interactive Cinema Visualization — cinema3d.js

The 3D cinema module uses Three.js to provide an interactive representation of the cinema hall.

Responsibilities include:

- Rendering the cinema environment.
- Rendering cinema seats.
- Supporting camera interaction.
- Representing seat availability visually.
- Supporting interactive seat selection.
- Synchronizing visualization state with booking-related frontend state.

The 3D representation is a presentation component and does not replace backend booking validation.

### 5.7 Booking Management — booking.js

Responsibilities include:

- Displaying checkout information.
- Managing refreshment selections.
- Handling promotional codes.
- Submitting booking requests.
- Displaying booking confirmations.
- Displaying digital tickets.
- Retrieving customer booking history.
- Handling eligible booking cancellations.

### 5.8 Authentication and Profile — account.js

Responsibilities include:

- Displaying login and registration forms.
- Collecting authentication credentials.
- Displaying authenticated user information.
- Providing profile update forms.
- Providing password change forms.
- Displaying validation and operation feedback.

The profile interface communicates with two dedicated backend endpoints:

- POST /api/profile
- POST /api/profile/password

### 5.9 Administrative Interface — admin.js

Responsibilities include:

- Displaying administrator-only functionality.
- Retrieving administrative statistics.
- Supporting movie management.
- Supporting showtime management.
- Coordinating administrative navigation.
- Displaying management operation feedback.

### 5.10 Advanced Analytics — admin-analytics.js

Responsibilities include:

- Displaying cinema performance statistics.
- Presenting revenue information.
- Displaying occupancy information.
- Presenting movie performance data.
- Rendering interactive charts and statistical summaries.

Analytics data is obtained from backend calculations rather than relying exclusively on hardcoded frontend values.

## 6. Backend Component Design

### 6.1 HTTP Server — server.py

The server is the main entry point of the application.

Responsibilities include:

- Starting the HTTP server.
- Serving static frontend files.
- Routing API requests.
- Parsing JSON request bodies.
- Validating requests.
- Enforcing authentication and authorization.
- Calling application service functions.
- Returning JSON responses.
- Handling HTTP errors.
- Initializing the database.
- Supporting administrator initialization through environment variables.

### 6.2 Authentication Module — cinema/auth.py

Responsibilities include:

- Password hashing.
- Password verification.
- Session creation.
- Current user identification.
- Session expiration handling.
- Session termination.
- Authentication cookie processing.

Password verification is performed against stored password hashes rather than plaintext passwords.

### 6.3 Database Module — cinema/db.py

Responsibilities include:

- Establishing SQLite connections.
- Initializing database tables.
- Enabling foreign key enforcement.
- Configuring database connection timeouts.
- Managing database schema updates.
- Providing demonstration movie and showtime records.
- Managing connection lifecycle.

### 6.4 Application Service Module — cinema/service.py

Responsibilities include:

- Movie and showtime retrieval.
- Seat availability calculations.
- Booking price calculations.
- Booking creation.
- Booking history retrieval.
- Booking cancellation.
- Customer review operations.
- Shared business rules.

Booking operations use database transactions and constraints to maintain data consistency.

### 6.5 Administrative Service — cinema/admin_service.py

Responsibilities include:

- Administrative movie management.
- Administrative showtime management.
- Validation of administrative operations.
- Updating cinema records.
- Preserving relevant historical information.
- Enforcing business rules associated with administrative changes.

### 6.6 Analytics Module — cinema/analytics.py

Responsibilities include:

- Retrieving booking-related information.
- Calculating revenue statistics.
- Calculating occupancy statistics.
- Producing movie performance summaries.
- Preparing analytics data for the administrative interface.

## 7. Database Design

### 7.1 Database Management System

CineVerse uses SQLite because it provides a lightweight relational database suitable for the educational project scope.

The database uses primary keys, foreign keys, unique constraints, and transactions to preserve consistency.

### 7.2 Database Tables

| Table | Primary Key | Description |
|---|---|---|
| users | id | Stores customer and administrator accounts |
| sessions | token_hash | Stores authentication sessions |
| movies | id | Stores movie information |
| showtimes | id | Stores cinema screening schedules |
| favorites | user_id, movie_id | Stores favorite movie associations |
| watchlist | user_id, movie_id | Stores personal watchlist associations |
| reviews | id | Stores movie ratings and comments |
| snacks | id | Stores refreshment information |
| bookings | id | Stores booking records |
| booking_seats | showtime_id, seat | Stores allocated seats |
| booking_snacks | booking_id, snack_id | Stores booking refreshments |

### 7.3 Users Table

| Attribute | Description |
|---|---|
| id | Unique user identifier |
| name | User's full name |
| email | Unique email address |
| password_hash | Securely hashed password |
| role | Customer or administrator role |

Public registration creates customer accounts by default.

### 7.4 Sessions Table

| Attribute | Description |
|---|---|
| token_hash | Hashed authentication token |
| user_id | Associated user |
| expires_at | Session expiration time |

Sessions allow authenticated requests to be associated with existing user accounts.

### 7.5 Movies Table

| Attribute | Description |
|---|---|
| id | Unique movie identifier |
| title | Movie title |
| genre | Movie genre |
| duration | Movie duration |
| rating | Movie rating |
| summary | Movie description |
| emoji | Movie presentation icon |
| accent | Visual accent information |
| active | Movie availability status |
| release_date | Movie release date |

### 7.6 Showtimes Table

| Attribute | Description |
|---|---|
| id | Unique showtime identifier |
| movie_id | Associated movie |
| hall | Cinema hall |
| show_date | Screening date |
| show_time | Screening time |
| base_price | Standard ticket price |
| active | Showtime availability status |

A unique constraint prevents duplicate showtimes with the same movie, hall, date, and time.

### 7.7 Bookings Table

| Attribute | Description |
|---|---|
| id | Unique booking identifier |
| code | Unique booking reference |
| user_id | Booking owner |
| showtime_id | Associated showtime |
| status | Booking status |
| total | Final booking amount |
| discount | Applied discount |
| promo_code | Applied promotional code |
| guest_name | Booking guest name |
| created_at | Booking creation timestamp |

### 7.8 Booking Seats Table

| Attribute | Description |
|---|---|
| showtime_id | Associated showtime |
| seat | Cinema seat identifier |
| booking_id | Associated booking |
| price | Allocated seat price |

The composite primary key consisting of showtime_id and seat prevents the same seat from being allocated twice for one showtime.

### 7.9 Favorites and Watchlist Tables

Favorites and watchlist records are stored independently.

Both tables associate users with movies through composite primary keys.

The watchlist additionally records the creation timestamp.

This design prevents duplicate associations while allowing the same movie to appear independently in a user's favorites and watchlist.

### 7.10 Database Relationships

- One user can have multiple sessions.
- One user can create multiple bookings.
- One movie can have multiple showtimes.
- One showtime can have multiple bookings.
- One booking can contain multiple allocated seats.
- One booking can contain multiple refreshment selections.
- Users and movies have a many-to-many relationship through favorites.
- Users and movies have a many-to-many relationship through watchlist.
- Users and movies are associated through reviews.
- Bookings and snacks have a many-to-many relationship through booking_snacks.

## 8. Authentication and Security Design

### 8.1 Authentication

The authentication process follows these steps:

1. The user submits login credentials.
2. The backend retrieves the corresponding account.
3. The submitted password is verified against the stored password hash.
4. A valid session is created after successful authentication.
5. Subsequent requests include the session cookie.
6. The backend identifies the authenticated user.

### 8.2 Password Security

Passwords are protected using the existing password hashing functions in cinema/auth.py.

The implementation uses salted password hashing rather than reversible encryption or plaintext storage.

Password changes require verification of the existing password before the stored password hash is replaced.

### 8.3 Role-Based Access Control

The system supports customer and administrator roles.

The backend uses authentication and authorization checks to protect restricted operations.

- require_user() verifies that a valid authenticated user exists.
- require_admin() verifies that the authenticated user has administrator privileges.

Unauthenticated requests receive HTTP 401.

Authenticated customers attempting restricted administrative operations receive HTTP 403.

Public registration does not allow users to assign themselves administrator privileges.

### 8.4 Profile Security

Profile updates identify the account using the authenticated session.

The backend updates the account associated with the authenticated user's ID.

User-submitted profile data cannot directly modify the account role.

Duplicate email addresses are rejected through database constraints and backend error handling.

### 8.5 Input Validation

The backend validates submitted data before processing operations.

Validation includes:

- Required account information.
- Email format.
- Password length.
- Movie and showtime information.
- Booking inputs.
- Seat identifiers.
- Promotional codes.
- Administrative operation parameters.

### 8.6 SQL Injection Protection

Parameterized SQL queries separate SQL instructions from user-provided values.

This reduces the risk of SQL injection.

### 8.7 Frontend Security

Shared HTML escaping utilities are used when displaying untrusted values.

Frontend visibility restrictions improve the user experience but do not replace backend authorization.

## 9. Component Interaction Design

### 9.1 Booking Workflow

1. The customer selects a movie.
2. The frontend retrieves available showtimes.
3. The customer selects a showtime.
4. The frontend retrieves seat availability.
5. The customer selects available seats.
6. The customer optionally selects refreshments and promotional codes.
7. The frontend submits the booking request.
8. The backend validates the authenticated user and booking data.
9. The backend calculates the final booking amount.
10. The database transaction stores the booking and allocated seats.
11. The backend returns the booking confirmation.
12. The frontend displays the digital ticket.

If a seat has already been allocated, the backend rejects the conflicting request.

### 9.2 Profile Update Workflow

1. The authenticated user opens the Profile page.
2. The frontend displays existing account information.
3. The user submits updated name and email values.
4. The frontend sends a POST request to /api/profile.
5. The backend verifies the authenticated session.
6. The backend validates the submitted information.
7. The database updates the corresponding user record.
8. The backend returns the updated user information.
9. The frontend updates application state and displays confirmation.

### 9.3 Password Change Workflow

1. The authenticated user submits the current and new passwords.
2. The frontend sends a POST request to /api/profile/password.
3. The backend verifies the authenticated session.
4. The backend validates the new password.
5. The current password is verified against the stored hash.
6. The new password is hashed.
7. The database updates the password hash.
8. The frontend displays the operation result.

### 9.4 Watchlist Workflow

1. The customer selects a movie.
2. The frontend submits a watchlist operation.
3. The backend verifies authentication.
4. The database stores or removes the user-movie association.
5. The backend returns the operation result.
6. The frontend updates the watchlist interface.

### 9.5 Administrative Management Workflow

1. The administrator opens the administrative interface.
2. The frontend submits a management request.
3. The backend verifies administrator privileges.
4. The administrative service validates the requested operation.
5. The database is updated when the operation is valid.
6. The frontend displays the updated information or an error message.

### 9.6 Analytics Workflow

1. The administrator opens the analytics interface.
2. The frontend requests administrative insights.
3. The backend verifies administrator authorization.
4. The analytics module retrieves database records.
5. Revenue, occupancy, and movie performance statistics are calculated.
6. The backend returns structured analytics data.
7. The frontend renders statistical summaries and charts.

## 10. API Design

The application uses HTTP-based API endpoints and JSON communication.

| Method | Endpoint | Responsibility |
|---|---|---|
| GET | /api/health | Health monitoring |
| GET | /api/me | Current user information |
| GET | /api/movies | Movie catalog |
| GET | /api/movies/{id} | Movie details |
| GET | /api/showtimes | Showtime retrieval |
| GET | /api/showtimes/{id}/seats | Seat availability |
| GET | /api/snacks | Refreshment retrieval |
| POST | /api/auth/register | Registration |
| POST | /api/auth/login | Authentication |
| POST | /api/auth/logout | Session termination |
| POST | /api/profile | Profile update |
| POST | /api/profile/password | Password change |
| GET | /api/bookings | Booking history |
| POST | /api/bookings | Booking creation |
| POST | /api/bookings/{id}/cancel | Booking cancellation |
| GET | /api/bookings/{id}/qr | Ticket QR code |
| GET | /api/favorites | Favorite movie retrieval |
| POST | /api/favorites/{id} | Favorite movie toggle |
| GET | /api/watchlist | Watchlist retrieval |
| POST | /api/watchlist | Watchlist addition |
| POST | /api/watchlist/remove | Watchlist removal |
| POST | /api/reviews | Review submission |
| GET | /api/admin/stats | Administrative statistics |
| GET | /api/admin/insights | Advanced analytics |
| GET/POST | /api/admin/movies | Movie retrieval and creation |
| GET/POST | /api/admin/showtimes | Showtime retrieval and creation |

Additional movie and showtime update and deactivation routes are defined in server.py.

## 11. Error Handling Design

The backend returns appropriate HTTP status codes and error messages.

| Status Code | Purpose |
|---|---|
| 200 | Successful operation |
| 201 | Successful resource creation |
| 400 | Invalid input |
| 401 | Missing or failed authentication |
| 403 | Forbidden operation |
| 404 | Resource not found |
| 409 | Conflicting operation |
| 500 | Unexpected server error |

The frontend processes backend errors and displays appropriate feedback.

Buttons may be disabled during pending operations to reduce repeated submissions.

## 12. Testing Architecture

The system uses Python unittest for automated integration testing.

The principal test modules include:

- tests/test_system.py
- tests/test_analytics.py

Testing covers interactions between HTTP endpoints, application services, authentication mechanisms, and database operations.

The test architecture supports:

- Successful operation testing.
- Invalid input testing.
- Authentication testing.
- Authorization testing.
- Database constraint testing.
- Booking conflict testing.
- Profile management testing.
- Administrative analytics testing.
- Regression testing.

Manual browser testing supplements automated backend testing, particularly for frontend navigation, responsiveness, interactive charts, and 3D visualization.

## 13. CI/CD Architecture

GitHub Actions supports automated software validation.

The intended workflow is:

**Feature Branch → Pull Request → Automated Checks → Peer Review → Main Branch → Deployment Workflow**

The CI/CD process supports:

- Automated syntax checks.
- Automated integration tests.
- Regression detection.
- Validation before integration.
- Deployment triggering after successful checks.

Actual workflow execution and deployment success must be verified through GitHub Actions and hosting logs.

## 14. Deployment Architecture

The target deployment platform is Render.

The application is designed to run as a Python web service.

Deployment configuration includes:

- Python application runtime.
- Application dependencies.
- Server startup command.
- Hosting-provided port configuration.
- Secure session cookie configuration.
- Administrator environment variables.
- Database path configuration.
- Optional persistent storage.
- GitHub Actions deployment hook.

Sensitive credentials and deployment hooks must not be committed to the repository.

SQLite persistence depends on the hosting configuration. An ephemeral filesystem may cause application data to be lost after a restart or redeployment.

## 15. Design Decisions and Trade-offs

| Decision | Reason | Limitation |
|---|---|---|
| Vanilla JavaScript | Lightweight modular frontend | More manual state management |
| Python HTTP server | Simple educational backend | Not a production-grade application framework |
| SQLite | Easy setup and relational constraints | Limited production scalability |
| Three.js | Interactive 3D visualization | Additional rendering complexity |
| Role-based authorization | Clear customer/admin separation | Limited permission granularity |
| Modular services | Supports maintainability and teamwork | Shared components require coordination |
| GitHub Actions | Automated validation | Deployment depends on external configuration |

## 16. Design Limitations and Future Improvements

Potential improvements include:

- Migration to a managed production database.
- Stronger session management.
- Session invalidation following password changes.
- Email ownership verification.
- Password recovery functionality.
- Additional rate limiting and CSRF protection.
- Production monitoring and database backups.
- Advanced accessibility testing.
- Browser-based automated testing.
- Real payment gateway integration.
- Verified ticket admission systems.

Booking rescheduling is excluded from the confirmed component design until its implementation is verified.

## 17. Related Design Documentation

The following artifacts complement this document:

- Software Requirements Specification.
- Entity Relationship Diagram.
- Use Case Diagram.
- System Architecture Diagram.
- Sequence Diagrams.
- Test Plan.
- Deployment Documentation.
- Agile Sprint Cycle.
- Team Backlog.

Design diagrams should be updated to remain consistent with the integrated Phase 2 implementation.

## 18. Conclusion

CineVerse uses a modular client-server architecture that separates presentation, application logic, and relational data management.

The Phase 2 design extends the original system through advanced seat visualization, customer profile management, security verification, personalized movie collections, administrative management, and cinema analytics.

The architecture supports collaborative development, automated testing, maintainability, and future system enhancements.
