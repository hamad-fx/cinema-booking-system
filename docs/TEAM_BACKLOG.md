# CineVerse — Product Backlog and Sprint Planning

**Version:** 2.0  
**Project:** Cinema Booking System  
**Team Size:** 5 Members  
**Phase:** Phase 1 and Phase 2  
**Last Updated:** December 20, 2026

## 1. Purpose

This document defines the CineVerse product backlog, sprint objectives, feature ownership, task priorities, acceptance criteria, and collaborative development workflow.

It updates the initial project plan to reflect the team's Phase 1 and Phase 2 responsibilities.

GitHub Issues, Pull Requests, commit history, and the GitHub Project board remain the primary sources for actual implementation status and individual contribution evidence.

## 2. Team Members and Responsibilities

| Team Member | Primary Responsibility |
|---|---|
| Hamad | Seat selection, 3D cinema visualization, booking enhancements, CI/CD, and system integration |
| Yasmen | Movie catalog, registration security verification, customer profile management, and documentation |
| Maryam | Movie details, showtimes, favorites, watchlist, and documentation |
| Omar | Authentication improvements, administrative dashboard, and advanced cinema analytics |
| Seif | Booking management, administrative movie management, and showtime management |

All members participate in development, testing, code review, issue tracking, and Scrum activities.

## 3. Product Vision

CineVerse aims to provide an interactive cinema booking platform that allows customers to discover movies, select seats, manage bookings, and personalize their experience.

The platform also provides administrators with cinema management functionality and database-driven business analytics.

## 4. Backlog Prioritization

| Priority | Meaning |
|---|---|
| P0 — Critical | Essential security, integration, deployment, or blocking functionality |
| P1 — High | Core customer and administrator functionality |
| P2 — Medium | User experience improvements and supporting features |
| P3 — Low | Optional enhancements and future improvements |

Priorities may be adjusted during sprint planning according to dependencies, technical risks, and project requirements.

## 5. Sprint 1 — Phase 1

### Sprint Goal

Establish the core cinema booking system and deliver a functional demonstration of the main customer journey.

### Sprint Backlog

| ID | Feature or Task | Owner | Priority |
|---|---|---|---|
| S1-01 | Movie catalog improvements | Yasmen | P1 |
| S1-02 | Movie search and filtering | Yasmen | P1 |
| S1-03 | Movie details and showtime improvements | Maryam | P1 |
| S1-04 | Showtime loading and error handling | Maryam | P2 |
| S1-05 | Interactive seat selection | Hamad | P1 |
| S1-06 | Clear seat selection and dynamic pricing | Hamad | P1 |
| S1-07 | Booking and checkout improvements | Seif | P1 |
| S1-08 | Booking history and cancellation improvements | Seif | P1 |
| S1-09 | Login and registration validation | Omar | P0 |
| S1-10 | Password visibility and session improvements | Omar | P1 |
| S1-11 | Automated testing and initial CI/CD | Hamad and team | P0 |
| S1-12 | Initial project documentation | Team | P1 |
| S1-13 | System integration and demonstration preparation | Team | P0 |

### Sprint 1 Acceptance Criteria

- Users can browse and search movies.
- Users can view movie details and available showtimes.
- Customers can select available seats.
- Booking prices are calculated correctly.
- Customers can register and authenticate.
- Customers can access booking information.
- Core booking operations maintain database consistency.
- Initial automated testing and project documentation are available.

## 6. Sprint 2 — Phase 2

### Sprint Goal

Extend the Phase 1 system with advanced customer functionality, interactive cinema visualization, administrative management, analytics, security verification, and improved software engineering practices.

### Phase 2 Feature Backlog

