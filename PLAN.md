# PLAN.md

# Eureka! Pitching — Event Portal Implementation Specification

## 1. Project Objective

Build a lightweight web portal for the **Eureka! Pitching** event.

The portal is an additional layer over the existing event workflow, which currently relies on WhatsApp and Google Forms/Sheets. It should centralise participant information, check-in, results, and certificates without introducing unnecessary complexity.

The application will be hosted on **Vercel**.

## 2. Event Information

- Event: Eureka! Pitching
- Date: 24 August 2026
- Venue: RVCE, CS CRB 303
- Expected teams: 9
- Maximum team size: 7
- Participant account: team leader only
- Pitch duration: 3 minutes
- Jury Q&A: 5 minutes
- Winners: 3 teams

## 3. Users

There are two roles.

### Participant

A participant is the leader of one registered team.

A participant can:

- authenticate with email OTP/magic link
- view their team's information
- view event information
- view check-in status
- view assigned pitch order after it is entered
- view published results
- download published certificates belonging to their team

A participant cannot:

- edit team information
- edit team members
- edit check-in status
- assign pitch order
- enter results
- publish results
- upload certificates
- access another team's data
- access organiser functionality

### Organiser

There are four organiser accounts.

Organisers can:

- view all teams
- search teams
- edit team information
- check teams in
- enter pitch order
- manage results
- publish/unpublish results
- upload certificates
- publish/unpublish certificates

Organiser accounts are manually provisioned. There is no public organiser registration.

## 4. Authentication

### Participant authentication

Use Supabase Auth with email OTP/magic-link authentication.

No passwords.

The participant's authenticated email must map to the registered leader email of exactly one team.

The application must resolve:

`authenticated user -> participant profile -> team`

Participants must never be able to select an arbitrary team ID to access another team's dashboard.

### Organiser authentication

Use the same Supabase Auth system.

The four organiser accounts are manually created/provisioned.

Their role is stored in the application profile/role system.

Organiser operations require organiser authorisation.

## 5. Registration Data Source

Registration has already been collected using Google Forms.

Responses are available in the supplied Google Sheets export.

The MVP does not require Google Sheets API integration.

The intended workflow is:

```text
Google Form
    ↓
Google Sheets
    ↓
Export CSV
    ↓
Admin CSV Import
    ↓
Supabase PostgreSQL
```

The application should provide an organiser/admin CSV import workflow.

## 6. Registration Fields

The supplied response spreadsheet contains the following registration information:

- Team/startup name
- Team leader
- Email
- Phone number
- College/year
- Number of team members
- Track
- Startup description
- Problem
- Solution
- Target customers
- Current startup stage
- Funding stage
- Achievements
- Website
- Why the team is suitable
- Additional information

The application should preserve these fields where useful to the organiser.

The current form provides a **team member count**, not individual member names. Do not fabricate member-name records from this field.

The organiser may later add/correct team information through the admin dashboard.

## 7. Team ID

Every team must receive a unique application-generated Team ID.

Recommended format:

```text
EUREKA26-T001
EUREKA26-T002
EUREKA26-T003
...
```

The Team ID is the central identifier for:

- team records
- participant mapping
- QR codes
- check-in
- pitch order
- results
- certificates

Team names must not be used as primary identifiers.

## 8. Database Model

The exact implementation may vary, but the logical model must support the following.

### Teams

Core fields:

```text
id
team_id
team_name
leader_name
leader_email
leader_phone
college_year
team_size
track
startup_description
problem
solution
target_customers
startup_stage
funding_stage
achievements
website
team_fit
additional_information
checked_in
checked_in_at
checked_in_by
pitch_order
created_at
updated_at
```

The implementation may use separate tables for authentication profiles and certificates/results.

### Profiles

```text
id
email
role
team_id
created_at
```

Roles:

```text
participant
organiser
```

For participants, `team_id` identifies their team.

For organisers, `team_id` is null.

### Results

The result model must support:

- first place
- second place
- third place
- draft/published state
- editing
- unpublishing

A simple implementation may use:

```text
team_id
position
published
updated_at
```

### Certificates

The certificate model must support:

```text
id
team_id
certificate_type
storage_path
published
uploaded_at
updated_at
```

Certificate types:

```text
participation
winner
```

## 9. Participant Dashboard

Route concept:

```text
/dashboard
```

The dashboard should be intentionally minimal.

### Team section

Display:

- Team name
- Team ID
- Team leader
- Team size
- Relevant team information

Do not expose unnecessary registration information to participants unless explicitly required.

### Event section

Display:

- Eureka! Pitching
- 24 August 2026
- RVCE, CS CRB 303
- 3-minute pitch
- 5-minute Q&A

### Status

Display:

- Registration status
- Check-in status
- Pitch order, once assigned
- Result, once published

### Certificates

Before publication:

