# 🎬 CineVerse — Cinema Booking System

[![CI/CD](https://github.com/hamad-fx/cinema-booking-system/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/hamad-fx/cinema-booking-system/actions/workflows/ci-cd.yml)
![Python](https://img.shields.io/badge/Python-3.10%2B-blue)
![Database](https://img.shields.io/badge/Database-SQLite-003B57)
![Frontend](https://img.shields.io/badge/Frontend-Vanilla%20JavaScript-F7DF1E)
![Phase](https://img.shields.io/badge/Phase%201-Final%20Integration-orange)

A university software engineering team project demonstrating a full-stack cinema reservation system, collaborative development, automated testing, and continuous integration. CineVerse provides an English-language interface, sample movie data, and prices in Egyptian pounds (EGP).

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [System Architecture](#system-architecture)
- [Team and Contributions](#team-and-contributions)
- [GitHub Workflow](#github-workflow)
- [Continuous Integration](#continuous-integration)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Project Status and Roadmap](#project-status-and-roadmap)
- [Documentation](#documentation)
- [Limitations](#limitations)

## Features

| Module | Functionality |
| --- | --- |
| Movie catalog | Browse movies, search, and filter by genre |
| Movie details | View film information, reviews, and showtimes |
| Seat selection | Interactive 48-seat map, occupied-seat restrictions, maximum eight seats per booking, and Clear Selection |
| Pricing | Regular and VIP tickets, with a 70 EGP VIP surcharge, snacks and demo promo codes |
| Booking | Mock checkout, booking confirmation, history, cancellation, printable tickets and QR images |
| Authentication | Account registration, login, logout, hashed passwords and session cookies |
| Favorites and reviews | Save favorite movies and submit reviews |
| Administration | Admin-only movie/showtime creation and demo booking analytics |

The project began from a supplied full-stack reference implementation. The table describes system capabilities, not a claim that each capability was independently implemented during Phase 1. Team improvements and their verification status are documented below.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript (ES modules) |
| Backend | Python HTTP server and REST-style JSON API |
| Database | SQLite |
| Authentication | Server-side password hashing and HttpOnly session cookies |
| QR tickets | `qrcode[pil]` |
| Automated tests | Python `unittest`, temporary SQLite database |
| CI | GitHub Actions, Python matrix, Node.js syntax checks |
| Planned deployment | Render deployment hook |

## Getting Started

### Prerequisites

- Python 3.10 or newer (CI targets 3.11, 3.12 and 3.13).
- Git, a web browser, and optionally VS Code.
- Node.js is needed only for local JavaScript syntax checks, not to run the application.

### Installation and startup

```bash
git clone https://github.com/hamad-fx/cinema-booking-system.git
cd cinema-booking-system
python -m pip install -r requirements.txt
python server.py
```

Open **<http://localhost:8000/>** in your browser. On Windows, use `py` instead of `python` if required. No NPM installation or separate database server is needed. Stop the server with `Ctrl+C`.

### Demo workflow

1. Create an account and sign in.
2. Browse or search the movie catalog.
3. Open a movie and select a showtime.
4. Select available seats, or use Clear Selection to start over.
5. Review pricing and optionally choose snacks or a demo promo code.
6. Confirm a mock booking and view the ticket and booking history.
7. Cancel an eligible booking and verify that its seats become available again.

### Optional admin account

Set a unique demo admin password of at least 12 characters before starting the server. For PowerShell:

```powershell
$env:DEMO_ADMIN_EMAIL="admin@your-team.example"
$env:DEMO_ADMIN_PASSWORD="replace-with-a-unique-demo-password"
python server.py
```

For Bash, use `export` instead of `$env:`. Never commit real credentials or `.env` files.

## System Architecture

```mermaid
flowchart LR
    U[User browser] --> F[HTML / CSS / JavaScript]
    F -->|HTTP / JSON| B[Python HTTP server]
    B --> A[Authentication]
    B --> S[Booking and pricing services]
    A --> D[(SQLite)]
    S --> D
    S --> Q[Demo QR tickets]
```

The frontend manages user interactions and price previews. The backend validates booking requests and calculates authoritative prices. SQLite transactions and seat uniqueness rules prevent double booking for the same showtime.

## Team and Contributions

| Member | GitHub | Branch | Phase 1 ownership | Contribution / status |
| --- | --- | --- | --- | --- |
| Yasmen | [Yasmen1234](https://github.com/Yasmen1234) | `yasmen` | F01 — Movie Catalog | Search and filter improvements, [PR #2](https://github.com/hamad-fx/cinema-booking-system/pull/2) merged |
| Maryam | [maryammashaly68](https://github.com/maryammashaly68) | `maryam` | F03 — Movie Details & Showtimes | Loading and error handling, [PR #1](https://github.com/hamad-fx/cinema-booking-system/pull/1) merged |
| Hamad | [hamad-fx](https://github.com/hamad-fx) | `hamad` | F05 — Seat Selection; CI and integration coordination | CI enhancements and Clear Selection, [PR #4](https://github.com/hamad-fx/cinema-booking-system/pull/4) and [PR #5](https://github.com/hamad-fx/cinema-booking-system/pull/5) merged |
| Seif | [sief-21](https://github.com/sief-21) | `seif` | F07 — Booking & Checkout | Booking cancellation improvements, [PR #3](https://github.com/hamad-fx/cinema-booking-system/pull/3) merged |
| Naged | [naged22](https://github.com/naged22) | `naged` | F09 — User Authentication | Authentication enhancement integration pending verification; CI review contribution |

Feature ownership follows the team backlog. The merged status above reflects the integration evidence available on November 28, 2026; it is not a live repository audit.

## GitHub Workflow

The team uses individual branches, feature issues, peer reviews, automated checks and a shared integration branch (`main`).

```mermaid
flowchart TD
    I[Assigned issue] --> F[Individual branch]
    F --> C[Meaningful code changes and commits]
    C --> P[Pull request to main]
    P --> T[Automated CI]
    T -->|Pass| R[Peer code review]
    T -->|Fail| C
    R -->|Changes requested| C
    R -->|Approved| M[Merge into main]
    M --> V[Integration verification]
    V --> D[Close completed issue]
```

Before merging, review the changed files, confirm the latest checks and approval, and resolve conflicts. Link issues to pull requests using `Closes #<issue-number>` where the PR completes the task. Keep the Phase 1 milestone and project board aligned with verified progress. The intended main-branch protection policy requires a pull request, passing CI checks, and peer approval; verify the active ruleset in repository settings.

- [Issues](https://github.com/hamad-fx/cinema-booking-system/issues)
- [Pull Requests](https://github.com/hamad-fx/cinema-booking-system/pulls)
- [Milestones](https://github.com/hamad-fx/cinema-booking-system/milestones)
- [Projects](https://github.com/hamad-fx/cinema-booking-system/projects)
- [Actions](https://github.com/hamad-fx/cinema-booking-system/actions)

## Continuous Integration

Workflow: [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml)

The enhanced CI workflow runs on pushes to the configured team branches and `main`, on pull requests targeting `main`, and through manual dispatch.

| CI component | Purpose |
| --- | --- |
| Python matrix (3.11, 3.12, 3.13) | Verify compatibility across multiple Python versions |
| Dependency installation and pip caching | Prepare consistent dependencies and speed up repeated runs |
| Python compilation | Detect Python syntax errors |
| Node.js 22 / JavaScript syntax checks | Detect JavaScript syntax errors |
| Integration tests | Exercise backend HTTP endpoints and database behavior |
| Test artifacts | Preserve downloadable test logs for each Python version |
| Concurrency control and timeout | Cancel superseded runs within the same event/ref and limit job duration |
| Conditional deployment | Request Render deployment only after successful checks on a push to `main`, if a hook is configured |

CI checks are not equivalent to browser-based UI testing. The deployment step being skipped on feature branches and pull requests is expected. A configured deployment hook requests deployment; it does not itself prove that the public website is healthy.

## Testing

### Local automated checks

```bash
python -m compileall -q cinema server.py tests
python -m unittest discover -s tests -v
```

Optional JavaScript validation in PowerShell (requires Node.js):

```powershell
Get-ChildItem public/js -Filter *.js -Recurse | ForEach-Object {
    node --check $_.FullName
    if ($LASTEXITCODE -ne 0) { throw "JavaScript syntax check failed" }
}
```

### Recorded integration baseline

| Metric | Observed result |
| --- | --- |
| Date | November 28, 2026 |
| Branch | `main` |
| Commit | `2e74ff7` |
| Automated tests | 14 passed, 0 failed |
| Runtime | 3.022 seconds |
| Python syntax validation | Passed |

This is a recorded local result for the specified commit, not a guarantee about later commits. The tests use a temporary SQLite database and cover authentication, catalog filtering, showtimes, booking authorization, seat conflicts, concurrent reservations, VIP pricing, invalid input, cancellation, QR access, reviews and admin authorization.

The enhanced CI also passed on Python 3.11, 3.12 and 3.13 in the [recorded workflow run](https://github.com/hamad-fx/cinema-booking-system/actions/runs/45653714052).

### Final manual verification checklist

- [ ] Register, sign in and sign out on the integrated version.
- [ ] Search/filter movies and select a showtime.
- [ ] Select regular/VIP seats and clear the selection.
- [ ] Confirm a booking and verify ticket details.
- [ ] Cancel an eligible booking and verify seat release.
- [ ] Verify the latest authentication enhancements on `main`.
- [ ] Re-run automated tests and verify the latest main-branch CI after final integration.

## Project Structure

```text
cinema-booking-system/
├── server.py                  # HTTP API and static file server
├── cinema/
│   ├── db.py                  # Database schema and connections
│   ├── auth.py                # Authentication and sessions
│   └── service.py             # Booking and pricing logic
├── public/
│   ├── index.html             # Application entry point
│   ├── css/style.css          # Shared styling
│   └── js/
│       ├── app.js             # Navigation and application state
│       ├── api.js             # API and formatting helpers
│       ├── catalog.js         # Movie catalog
│       ├── showtimes.js       # Movie details and showtimes
│       ├── seats.js           # Interactive seat selection
│       ├── booking.js         # Checkout and booking history
│       ├── account.js         # Authentication UI
│       └── admin.js           # Administration UI
├── tests/test_system.py       # Integration test suite
├── docs/                     # Requirements, diagrams and planning
├── .github/
│   ├── workflows/ci-cd.yml    # Automated CI and deploy hook
│   ├── ISSUE_TEMPLATE/        # Issue templates
│   └── pull_request_template.md
├── requirements.txt
└── README.md
```

## Project Status and Roadmap

### Phase 1 — Core Features & CI

- [x] Repository and individual team branches established.
- [x] Core reference application available.
- [x] Enhanced CI and four members' feature improvements recorded on `main`.
- [x] Phase 1 milestone and team issues created.
- [x] Automated integration baseline: 14/14 tests passed.
- [ ] Confirm Naged's authentication improvements are integrated.
- [ ] Verify project board, task priorities, estimates and deadlines.
- [ ] Verify active branch protection settings.
- [ ] Complete final system verification and close the integration issue and milestone.

### Phase 2 — Planned enhancements

| Member | Planned feature ownership |
| --- | --- |
| Yasmen | F02 — Favorites & Reviews |
| Maryam | F04 — Admin Movie and Showtime Management |
| Hamad | F06 — VIP Pricing & Backend Seat Locking |
| Seif | F08 — Cancellation, Snacks & Promo Discounts |
| Naged | F10 — Admin Analytics, Advanced Testing & CI/CD |

Phase 2 includes meaningful improvements beyond the reference baseline, additional tests, updated SRS/UML documentation, and live deployment. Dates depend on the instructor's announced deadline.

## Documentation

- [Software Requirements Specification](docs/SRS.md)
- [Team Backlog and Feature Ownership](docs/TEAM_BACKLOG.md)
- [Test Plan](docs/TEST_PLAN.md)
- [Architecture and UML Diagrams](docs/diagrams/README.md)
- [GitHub Workflow Guide (Arabic)](docs/GITHUB_ZERO_TO_TWO_PHASES_AR.md)
- [Member-by-Member Commands (Arabic)](docs/MEMBER_BY_MEMBER_COMMANDS_AR.md)
- [Project Delivery Checklist](docs/PROJECT_DELIVERY_CHECKLIST.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Scrum Meeting Template](docs/scrum/MEETING_TEMPLATE.md)

## Limitations

CineVerse is an educational demonstration, not a production ticketing platform. Payments, refunds, email/SMS delivery and admission verification are simulated or not implemented. QR codes are demo references, not real admission credentials. Seat availability is refreshed from the server, not pushed live to every browser. Promo codes are demonstration discounts, not verified eligibility checks.

SQLite storage may be lost on hosting with an ephemeral filesystem. Use persistent storage or a managed database for reliable hosted reservations. No live deployment URL is claimed here.

---

**CineVerse | Software Engineering Team Project | 2026**