| ID | Feature | Owner | Priority | Evidence or Status |
|---|---|---|---|---|
| S2-01 | Advanced 3D seat selection | Hamad | P1 | Implementation present in integrated source; final verification required |
| S2-02 | Booking rescheduling | Hamad | P1 | Pending implementation or acceptance verification |
| S2-03 | Registration security and role-based access verification | Yasmen | P0 | PR #18 merged |
| S2-04 | Customer profile management | Yasmen | P1 | PR #21 merged |
| S2-05 | Favorites and personal movie collection improvements | Maryam | P1 | GitHub feature history |
| S2-06 | Personal movie watchlist | Maryam | P1 | GitHub feature history |
| S2-07 | Administrative dashboard | Omar | P1 | GitHub feature history |
| S2-08 | Advanced cinema analytics and interactive charts | Omar | P1 | PR #29 merged |
| S2-09 | Administrative movie management | Seif | P1 | GitHub feature history |
| S2-10 | Administrative showtime management | Seif | P1 | GitHub feature history |

Implementation, review, merge, and acceptance status must be verified separately. A merged Pull Request does not automatically establish that all acceptance criteria have been satisfied.

## 7. Phase 2 User Stories and Acceptance Criteria

### S2-01 — Advanced 3D Seat Selection

**Owner:** Hamad

**User Story:** As a customer, I want to explore an interactive 3D cinema hall so that I can select seats more confidently.

**Acceptance Criteria:**

- The cinema hall provides an interactive 3D representation.
- Customers can identify available and occupied seats.
- Customers can select and deselect eligible seats.
- Seat selections remain consistent between supported views.
- The backend validates seat identifiers and availability.
- Conflicting seat bookings are rejected.
- The booking summary reflects selected seats and applicable prices.

### S2-02 — Booking Rescheduling

**Owner:** Hamad

**User Story:** As a customer, I want to reschedule an eligible booking so that I can attend a different screening when my plans change.

**Acceptance Criteria:**

- Only the booking owner can request rescheduling.
- The system validates booking eligibility.
- The replacement showtime and seats are validated.
- The system prevents duplicate seat allocation.
- Existing booking data remains consistent if rescheduling fails.
- The updated booking information is displayed after success.
- Automated tests verify successful and rejected operations.

**Status Note:** This feature remains subject to implementation and acceptance verification.

### S2-03 — Registration Security Verification

**Owner:** Yasmen

**User Story:** As a system administrator, I want account registration and protected endpoints to enforce role restrictions so that unauthorized users cannot obtain administrative privileges.

**Acceptance Criteria:**

- Public registration assigns the customer role.
- A submitted administrator role cannot elevate customer privileges.
- Unauthenticated administrative requests return HTTP 401.
- Authenticated customers attempting restricted administrative operations receive HTTP 403.
- Automated integration tests verify the existing authorization behavior.

**Contribution Scope:** This work adds automated security verification to the existing authentication infrastructure.

**Related Issue:** #19  
**Related Pull Request:** #18

### S2-04 — Customer Profile Management

**Owner:** Yasmen

**User Story:** As an authenticated customer, I want to update my personal information and password so that I can maintain my account securely.

**Acceptance Criteria:**

- Authenticated users can access the Profile page.
- Users can update their names and email addresses.
- Invalid profile information is rejected.
- Duplicate email addresses are rejected.
- Users can change their passwords.
- The current password must be verified before changing it.
- New passwords satisfy the configured length requirements.
- Passwords are stored as hashes.
- Users cannot change their account role through profile updates.
- Automated integration tests cover successful and rejected operations.

**Related Issue:** #20  
**Related Pull Request:** #21

### S2-05 — Favorites and Movie Collection Improvements

**Owner:** Maryam

**User Story:** As a customer, I want to maintain a collection of favorite movies so that I can find preferred movies easily.

**Acceptance Criteria:**

- Customers can add movies to their favorites.
- Customers can remove movies from their favorites.
- Favorite movies can be retrieved through the customer interface.
- Favorite records are associated with the authenticated user.
- The interface provides appropriate operation feedback.
- Favorite movie functionality remains independent of the watchlist.

### S2-06 — Personal Watchlist

**Owner:** Maryam

**User Story:** As a customer, I want to save movies to a watchlist so that I can revisit movies that I intend to watch later.

**Acceptance Criteria:**

- Authenticated customers can add movies to their watchlist.
- Customers can remove movies from their watchlist.
- Customers can view their saved movies.
- Watchlist records persist in the database.
- Duplicate user-movie associations are prevented.
- Customers cannot access another user's private watchlist.
- Watchlist operations remain independent of favorites.

