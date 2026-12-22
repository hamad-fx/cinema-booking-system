# CineVerse — UML and System Architecture Documentation

**Project:** CineVerse Cinema Booking System  
**Phase:** Phase 2 — Comprehensive Engineering, Agile and DevOps  
**Modeling Language:** UML-style modeling and Mermaid  
**Team Size:** 5 members

---

## 1. Overview

This directory contains the system design and architectural diagrams for CineVerse. These models describe the system's functional requirements, domain structure, database relationships, component interactions, booking workflows, lifecycle states, and deployment architecture.

The diagrams have been updated to reflect Phase 2 functionality and the current system implementation.

## 2. Diagram Index

| ID | Diagram | Source File | Purpose |
|---|---|---|---|
| D01 | Use Case Diagram | [Use_Case.mmd](Use_Case.mmd) | Identifies system actors and available functionality. |
| D02 | Class Diagram | [Class_Diagram.mmd](Class_Diagram.mmd) | Describes conceptual domain classes, attributes, operations, and relationships. |
| D03 | Entity Relationship Diagram | [ERD.mmd](ERD.mmd) | Documents database entities, keys, and relationships. |
| D04 | Component Architecture | [Component_Architecture.mmd](Component_Architecture.mmd) | Describes frontend, backend, and data layer components. |
| D05 | Sequence Diagram | [Sequence_Booking.mmd](Sequence_Booking.mmd) | Models interactions during booking and rescheduling. |
| D06 | Activity Diagram | [Activity_Booking.mmd](Activity_Booking.mmd) | Describes booking, rescheduling, cancellation, and decision flows. |
| D07 | State Diagram | [State_Booking.mmd](State_Booking.mmd) | Models the booking lifecycle and state transitions. |
| D08 | Deployment Diagram | [Deployment.mmd](Deployment.mmd) | Describes development, CI/CD, and planned live hosting infrastructure. |

## 3. Use Case Diagram

The Use Case Diagram identifies three primary system actors:

- Visitor
- Customer
- Administrator

The diagram contains 27 use cases grouped into five functional areas:

- Movie discovery
- Authentication and profile management
- Cinema booking
- Personalized experience
- Administration

Phase 2 additions include advanced seat selection, 3D cinema visualization, booking rescheduling, customer profile management, watchlist management, and advanced administration.

## 4. Class Diagram

The Class Diagram represents 11 conceptual domain classes:

- User
- Session
- Movie
- Showtime
- Booking
- BookingSeat
- Snack
- BookingSnack
- Favorite
- Watchlist
- Review

The model describes attributes, conceptual operations, associations, composition, and multiplicities.

CineVerse uses a modular procedural Python implementation. Therefore, these domain classes represent conceptual system entities rather than a direct mapping to implemented Python classes.

## 5. Entity Relationship Diagram

The ERD represents the 11 tables defined in the SQLite database schema.

It documents:

- Primary keys
- Foreign keys
- Unique keys
- Composite primary keys
- One-to-many relationships
- Association tables

The composite primary key in the booking_seats table prevents duplicate seat allocation for the same showtime.

The favorites and watchlist tables use composite primary keys to prevent duplicate user-movie associations.

Additional database constraints are defined in cinema/db.py.

## 6. Component Architecture

CineVerse follows a three-tier logical architecture.

| Layer | Technology | Responsibility |
|---|---|---|
| Presentation | HTML, CSS and JavaScript | User interface and client-side interactions |
| Application | Python | HTTP API, authentication, authorization and business logic |
| Data | SQLite | Database access and persistent data management |

The frontend communicates with the backend through HTTP requests and JSON responses.

The backend includes dedicated modules for authentication, booking services, administration, analytics, and database management.

These layers represent logical separation of responsibilities rather than independently deployed microservices.

## 7. Sequence Diagram

The Sequence Diagram models interactions between the customer, browser interface, Python API, authentication component, booking service, and SQLite database.

The main scenarios include:

- Movie discovery and seat availability retrieval
- Authentication validation
- Successful booking confirmation
- Seat conflict handling
- Booking validation failures
- Booking rescheduling
- Transaction commit and rollback

Database transactions and unique seat constraints help prevent double booking.

## 8. Activity Diagram

The Activity Diagram documents the main customer workflows:

- Browsing and selecting movies
- Selecting showtimes and seats
- Reviewing prices and optional extras
- Authentication and checkout
- Booking confirmation
- Viewing booking history and tickets
- Rescheduling existing bookings
- Cancelling eligible bookings

Decision nodes represent validation, authentication, seat availability, and booking eligibility.

## 9. State Diagram

The State Diagram describes the logical lifecycle of a booking, including draft creation, seat selection, checkout, validation, confirmation, rescheduling, cancellation, and past showtime conditions.

The implemented database booking statuses are:

- confirmed
- cancelled

Other states represent temporary interface states or logical lifecycle conditions rather than additional stored database statuses.

Successful rescheduling preserves the original booking ID and booking code. Failed rescheduling transactions preserve the original booking through rollback.

## 10. Deployment Diagram

The Deployment Diagram describes the development and deployment environments.

The current GitHub Actions configuration includes:

- Python validation across versions 3.11, 3.12 and 3.13
- JavaScript syntax validation using Node.js 22
- Automated testing
- Branch coverage measurement
- Test and coverage reports
- Bandit security scanning
- pip-audit dependency auditing
- Security report artifacts
- Conditional deployment from the main branch

The configured deployment workflow currently targets Render through a secret deployment hook.

Security scan findings are reported, but individual scan steps are configured to continue on error.

Live deployment requires a configured hosting service, deployment credentials, successful deployment, and public accessibility verification.

The final hosting provider and public application URL must be confirmed before project submission.

## 11. Phase 2 Modeling Updates

| Functional Area | Related Diagrams |
|---|---|
| Advanced seat selection and 3D visualization | Use Case, Component, Activity |
| Booking rescheduling | Use Case, Class, Sequence, Activity, State |
| Customer profile and password management | Use Case, Class, Component |
| Role-based authentication | Use Case, Class, Component, Sequence |
| Favorites and watchlist | Use Case, Class, ERD, Component |
| Movie and showtime management | Use Case, Class, ERD, Component |
| Advanced administration and analytics | Use Case, Component |
| Automated testing and code coverage | Deployment |
| Security and dependency scanning | Deployment |
| Continuous deployment | Deployment |

## 12. Viewing the Diagrams

All diagrams are maintained as editable Mermaid source files.

### Option A — Mermaid Live Editor

1. Open the required .mmd file.
2. Copy its Mermaid source code.
3. Visit [Mermaid Live Editor](https://mermaid.live/).
4. Paste the source code into the editor.
5. Preview the rendered diagram.
6. Export the diagram as SVG or PNG if required.

### Option B — Visual Studio Code

1. Open the project repository in Visual Studio Code.
2. Install a compatible Mermaid preview extension.
3. Open the required Mermaid source file.
4. Preview the diagram using the extension.

## 13. Related Documentation

- [Project README](../../README.md)
- [Software Requirements Specification](../SRS.md)
- [Software Design Document](../SDD.md)
- [Testing Documentation](../TEST_PLAN.md)
- [Deployment Documentation](../DEPLOYMENT.md)
- [Project Delivery Checklist](../PROJECT_DELIVERY_CHECKLIST.md)
- [GitHub Actions Workflow](../../.github/workflows/ci-cd.yml)

## 14. Modeling Conventions and Limitations

The diagrams use Mermaid syntax to represent UML-style and architectural models.

The Use Case, Activity, Component Architecture, and Deployment diagrams use flowchart-based representations.

If strict UML notation is required by the instructor, the corresponding models should be adapted using a dedicated UML modeling tool such as draw.io or StarUML.

The diagrams represent selected system scenarios and logical relationships rather than every implementation detail.

The deployment model describes the configured deployment pipeline and planned hosting architecture. It does not independently establish that the application is publicly accessible.

## 15. Final Verification Checklist

- [ ] All eight Mermaid diagrams render successfully.
- [ ] All diagram links are accessible.
- [ ] Diagram content matches the final main branch.
- [ ] UML notation satisfies the instructor's requirements.
- [ ] Final hosting configuration is reflected in the deployment diagram.
- [ ] Public application URL is verified and documented.
- [ ] Documentation pull request is reviewed and merged.

---

**CineVerse — Phase 2 System Design and Modeling Documentation**
