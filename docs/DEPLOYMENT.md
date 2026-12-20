# CineVerse — Deployment and CI/CD Documentation

**Version:** 2.0  
**Project:** Cinema Booking System  
**Phase:** Phase 2  
**Last Updated:** December 20, 2026

## 1. Introduction

This document describes the local installation, application configuration, continuous integration, continuous deployment, hosting requirements, and deployment verification procedures for CineVerse.

The Phase 2 project requires a live deployed application in addition to the GitHub repository and technical documentation.

## 2. Deployment Objectives

- Provide an accessible web-based cinema booking application.
- Automate software validation using GitHub Actions.
- Detect syntax errors and integration failures before deployment.
- Maintain consistent application configuration.
- Protect administrative credentials and deployment secrets.
- Support repeatable deployment procedures.
- Verify the integrated application before final assessment.

## 3. Technology and Deployment Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Interactive visualization | Three.js |
| Backend | Python HTTP Server |
| Database | SQLite |
| Source control | Git and GitHub |
| Automated testing | Python unittest |
| Continuous integration | GitHub Actions |
| Continuous deployment | Render Deploy Hook |
| Hosting platform | Render |
| JavaScript validation | Node.js 22 |

## 4. Deployment Architecture

The deployment process follows this architecture:

```mermaid
flowchart TD
    A[Developer] --> B[Feature Branch]
    B --> C[Pull Request]
    C --> D[GitHub Actions CI]
    D --> E{Validation successful?}
    E -->|No| F[Resolve failures]
    F --> B
    E -->|Yes| G[Peer Review]
    G --> H[Merge into Main]
    H --> I[Main Branch CI]
    I --> J{All checks passed?}
    J -->|No| F
    J -->|Yes| K[Render Deploy Hook]
    K --> L[Render Web Service]
    L --> M[(SQLite Database)]
    N[Customer or Administrator] -->|HTTPS| L
```

Deployment requires a configured Render service and a valid deployment hook.

A successful deployment request does not automatically prove that the application is running correctly.

## 5. Local Installation

### 5.1 Prerequisites

- Python 3.10 or newer.
- Git.
- Modern web browser.
- Visual Studio Code or another development environment.
- Node.js for optional JavaScript syntax validation.

The configured CI workflow tests Python versions 3.11, 3.12, and 3.13.

### 5.2 Clone the Repository

```bash
git clone https://github.com/hamad-fx/cinema-booking-system.git
cd cinema-booking-system
```

### 5.3 Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### 5.4 Start the Application

```bash
python server.py
```

Open the following address:

http://localhost:8000

The application initializes the database when the server starts.

No separate database server or frontend NPM installation is required.

Stop the local server using Ctrl+C.

### 5.5 Synchronize an Existing Repository

```bash
git switch main
git pull --ff-only origin main
```

Local changes should be reviewed before switching branches or synchronizing the repository.

## 6. Environment Variables

| Variable | Purpose | Configuration |
|---|---|---|
| PORT | HTTP server listening port | Defaults to 8000 locally; supplied by Render |
| COOKIE_SECURE | Enables secure authentication cookies | Set to 1 for HTTPS deployment |
| DEMO_ADMIN_EMAIL | Initial demonstration administrator email | Unique team-controlled email |
| DEMO_ADMIN_PASSWORD | Initial administrator password | Minimum 12 characters; strong unique password recommended |
| DATABASE_PATH | SQLite database location | Optional persistent storage path |
| RENDER_DEPLOY_HOOK_URL | Render deployment trigger | GitHub Actions repository secret |

Sensitive environment variables must not be committed to the repository.

## 7. Administrator Account Configuration

The backend supports administrator initialization through environment variables.

### Windows PowerShell

```powershell
$env:DEMO_ADMIN_EMAIL="admin@your-team.example"
$env:DEMO_ADMIN_PASSWORD="replace-with-a-unique-demo-password"
python server.py
```

### Linux or macOS

```bash
export DEMO_ADMIN_EMAIL="admin@your-team.example"
export DEMO_ADMIN_PASSWORD="replace-with-a-unique-demo-password"
python server.py
```