> Certificates are not yet available.

After publication:

- Participation Certificate — Download
- Winner Certificate — Download, if applicable

## 10. Organiser Dashboard

Conceptual route:

```text
/admin
```

### Overview

Display:

- Total teams
- Checked-in teams
- Teams pending check-in
- Results publication status
- Certificate publication status

### Teams

Provide:

- searchable team list
- team details
- leader details
- registration information
- check-in status
- pitch order
- result
- certificate status

### Team detail

Organiser should be able to:

- edit team information
- assign/change pitch order
- check in team
- view certificate status

Participant data remains read-only to participants but editable by organisers.

## 11. QR Check-In

The website generates a QR code for each team.

The QR contains only the Team ID.

Example:

```text
EUREKA26-T004
```

Do not encode:

- leader email
- phone number
- team member data
- startup information

### Check-in workflow

```text
Team leader arrives
        ↓
Shows team QR
        ↓
Organiser scans QR
        ↓
Website identifies team
        ↓
Organiser sees team/leader information
        ↓
Organiser confirms
        ↓
Team marked checked in
```

Scanning alone must not mark the team checked in.

### Fallback

The organiser must also be able to search by:

- Team ID
- Team name
- Leader name

and manually check in the team.

### Check-in audit

Store:

- checked-in boolean
- checked-in timestamp
- organiser who performed the check-in

## 12. Pitch Order

There is no predefined online schedule.

At the event, each team leader picks a physical chit containing a serial number.

The organiser enters that serial number for the team.

Example:

```text
Team Alpha → Pitch Order 4
```

The participant dashboard then displays:

> Pitch Order: 4

Do not implement random selection or scheduling logic.

## 13. Results

There are exactly three winning positions.

### Draft workflow

Organiser opens Results:

```text
1st Place → [Select Team]
2nd Place → [Select Team]
3rd Place → [Select Team]
```

Organiser can save the selection as a draft.

Draft results must not be visible publicly.

### Publish

Organiser explicitly selects:

> Publish Results

Only then do results become visible.

### Public results

Provide a public page conceptually at:

```text
/results
```

Display:

```text
Eureka! Pitching 2026

1st Place — Team X
2nd Place — Team Y
3rd Place — Team Z
```

Do not display private leader/member contact information.

### Editing

Organisers must be able to:

- edit published results
- unpublish results
- save corrected results
- republish

The system must not make results permanently immutable.

## 14. Certificates

Certificates are prepared externally.

The website does not generate certificate PDFs in the MVP.

### Upload

Organiser selects one team and uploads:

- participation certificate
- winner certificate, if applicable

Only one team is processed at a time.

This is intentional because there are only 9 teams.

### Winner certificates

The three winning teams receive:

- participation certificate
- winner certificate

Non-winning teams receive only:

- participation certificate

### Publication

Uploading a certificate does not make it visible.

The organiser must explicitly publish it.

Before publication:

```text
Certificate uploaded
Certificate not visible to participant
```

After publication:

```text
Certificate uploaded
Certificate published
Participant can download
```

### Access control

Certificate files must be stored privately.

A participant can access only certificates associated with their own team.

The application should use authorised access/signed access rather than permanently public certificate URLs.

## 15. Public Pages

Minimum public pages:

```text
/
 /results
```

The homepage should provide:

- Event identity
- Event date
- Venue
- Participant login
- Google Form link if still useful
- Results link

Public pages must not expose private registration information.

## 16. QR Presentation

The participant dashboard should display the team's generated QR code.

The organiser may also have an option to view/download a team's QR.

The QR must resolve to team identification only.

Do not require the participant to log in for the organiser's scanner to identify the Team ID.

The exact scanning mechanism can use a normal QR-capable browser/device workflow, provided the final system remains simple and mobile-friendly.

## 17. CSV Import

The admin import workflow should support the supplied Google Sheets CSV structure.

Recommended workflow:

```text
Admin
 ↓
Import CSV
 ↓
Validate columns
 ↓
Show preview
 ↓
Validate required fields
 ↓
Generate Team IDs
 ↓
Create/update teams
 ↓
Show import summary
```

The system should not silently create duplicate teams.

The import should surface validation errors clearly.

The exact CSV parser/library is an implementation detail.

## 18. Required Participant/Team Constraints

- 9 teams currently expected
- Maximum 7 members per team
- One leader account per team
- One unique Team ID per team
- One participant profile maps to one team
- Participants cannot edit imported data
- Organisers can edit data

## 19. Suggested Routes

The exact route structure may vary, but the application should provide equivalent functionality.

```text
/
 /login
 /dashboard
 /results
 /admin
 /admin/teams
 /admin/teams/[teamId]
 /admin/import
 /admin/results
 /admin/certificates
```

Avoid creating routes that do not correspond to a required feature.

## 20. Storage