### S2-07 — Administrative Dashboard

**Owner:** Omar

**User Story:** As an administrator, I want a centralized dashboard so that I can monitor cinema operations.

**Acceptance Criteria:**

- The dashboard is accessible to authorized administrators.
- Unauthorized users cannot access protected administrative data.
- The dashboard displays relevant booking statistics.
- Statistical information is retrieved from backend services.
- The interface handles loading and error states.
- Administrative navigation remains consistent with the application.

### S2-08 — Advanced Cinema Analytics

**Owner:** Omar

**User Story:** As an administrator, I want detailed cinema analytics so that I can understand revenue, occupancy, and movie performance.

**Acceptance Criteria:**

- The system calculates simulated booking revenue.
- Ticket and concession revenue information is available.
- Movie performance statistics are displayed.
- Cinema occupancy is calculated using booking and capacity data.
- Cancelled bookings are excluded where applicable.
- Interactive charts and statistical summaries are displayed.
- Analytics endpoints enforce administrator authorization.
- Automated tests verify important analytics calculations.

**Related Pull Request:** #29

### S2-09 — Administrative Movie Management

**Owner:** Seif

**User Story:** As an administrator, I want to manage movie records so that the cinema catalog remains accurate.

**Acceptance Criteria:**

- Administrators can create movie records.
- Administrators can edit movie information.
- Administrators can deactivate eligible movies.
- Invalid movie information is rejected.
- Historical booking information is preserved.
- Unauthorized users cannot perform movie management operations.

### S2-10 — Administrative Showtime Management

**Owner:** Seif

**User Story:** As an administrator, I want to manage movie showtimes so that cinema screenings remain organized.

**Acceptance Criteria:**

- Administrators can create showtimes.
- Administrators can edit eligible showtimes.
- Administrators can deactivate or cancel eligible showtimes.
- Duplicate or invalid scheduling information is rejected.
- Operations that conflict with confirmed bookings are restricted.
- Administrative authorization is enforced on the backend.

## 8. Engineering and Documentation Backlog

| ID | Task | Owner | Priority |
|---|---|---|---|
| E01 | Expand automated integration testing | All members | P0 |
| E02 | Improve CI/CD workflows | Hamad | P0 |
| E03 | Maintain GitHub Project board and milestones | Omar and team | P1 |
| E04 | Update Software Requirements Specification | Yasmen and documentation team | P1 |
| E05 | Prepare Software Design Document | Yasmen and documentation team | P1 |
| E06 | Update UML and database diagrams | Documentation team | P1 |
| E07 | Update test plan and verification evidence | Documentation team and feature owners | P1 |
| E08 | Document Agile sprint activities | Yasmen and Maryam | P1 |
| E09 | Maintain Scrum meeting records | All members | P1 |
| E10 | Verify live deployment | Hamad and team | P0 |
| E11 | Review cross-feature integration | All members | P0 |
| E12 | Prepare final demonstration | All members | P0 |
| E13 | Review deployment documentation | Hamad and documentation team | P1 |
| E14 | Update final project delivery checklist | All members | P1 |

## 9. Feature Dependencies

| Feature | Dependency |
|---|---|
| Customer profile management | Existing authentication and users table |
| Favorites and watchlist | Authentication and movie catalog |
| Advanced seat selection | Showtimes and backend seat availability |
| Booking rescheduling | Booking management and seat validation |
| Administrative dashboard | Administrator authorization |
| Movie management | Movie database and administrative services |
| Showtime management | Movie management and booking constraints |
| Advanced analytics | Booking records and administrative authorization |
| Live deployment | Integrated source code and successful CI checks |

Dependencies should be considered during sprint planning and Pull Request integration.

## 10. GitHub Issue Management

Each independently tracked feature should have a GitHub Issue containing:

- Clear feature title.
- Feature description or user story.
- Assigned team member.
- Priority.
- Acceptance criteria.
- Relevant milestone.
- Project board status.
- Estimated effort and target date where available.
- Associated Pull Request.

Issue numbers must be obtained from GitHub rather than invented.