The example values must be replaced with private demonstration credentials.

After starting the application:

1. Open the application in a browser.
2. Select the login interface.
3. Enter the configured administrator credentials.
4. Open the administrative interface.

Public registration creates customer accounts rather than administrator accounts.

Administrator initialization does not overwrite an existing account with the same email address. An existing customer account is not automatically promoted to administrator, and an existing administrator password is not automatically reset.

## 8. Continuous Integration

### 8.1 Workflow Configuration

The CI/CD workflow is maintained in:

`.github/workflows/ci-cd.yml`

Workflow name:

**CineVerse CI and CD**

### 8.2 Workflow Triggers

The workflow runs on:

- Pushes to main.
- Pushes to the configured individual team branches.
- Pushes to branches matching feature/**.
- Pull Requests targeting main.
- Manual workflow dispatch.

Configured individual branches include hamad, yasmen, maryam, seif, and naged.

### 8.3 CI Environment

| Configuration | Value |
|---|---|
| Runner | ubuntu-latest |
| Python matrix | 3.11, 3.12, 3.13 |
| Node.js version | 22 |
| CI job timeout | 10 minutes |
| Repository permissions | Read-only contents access |
| Test report retention | 14 days |
| Matrix fail-fast | Disabled |
| Concurrency control | Cancels superseded runs within the same event and reference |

### 8.4 CI Validation Stages

| Stage | Purpose |
|---|---|
| Repository checkout | Retrieve the relevant source code |
| Python setup | Configure the selected Python version |
| Node.js setup | Enable JavaScript syntax validation |
| Dependency installation | Install required Python packages |
| Python compilation | Detect Python syntax errors |
| JavaScript syntax validation | Detect JavaScript syntax errors |
| Integration testing | Verify backend and database behavior |
| Artifact upload | Preserve test execution reports |

### 8.5 Python Syntax Validation

```bash
python -m compileall -q cinema server.py tests
```

### 8.6 JavaScript Syntax Validation

The CI workflow uses Node.js to validate JavaScript files under public/js.

For local PowerShell validation:

```powershell
Get-ChildItem public/js -Filter *.js -Recurse | ForEach-Object {
    node --check $_.FullName
    if ($LASTEXITCODE -ne 0) {
        throw "JavaScript syntax check failed"
    }
}
```

### 8.7 Automated Integration Testing

```bash
python -m unittest discover -s tests -v
```

The integration tests verify application behavior, including authentication, authorization, booking consistency, customer profile operations, and administrative analytics.

### 8.8 Test Reports

The workflow stores integration test output in:

`reports/test-results.txt`

Separate artifacts are uploaded for each configured Python version:

- test-results-python-3.11
- test-results-python-3.12
- test-results-python-3.13

Artifacts are configured to be uploaded even when earlier validation or testing fails, provided the relevant report files exist.

The configured retention period is 14 days.

### 8.9 CI Failure Handling

If validation fails:

1. Open the failed GitHub Actions run.
2. Identify the failing job and step.
3. Review the error messages and available test reports.
4. Correct the relevant source code.
5. Execute the affected tests locally.
6. Commit and push the correction.
7. Verify the subsequent CI run.

Failed checks should be resolved before feature integration.

## 9. Continuous Deployment

The deployment job is named:

**Trigger Render deployment**

It depends on the successful completion of the validate-and-test job.

Deployment is requested only when:

- The triggering event is a push.
- The target branch is main.
- The required CI jobs have completed successfully.
- A valid Render deployment hook is configured.

Feature branch pushes and Pull Requests do not directly trigger production deployment.

If the deployment hook is missing, the workflow skips the deployment request without failing the deployment step.

Therefore, a successful GitHub Actions run alone does not establish that a live deployment exists.

## 10. Render Hosting Configuration

### 10.1 Create a Web Service

1. Open https://render.com.
2. Sign in using an authorized team account.
3. Select New Web Service.
4. Connect the CineVerse GitHub repository.
5. Select the main branch.
6. Configure the Python runtime.
7. Select a suitable hosting plan.

### 10.2 Service Settings

| Setting | Value |
|---|---|
| Service name | CineVerse or another available name |
| Repository | hamad-fx/cinema-booking-system |
| Branch | main |
| Runtime | Python |
| Build command | pip install -r requirements.txt |
| Start command | python server.py |
| Health check path | /api/health |
| Network binding | 0.0.0.0 |
| Port | Render-provided PORT variable |

### 10.3 Hosting Environment Variables

Configure the following values in the Render dashboard:

- COOKIE_SECURE=1
- DEMO_ADMIN_EMAIL
- DEMO_ADMIN_PASSWORD

Use a unique administrator email and a strong password.

Configure DATABASE_PATH only when the selected database storage location is available and writable.

### 10.4 Configure the Deploy Hook

1. Open the Render service settings.
2. Locate the Deploy Hook URL.
3. Copy the confidential URL.
4. Open the GitHub repository settings.
5. Select Secrets and variables, then Actions.
6. Create a new repository secret.
7. Name the secret RENDER_DEPLOY_HOOK_URL.
8. Save the Render Deploy Hook URL as its value.

Disable automatic code-triggered deployment in Render if GitHub Actions is intended to control deployment after successful CI validation.

This avoids duplicate or premature deployment requests.

## 11. Database Persistence

CineVerse uses SQLite for application data storage.

The default database file is:

`cinema.sqlite3`

The database stores information including:

- User accounts.
- Authentication sessions.
- Movies and showtimes.
- Bookings and allocated seats.
- Favorites and watchlist records.
- Reviews.
- Refreshments.

### 11.1 Temporary Storage

Hosting services with ephemeral filesystems may lose local SQLite data during restarts or redeployments.

A temporary demonstration database must not be described as permanent production storage.

### 11.2 Persistent Storage

If a persistent disk is attached at /var/data, configure:

```text
DATABASE_PATH=/var/data/cinema.sqlite3
```

The configured directory must exist and be writable by the application.

Persistent storage availability depends on the selected hosting plan.

### 11.3 Future Database Improvements

A production deployment could migrate to a managed relational database such as PostgreSQL.

Such migration would require implementation changes, schema migration, and additional testing.

## 12. Deployment Verification

After requesting deployment:

1. Open the Render service dashboard.
2. Review build logs.
3. Review application startup logs.
4. Verify that the service is running.
5. Open the assigned public application URL.
6. Request the /api/health endpoint.
7. Perform browser-based smoke testing.
8. Record the deployed commit and verification results.

## 13. Deployment Smoke Test Checklist

| ID | Verification Scenario | Expected Result |
|---|---|---|
| DEP-01 | Open the public application URL | Application loads |
| DEP-02 | Request /api/health | Successful health response |
| DEP-03 | Browse movie catalog | Movies are displayed |
| DEP-04 | Register and authenticate | Customer authentication succeeds |
| DEP-05 | Update customer profile | Valid changes are saved |
| DEP-06 | Select movie and showtime | Screening information is displayed |
| DEP-07 | Open 3D seat selection | Interactive cinema view operates |
| DEP-08 | Complete a simulated booking | Booking confirmation appears |
| DEP-09 | View favorites and watchlist | Personal collections are accessible |
| DEP-10 | Authenticate as administrator | Administrative access succeeds |
| DEP-11 | Open administrative analytics | Analytics data is displayed |
| DEP-12 | Access protected admin operations as customer | Unauthorized access is rejected |
| DEP-13 | Open application from another device | Public application is accessible |
| DEP-14 | Verify storage behavior | Database behavior matches hosting configuration |

These scenarios must be executed against the actual hosted application before being marked as passed.

## 14. Deployment Security

The deployment configuration should maintain the following security practices:

- Use HTTPS for the hosted application.
- Enable secure authentication cookies.
- Store passwords as hashes.
- Enforce server-side authorization.
- Protect administrator credentials.
- Store deployment hooks in GitHub Actions secrets.
- Avoid committing confidential configuration files.
- Validate application inputs.
- Restrict access to administrative operations.
- Use parameterized database queries.
- Avoid storing real payment card information.

CineVerse is an educational demonstration system and has not undergone an independent production security audit.

## 15. Troubleshooting

| Problem | Possible Cause | Recommended Action |
|---|---|---|
| Local application does not start | Missing dependencies | Install requirements.txt |
| Port already in use | Another server process is running | Stop the conflicting process or configure another port |
| Administrator login fails | Incorrect credentials or existing account | Verify environment variables and existing account configuration |
| Administrator interface is unavailable | Account does not have administrator privileges | Verify the authenticated account role |
| CI syntax check fails | Invalid Python or JavaScript code | Review the failing validation step |
| Integration tests fail | Regression or application logic error | Review test output and correct the affected functionality |
| Deployment request is skipped | Missing deployment hook | Configure the GitHub Actions secret |
| Hosted application fails to start | Incorrect startup configuration | Review Render logs |
| Hosted database data disappears | Ephemeral filesystem | Configure supported persistent storage |
| Hosted application is slow to respond | Hosting resource or cold-start limitations | Review service status and hosting plan |

## 16. Rollback and Recovery

If a deployed version introduces a critical defect:

1. Identify the affected commit and feature.
2. Record the defect in GitHub Issues.
3. Review the previous stable application version.
4. Prepare a corrective change or revert through a reviewed Pull Request.
5. Execute the required automated checks.
6. Integrate the approved correction.
7. Redeploy the corrected version.
8. Repeat deployment smoke testing.

Database compatibility and data preservation must be considered before rolling back application changes.

## 17. Deployment Responsibilities

| Team Member | Responsibility |
|---|---|
| Hamad | CI/CD configuration, integration, and deployment coordination |
| Yasmen | Authentication security and customer profile verification |
| Maryam | Movie discovery, favorites, and watchlist verification |
| Omar | Authentication, administrative dashboard, and analytics verification |
| Seif | Booking, movie management, and showtime management verification |

All team members contribute to final application verification.

## 18. Deployment Evidence

The final deployment record should include:

| Evidence | Current Documentation Status |
|---|---|
| GitHub repository | https://github.com/hamad-fx/cinema-booking-system |
| CI/CD workflow | .github/workflows/ci-cd.yml |
| Hosting platform | Render |
| Public application URL | Pending confirmation |
| Deployed commit SHA | Pending confirmation |
| Latest successful CI run | Pending final verification |
| Deployment logs | Pending verification |
| Health endpoint result | Pending verification |
| Manual smoke test results | Pending verification |
| Database persistence configuration | Pending confirmation |

Actual deployment evidence must be recorded before the project discussion.

## 19. Deployment Limitations

- CineVerse uses simulated payments.
- The Python HTTP server is intended for educational demonstration.
- SQLite has scalability and hosting persistence limitations.
- Hosting availability depends on the selected service plan.
- Free hosting may introduce cold-start delays.
- Production monitoring and backup infrastructure require additional configuration.
- Automated CI checks do not replace manual browser testing.
- A deployment hook request does not guarantee successful application startup.

## 20. References

- GitHub Repository: https://github.com/hamad-fx/cinema-booking-system
- GitHub Actions: https://github.com/hamad-fx/cinema-booking-system/actions
- Render Deployment: https://render.com/docs/deploys
- Render Deploy Hooks: https://render.com/docs/deploy-hooks
- Render Free Hosting Limitations: https://render.com/docs/free
- GitHub Actions Secrets: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets
- Software Requirements Specification: docs/SRS.md
- Software Design Document: docs/SDD.md
- Test Plan: docs/TEST_PLAN.md

## 21. Conclusion

CineVerse supports repeatable local installation, automated software validation, and conditional deployment through GitHub Actions and Render.

The Phase 2 deployment architecture incorporates multi-version Python testing, JavaScript syntax validation, integration test reports, protected environment variables, and automated deployment requests.

Final deployment readiness must be established through successful CI execution, verified hosting configuration, live application availability, and documented smoke test results.