Use Supabase Storage for certificate PDFs.

Certificates should be stored in a private bucket.

The database stores the relationship:

```text
certificate → team_id
```

Do not store certificate files in the Git repository.

## 21. Mobile Requirements

The application will primarily be used on phones during the event.

Therefore:

- Participant dashboard must be mobile-friendly.
- Organiser dashboard must be usable on a phone.
- QR scanning/check-in must work comfortably on a mobile browser.
- Buttons for check-in/publish/upload must be easy to tap.
- Tables should remain usable on narrow screens.

Desktop support is still required but mobile usability has higher priority during the event.

## 22. Error Handling

The application should handle:

- invalid login
- unknown Team ID
- duplicate Team ID
- malformed CSV
- missing required CSV fields
- duplicate participant email
- unauthorised dashboard access
- unauthorised certificate access
- failed certificate upload
- failed result publication
- invalid result selection
- already checked-in team

Errors should be presented clearly to the organiser without exposing implementation details.

## 23. Acceptance Criteria

### Authentication

- [ ] Team leader can authenticate using email OTP/magic link.
- [ ] No password is required.
- [ ] Registered leader is mapped to the correct team.
- [ ] Participant cannot access another team's dashboard.
- [ ] Organiser can authenticate.
- [ ] Only organiser-role users can access organiser functionality.
- [ ] No public organiser registration exists.

### CSV

- [ ] Supplied Google Sheets response CSV can be imported.
- [ ] Required fields are validated.
- [ ] Team IDs are generated uniquely.
- [ ] Duplicate imports do not silently create duplicate teams.
- [ ] Registration information is preserved appropriately.

### Participant Dashboard

- [ ] Correct team information is displayed.
- [ ] Participant cannot edit it.
- [ ] Check-in status is displayed.
- [ ] Pitch order is displayed after organiser assignment.
- [ ] Results remain hidden until published.
- [ ] Certificates remain hidden until published.
- [ ] Participant can download only their team's published certificates.

### QR / Check-In

- [ ] Each team has a unique QR.
- [ ] QR contains only Team ID.
- [ ] Organiser can scan/identify a team.
- [ ] Scanning does not automatically check in.
- [ ] Organiser confirms check-in.
- [ ] Check-in timestamp is recorded.
- [ ] Organiser identity is recorded.
- [ ] Manual team-search fallback works.

### Pitch Order

- [ ] Organiser can enter a pitch serial number.
- [ ] Organiser can change it if necessary.
- [ ] Participant sees the assigned order.
- [ ] No automatic scheduling/randomisation is implemented.

### Results

- [ ] Organiser can select 1st, 2nd, and 3rd.
- [ ] Draft results can be saved.
- [ ] Draft results are private.
- [ ] Results can be explicitly published.
- [ ] Published results appear on public results page.
- [ ] Participants see published results.
- [ ] Organiser can edit/unpublish and republish.

### Certificates

- [ ] Organiser can upload participation certificate for a team.
- [ ] Organiser can upload winner certificate for a team.
- [ ] Winner teams can have both certificates.
- [ ] Uploaded but unpublished certificates remain inaccessible to participants.
- [ ] Published certificates are downloadable.
- [ ] Participant cannot access another team's certificate.
- [ ] Certificates are stored privately.

### Production

- [ ] Application deploys successfully to Vercel.
- [ ] Production authentication works.
- [ ] Supabase connection works.
- [ ] Mobile layout works.
- [ ] Production build succeeds.
- [ ] Type checking succeeds.
- [ ] Linting succeeds.
- [ ] Available tests pass.
- [ ] No secrets are committed.

## 24. Explicit Non-Goals

Do not implement:

- Password authentication
- Public organiser signup
- Individual accounts for all team members
- Custom registration replacing Google Forms
- Google Sheets API integration
- Automated certificate generation
- Automated certificate email delivery
- Bulk certificate upload
- Complex jury scoring
- Online jury dashboard
- Chat
- Messaging
- Payment
- Advanced analytics
- QR-based automatic check-in
- Online pitch-order randomisation
- Multi-event management
- CMS
- Notification system
- Complex scheduling

## 25. Definition of Done

The project is complete when:

1. The application can be deployed to Vercel.
2. The supplied registration CSV can populate the database.
3. Team leaders can authenticate using email OTP/magic link.
4. Organisers can authenticate using their provisioned accounts.
5. Participant and organiser permissions are enforced.
6. Team QR codes work.
7. Organisers can check teams in.
8. Organisers can enter pitch order.
9. Organisers can publish and edit results.
10. Participants can view published results.
11. Organisers can upload and publish certificates.
12. Participants can securely download their published certificates.
13. The application is usable from mobile devices.
14. Typecheck, lint, tests, and production build pass.
15. No functionality outside the defined scope has been added unnecessarily.
