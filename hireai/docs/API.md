# HireAI API Reference

Base URL: `http://localhost:3001/api`

All protected routes require: `Authorization: Bearer <JWT>`

---

## Auth

### POST /auth/register
```json
{ "name": "Alex Johnson", "email": "alex@example.com", "password": "demo123", "role": "candidate" }
```
**Response:** `{ token, user }`

### POST /auth/login
```json
{ "email": "alex@example.com", "password": "demo123" }
```
**Response:** `{ token, user }`

### PATCH /auth/me  🔒
```json
{ "name": "New Name", "email": "new@email.com", "password": "newpass" }
```

---

## Interviews

### POST /interviews/generate  🔒
```json
{ "role": "Full Stack Developer", "count": 5, "difficulty": "Medium", "skills": "React, Node.js" }
```
**Response:** `{ interviewId, questions: [{ q, topic, diff }] }`

### GET /interviews/mine  🔒
Returns all interviews for the authenticated candidate.

### POST /interviews/:id/submit  🔒
```json
{
  "answers": { "0": "My answer...", "1": "Another answer..." },
  "scores": { "technical": 82, "communication": 75, "confidence": 70, "overall": 76, "codingScore": 80, "resumeScore": 74, "jobRole": "Full Stack Developer" }
}
```

---

## Resume

### POST /resume/upload  🔒
`Content-Type: multipart/form-data`  
Field: `resume` (PDF or DOCX, max 5 MB)

**Response:** `{ score, confidence, skills: [{ name, level }] }`

---

## Candidates (Recruiter only)

### GET /candidates  🔒
Returns all candidates (role=recruiter required).

### PATCH /candidates/:id/status  🔒
```json
{ "status": "shortlisted" }
```
Valid values: `pending | shortlisted | rejected`
