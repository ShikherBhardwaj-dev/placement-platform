# API Contract

All paths are shown as called through the gateway. 🔒 = needs a token. Role in brackets if restricted.
Request/response bodies are JSON and use the standard `{ success, data | message }` format.
Protected endpoints return `401 { success: false, message: "Token has been revoked" }` when the supplied token has been logged out.

## auth-service (4001) ✅
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | /api/auth/register | name, email, password (6+) | data: { token, user } (role is always student) |
| POST | /api/auth/login | email, password | data: { token, user }; 429 after 5 failed attempts per IP and email in 15 minutes, with `Retry-After` and `{ success: false, message: "Too many login attempts. Try again in N minutes." }` |
| GET 🔒 | /api/auth/me | – | data: { id, name, email, role } |
| POST 🔒 | /api/auth/logout | – | `data: { message: "Logged out" }`; blacklists this token until it expires |

## user-service (4002)
Profile document: `{ userId, name, branch, cgpa, backlogs, skills[], graduationYear, phone, resumeUrl }`
The profile is created automatically on the first `GET /me` if it doesn't exist.

| Method | Path | Body / Notes | Returns |
|---|---|---|---|
| GET 🔒 | /api/users/me | – | own profile |
| PUT 🔒 | /api/users/me | any profile fields except userId; name is optional, string, trimmed, max 100 chars | updated profile |
| POST 🔒 | /api/users/me/resume | multipart file `resume` (PDF, max 2 MB) | resumeUrl |
| GET 🔒 [admin] | /api/users | query: branch, minCgpa, page, limit | paginated profiles |
| GET 🔒 [admin] | /api/users/:userId | – | one profile |
| GET | /api/users/internal/:userId | header x-internal-key; not exposed via gateway | profile |

## placement-service (4003)
Models:
- Company: `{ name, description, website, industry, logoUrl }`
- Drive: `{ companyId, title, description, package, location, eligibility: { minCgpa, branches[], maxBacklogs, requiredSkills[] }, applicationDeadline, status: open|closed }`
- Application: `{ userId, driveId, status: Applied|Shortlisted|Interview|Selected|Rejected, appliedAt }`. Unique index on (userId, driveId).

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | /api/companies | list, query: search, page, limit |
| GET 🔒 | /api/companies/:id | one company |
| POST 🔒 [admin] | /api/companies | create |
| PUT 🔒 [admin] | /api/companies/:id | update |
| DELETE 🔒 [admin] | /api/companies/:id | delete |
| GET 🔒 | /api/drives | query: status, companyId, search, page, limit; `X-Cache: HIT` when served from Redis, otherwise `MISS` (including Redis unavailable) |
| GET 🔒 | /api/drives/:id | one drive |
| POST 🔒 [admin] | /api/drives | create with eligibility |
| PUT 🔒 [admin] | /api/drives/:id | update |
| DELETE 🔒 [admin] | /api/drives/:id | delete |
| GET 🔒 [student] | /api/drives/:id/eligibility | returns { eligible, reasons[] } for the logged-in student |
| POST 🔒 [student] | /api/drives/:id/apply | checks deadline and open status, eligibility, duplicate; creates Application. 400 if ineligible, 409 if already applied |
| GET 🔒 [student] | /api/applications/me | own applications with drive info |
| GET 🔒 [admin] | /api/applications | query: driveId, status, page, limit |
| PUT 🔒 [admin] | /api/applications/:id/status | body: { status } |
| GET 🔒 [admin] | /api/applications/stats | counts by status, applications per drive |

## prep-service (4004)
Models:
- Question: `{ title, type: DSA|Aptitude|Interview, difficulty: easy|medium|hard, topic, options[], correctAnswer, explanation }`
- Test: `{ title, description, questions[] (question ids), duration (minutes), totalMarks, createdBy }`
- TestAttempt: `{ userId, testId, answers: [{ questionId, selected }], score, submittedAt }`

Students never receive `correctAnswer` or `explanation` until after submitting.

| Method | Path | Notes |
|---|---|---|
| GET 🔒 | /api/questions | query: type, topic, difficulty, page, limit; hides correctAnswer for students |
| POST 🔒 [admin] | /api/questions | create |
| PUT 🔒 [admin] | /api/questions/:id | update |
| DELETE 🔒 [admin] | /api/questions/:id | delete |
| GET 🔒 | /api/tests | list tests |
| GET 🔒 | /api/tests/:id | test with questions (answers hidden for students) |
| POST 🔒 [admin] | /api/tests | create |
| DELETE 🔒 [admin] | /api/tests/:id | delete |
| POST 🔒 [student] | /api/tests/:id/start | starts or resumes the server-side timer; returns data: { secondsLeft, resumed, enforced } |
| POST 🔒 [student] | /api/tests/:id/submit | body: { answers: [{ questionId, selected }] } → evaluates, saves attempt, returns { score, total, review[] }; 403 { success: false, message } for "Time limit exceeded" or "No active test session" |
| GET 🔒 [student] | /api/tests/:id/attempts | own attempts for this test |
| GET 🔒 [student] | /api/progress/me | topic-wise accuracy, tests taken, average score |
| GET 🔒 [admin] | /api/progress/stats | overall test statistics |

Test submissions allow a 10-second grace period after the duration expires,
configurable with `TEST_SUBMIT_GRACE_SECONDS`.

## Later additions (not yet in contract)
- notification-service: email on new drive, deadline reminder
- GET /api/admin/stats aggregated dashboard numbers