Bug fixes, documentation tasks, and integration problems should also be tracked when appropriate.

## 11. Project Board Workflow

The recommended workflow consists of:

1. Todo — Identified and assigned work.
2. In Progress — Implementation has started.
3. In Review — Pull Request submitted for review.
4. Done — Required implementation, testing, review, and integration completed.

Blocked tasks should be identified using the appropriate project field, label, or issue comment.

The GitHub Project board is the authoritative source for current task status.

## 12. Feature-First Development Workflow

Each team member follows the following process:

1. Identify and assign the feature issue.
2. Synchronize with the latest main branch.
3. Create a dedicated feature branch.
4. Implement the feature independently.
5. Perform relevant local testing.
6. Create meaningful commits.
7. Push the feature branch.
8. Open a Pull Request.
9. Link the associated issue.
10. Request review from another team member.
11. Address review feedback.
12. Verify automated checks.
13. Merge the approved changes.
14. Update the project board.

Documentation changes should also use dedicated branches and Pull Requests.

## 13. Definition of Ready

A backlog item is ready for implementation when:

- Its objective is clearly defined.
- A responsible team member is assigned.
- Acceptance criteria are documented.
- Relevant dependencies are identified.
- Its priority is established.
- Required implementation information is available.

## 14. Definition of Done

A feature is considered complete when:

- Its acceptance criteria have been satisfied.
- Relevant frontend and backend changes are implemented.
- Database operations are verified where applicable.
- Appropriate automated or manual tests are completed.
- The implementation is committed to a dedicated branch.
- A Pull Request has been reviewed by another team member.
- Required CI checks have passed.
- Approved changes are integrated into the main branch.
- Relevant documentation and project tracking are updated.

Documentation-only and testing-only tasks must satisfy the acceptance criteria appropriate to their scope.

## 15. Sprint Review and Retrospective

At the end of each sprint, the team should review:

- Completed features.
- Outstanding backlog items.
- Test results.
- Integration problems.
- Review feedback.
- Technical risks.
- Documentation progress.
- Improvements for the next sprint.

Actual meeting outcomes and decisions should be recorded in the Scrum documentation.

## 16. Risks and Blockers

| Risk | Mitigation |
|---|---|
| Merge conflicts in shared modules | Coordinate changes and review integration carefully |
| Inconsistent frontend and backend behavior | Perform integration and manual browser testing |
| Unauthorized administrative access | Enforce backend authorization and security tests |
| Duplicate seat allocation | Use database constraints and transactions |
| Incomplete documentation | Assign documentation responsibilities and request reviews |
| Deployment failures | Verify CI checks, hosting configuration, and application logs |
| SQLite persistence limitations | Review hosting storage configuration |
| Unverified feature completion | Maintain accurate issue status and acceptance evidence |

## 17. Future Product Backlog

The following items are potential future enhancements rather than confirmed Phase 2 deliverables:

- Real payment gateway integration.
- Password recovery.
- Email ownership verification.
- Email and SMS booking notifications.
- Advanced accessibility improvements.
- Production database migration.
- Additional performance and browser-based testing.
- Production monitoring and backup mechanisms.

## 18. Traceability and References

- Repository: https://github.com/hamad-fx/cinema-booking-system
- Software Requirements Specification: docs/SRS.md
- Software Design Document: docs/SDD.md
- Test Plan: docs/TEST_PLAN.md
- Deployment Guide: docs/DEPLOYMENT.md
- Agile Sprint Cycle: docs/scrum/SPRINT_CYCLE.md
- System Diagrams: docs/diagrams/
- Delivery Checklist: docs/PROJECT_DELIVERY_CHECKLIST.md

GitHub Issues, Pull Requests, individual commits, review records, CI results, and deployment evidence should be used to verify final project completion.

## 19. Conclusion

The CineVerse backlog organizes development across two main sprints and identifies the responsibilities of all five team members.

The Phase 2 backlog extends the core cinema booking system with advanced customer functionality, administrative management, security verification, interactive visualization, analytics, and improved engineering practices.

Final completion must be established through implementation evidence, testing, peer review, and successful integration.
