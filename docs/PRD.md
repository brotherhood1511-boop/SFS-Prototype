# Persona PRD

## 1. Vision

Persona is a squadron readiness and personnel management platform designed to replace scattered spreadsheets, recall rosters, email chains, and manual tracking systems with one centralized command dashboard.

The core idea is simple:

Every member has one living profile, and every readiness item connects back to that profile.

Persona allows commanders, chiefs, first sergeants, CSS, flight chiefs, supervisors, and members to see the information appropriate to their role and scope.

## 2. Prototype Goal

The prototype will focus on one squadron.

The goal is:

> A squadron leader can log in and instantly understand the readiness status of the entire squadron, then drill down by flight, supervisor, and individual member.

## 3. Core Principles

1. Every member has one central profile.
2. Permissions come from positions, not people.
3. Rank and position are separate.
4. Every user sees their own dashboard.
5. Leaders see everyone within their scope.
6. Commander and Chief always have full control while assigned to those positions.
7. Critical changes require approval by either the Commander or Chief.
8. Every significant change creates an audit log.
9. Members have one home flight at a time.
10. Members may have temporary mission assignments.
11. Temporary assignments do not erase home assignments.
12. The system should track readiness, not just store data.

## 4. Prototype Modules

The prototype includes:

* Authentication
* Squadron hierarchy
* Position-based permissions
* Flight dropdowns
* Supervisor/member structure
* Member dashboards
* PT tracking
* Age-based PT logic
* Profile status
* 30-day PT grace period after profile expiration
* Training requirements
* Orders tracking
* Recall roster
* Mission assignments
* Approval workflow
* Audit logging

## 5. Primary Roles

Squadron-wide visibility:

* Commander
* Deputy Commander
* Chief
* First Sergeant
* CSS

Flight-level visibility:

* Flight Chief

Team-level visibility:

* Supervisor

Self-only visibility:

* Member

## 6. Dashboard Visibility

Commander, Deputy Commander, Chief, First Sergeant, and CSS can see the entire squadron.

Flight Chiefs can see their assigned flight.

Supervisors can see their assigned members.

Members can see only their own dashboard.

Every user sees their own readiness status.

# Chapter 2: Hierarchy & Permissions

## 1. Hierarchy Model

Persona uses a military-style command structure.

For the prototype, the app starts at the squadron level.

```text
Squadron
├── Commander
├── Deputy Commander
├── First Sergeant
├── CSS
└── Chief
    ├── Flight A
    │   ├── Flight Chief
    │   ├── Supervisor
    │   │   └── Members
    │   └── Supervisor
    │       └── Members
    ├── Flight B
    └── Flight C
```

## 2. Position-Based Permissions

Permissions belong to positions, not people.

```text
Person + Assigned Position = Permissions
```

If a member changes positions, their permissions change automatically.

Example:

```text
Capt Smith
Old Position: Security Forces Commander
Old Scope: Security Forces Squadron

New Position: FSS Commander
New Scope: FSS Squadron
```

Capt Smith loses Security Forces visibility and gains FSS visibility.

## 3. Rank vs Position

Rank and position are separate.

Example:

```text
Rank: MSgt
Position: Flight Chief
```

A member may change rank without changing position.

A member may change position without changing rank.

## 4. Multiple Positions

A member can hold multiple active positions.

Types:

* Primary Position
* Additional Duty
* Temporary Acting Position

Example:

```text
Primary Position: Supervisor, Alpha Flight
Additional Duty: Unit Training Monitor
Temporary Position: Acting Flight Chief
```

Permissions stack from all active positions.

## 5. Temporary Positions

Temporary or acting positions must have:

* Start date
* End date
* Assigned scope
* Approver
* Status

When the end date passes, temporary permissions are automatically removed.

The assignment remains in history.

## 6. Permission Scopes

Persona uses scope to determine visibility.

```text
Self
Team
Flight
Squadron
Mission
System
```

Role examples:

```text
Member → Self
Supervisor → Team
Flight Chief → Flight
Chief → Squadron
Commander → Squadron
CSS → Squadron
```

## 7. Squadron-Level Roles

These positions can see the full squadron:

* Commander
* Deputy Commander
* Chief
* First Sergeant
* CSS

However, they do not all have the same authority.

```text
Commander = command authority
Chief = operational authority
First Sergeant = personnel/accountability authority
CSS = administrative data authority
Deputy Commander = command support authority
```

## 8. Commander and Chief Control

Commander and Chief always have permission-control authority while assigned to those positions.

This authority is not manually granted to the person.

It comes from holding the position.

If they leave the position, the permission is removed.

## 9. Flight Chief Visibility

Flight Chiefs can see:

* Their own dashboard
* Their assigned flight
* Supervisors in their flight
* Members in their flight
* Flight readiness percentage
* Member dashboards within their flight

## 10. Supervisor Visibility

Supervisors can see:

* Their own dashboard
* Assigned members
* Team readiness percentage
* Individual member dashboards for assigned members

## 11. Member Visibility

Members can see:

* Their own dashboard
* Their own readiness status
* Their own PT
* Their own training
* Their own orders
* Their own profile status
* Their own recall roster information

Members cannot see other members unless assigned a position that grants that visibility.

## 12. Approval Authority

Critical changes require approval from either:

* Commander
* Chief

Only one approval is required.

The first valid approval applies the change.

## 13. Audit Requirement

Every permission change, position change, assignment change, readiness update, and approval action must create an audit log.

Audit logs include:

* User who made the request
* User who approved it
* Timestamp
* Old value
* New value
* Reason, if provided
* Affected member
* Affected module

# Chapter 3 - Member Profile

## 3.1 Overview

Every member within Persona has one permanent profile.

This profile serves as the single source of truth for all personnel information.

No module owns member data.

Instead, every module connects back to the member profile.

Examples include:

* PT
* Training
* Orders
* Missions
* Recall Roster
* Medical Readiness
* Documents
* Awards
* Equipment
* Timeline
* Audit History

If a member transfers positions, flights, or squadrons, their profile remains intact.

Only assignments and permissions change.

---

# 3.2 Member Information

Each profile contains:

## Personal Information

* First Name
* Middle Name
* Last Name
* Preferred Name
* Rank
* Date of Birth
* Age (Automatically Calculated)
* Gender
* Email
* Phone Number
* Address
* Emergency Contact

---

## Military Information

* Squadron
* Flight
* Supervisor
* Duty Position
* Additional Duties
* AFSC / Career Field
* Duty Status
* Security Clearance
* Date Entered Service
* Years of Service (Automatically Calculated)

---

## Assignment Information

### Home Assignment

Every member has one permanent assignment.

This includes:

* Squadron
* Flight
* Supervisor
* Duty Position

---

### Temporary Assignment

Members may receive temporary assignments.

Examples:

* Deployment
* DOMOPS
* Exercise
* Annual Training
* TDY
* School

Temporary assignments never overwrite home assignments.

When the assignment ends, the member automatically returns to their permanent reporting structure.

---

# 3.3 Dashboard Summary

Every member dashboard begins with a summary card.

Example:

Name

Rank

Duty Position

Flight

Supervisor

Overall Readiness %

Current Assignment

Duty Status

Profile Status

PT Status

Training Status

Orders Status

Mission Status

---

# 3.4 Readiness Score

Each member has one overall readiness score.

This score is calculated automatically.

The score is determined by modules including:

* PT
* Training
* Medical
* Orders
* Documents
* Equipment
* Additional future modules

The readiness calculation can be customized by the Commander.

---

# 3.5 Timeline

Every significant event creates a timeline entry.

Examples:

Promotion

Rank Change

Position Assignment

Flight Transfer

Mission Assignment

Orders Uploaded

Training Completed

PT Completed

Profile Started

Profile Ended

Award Received

Document Uploaded

Supervisor Changed

Timeline entries cannot be deleted.

---

# 3.6 Audit History

Every significant change creates an audit record.

Audit entries include:

Who

When

Old Value

New Value

Reason

Approval Status

Approving Official

Timestamp

Audit history is permanent.

---

# 3.7 Profile Status

Members may have a duty profile.

Persona tracks:

Profile Active

Profile Type

Start Date

End Date

Restrictions

Required PT Components

Grace Period

PT Due Date

When a profile expires, Persona automatically begins the 30-day PT grace period.

---

# 3.8 Permissions

Every member always has access to:

Their own profile

Their own readiness

Their own documents

Their own timeline

Their own training

Their own PT

Their own orders

Their own mission assignments

Leadership visibility is determined by the hierarchy defined in Chapter 2.

---

# 3.9 Member Philosophy

A member profile is never deleted.

Members may become:

Active

Inactive

Transferred

Separated

Retired

Deceased

Historical information is always preserved.

Nothing is permanently removed from the system.

# Chapter 4 - Dashboards

## 4.1 Dashboard Philosophy

Every dashboard in Persona follows the same principles.

1. Every user sees their own readiness.
2. Every leader sees the readiness of the personnel within their assigned scope.
3. Information should drill downward, never overwhelm the user.
4. Every member should be reachable within three clicks.

---

# 4.2 Dashboard Hierarchy

```text
Commander
│
├── Deputy Commander
├── First Sergeant
├── CSS
└── Chief
    │
    ├── Flight Chief
    │
    ├── Supervisor
    │
    └── Member
```

Every level gains additional visibility while retaining access to their own dashboard.

---

# 4.3 Commander Dashboard

The Commander Dashboard is the highest level view of the squadron.

The Commander can view:

* Overall Squadron Readiness
* Flight Readiness
* Personnel Statistics
* PT Statistics
* Training Statistics
* Orders
* Mission Status
* Recall Status
* Pending Approvals
* Notifications

The Commander can drill into:

Squadron

↓

Flight

↓

Supervisor

↓

Member

---

# 4.4 Chief Dashboard

The Chief dashboard mirrors the Commander dashboard.

The Chief has:

* Full squadron visibility
* Approval authority
* Operational control
* Flight management
* Personnel management

The Chief may approve changes in place of the Commander.

---

# 4.5 First Sergeant Dashboard

The First Sergeant focuses on personnel readiness.

Primary widgets include:

Personnel Accountability

PT Status

Medical Profiles

Recall Roster

Duty Status

Mission Assignments

Overdue Requirements

The First Sergeant may view every member.

---

# 4.6 CSS Dashboard

CSS focuses on administration.

Widgets include:

Orders

Recall Roster

Personnel Records

Training Administration

Documents

Mission Assignments

Pending Administrative Actions

CSS can update administrative records but does not possess command authority.

---

# 4.7 Flight Chief Dashboard

Flight Chiefs see only their assigned flight.

Dashboard includes:

Flight Readiness

Supervisor Readiness

Member Readiness

Training

PT

Orders

Profiles

Mission Assignments

The Flight Chief may expand each supervisor.

---

# 4.8 Supervisor Dashboard

Supervisors focus on assigned personnel.

Dashboard includes:

My Readiness

Team Readiness

Assigned Members

Training Due

PT Due

Profiles

Orders

Mission Assignments

Notifications

Every assigned member is selectable.

---

# 4.9 Member Dashboard

Members always begin with their own dashboard.

Summary includes:

Overall Readiness

PT

Training

Orders

Mission Assignment

Profile Status

Recall Information

Documents

Timeline

Audit History (limited to actions affecting the member)

---

# 4.10 Expandable Organization Tree

Leadership dashboards use expandable sections.

Example:

Squadron

▶ Alpha Flight

▶ Bravo Flight

▶ Charlie Flight

Selecting a flight expands supervisors.

Selecting a supervisor expands members.

Selecting a member opens that member's dashboard.

---

# 4.11 Dashboard Widgets

Every dashboard is composed of widgets.

Examples:

Overall Readiness

PT

Training

Orders

Mission Status

Recall

Medical

Notifications

Pending Approvals

Personnel Count

Readiness Trends

Widgets may be enabled, disabled, or rearranged based on user role and permissions.

---

# 4.12 Notifications

Dashboards display actionable notifications.

Examples:

PT Due

Training Due

Orders Expiring

Mission Assignment

Recall Update Needed

Profile Expiring

Pending Approval

Notifications are filtered by the user's visibility scope.

---

# 4.13 Readiness Colors

Persona uses consistent readiness indicators.

🟢 Current

🟡 Due Soon

🟠 Grace Period

🔴 Overdue

⚫ Inactive

All modules use the same readiness colors.

---

# 4.14 Dashboard Design Principles

Dashboards must:

Display only relevant information.

Reduce clicks.

Support rapid decision making.

Allow drill-down from organization to individual member.

Never require leadership to search for critical readiness information.

# Chapter 5 - Physical Fitness (PT) Module

## 5.1 Overview

The PT Module manages the complete fitness lifecycle for every member.

Persona does not simply store PT scores.

Persona actively tracks:

* Current fitness status
* Due dates
* Profile status
* Grace periods
* Required components
* Age categories
* Readiness impact
* Notifications
* Approval history

The PT module automatically updates readiness throughout the application.

---

# 5.2 Member PT Record

Each member has one active PT record.

The PT record contains:

## Personal Information

* Date of Birth
* Current Age (Automatically Calculated)
* Age Category
* Gender (if required by the organization's standards)

---

## Current Test

* Test Date
* Expiration Date
* Due Date
* Test Type
* Testing Location
* Recorded By
* Approved By

---

## Component Scores

The PT module supports configurable components.

Examples include:

* Cardio
* Push-ups
* Sit-ups
* Plank
* Body Composition
* Alternate Components

Organizations may enable or disable components depending on policy.

---

# 5.3 Profile Tracking

Persona tracks duty profiles.

Fields include:

* Profile Active
* Temporary or Permanent
* Start Date
* End Date
* Restrictions
* PT Exemptions
* Required Components

Leadership does not need to know medical diagnoses.

Only readiness-impact information is displayed.

---

# 5.4 Grace Period

When a profile ends:

Persona automatically starts a grace period.

Default:

30 days

Example:

Profile Ends

July 10

Grace Period Begins

July 11

PT Due

August 9

The grace period length is configurable by the Commander.

---

# 5.5 PT Status

Each member always has one PT status.

Examples:

Current

Due Soon

On Profile

Grace Period

Overdue

Exempt

Inactive

The status updates automatically.

---

# 5.6 Readiness Impact

PT contributes to the overall readiness score.

Examples:

Current

No penalty

Due Soon

Warning

Grace Period

Reduced readiness

Overdue

Major readiness reduction

Organizations may customize readiness calculations.

---

# 5.7 Notifications

Persona automatically generates notifications.

Examples:

PT Due in 30 Days

PT Due in 14 Days

PT Due in 7 Days

PT Due Tomorrow

PT Due Today

PT Overdue

Profile Ends Soon

Grace Period Started

Grace Period Ending

Notifications follow the member's visibility chain.

---

# 5.8 Leadership Views

Members

View only their PT information.

Supervisors

View assigned members.

Flight Chiefs

View their entire flight.

Commander

View squadron PT readiness.

---

# 5.9 Dashboard Information

Member Dashboard

Current Status

Current Score

Due Date

Profile Status

Required Components

Grace Period

Days Remaining

Supervisor Dashboard

Team PT Readiness

Current Members

Upcoming Due Dates

Profiles

Grace Period Members

Flight Chief Dashboard

Flight PT Percentage

Profiles

Due Soon

Overdue

Commander Dashboard

Squadron PT Readiness

Current

Profiles

Grace Period

Due Soon

Overdue

Average Score

Age Group Statistics

---

# 5.10 Approval Workflow

PT updates require approval.

Workflow:

Supervisor

↓

Pending Approval

↓

Commander OR Chief

↓

Approved

↓

Member Record Updated

The first valid approval completes the request.

---

# 5.11 PT History

Historical PT records are never deleted.

Each record contains:

Test Date

Score

Component Scores

Age Group

Profile Status

Administrator

Approver

Audit Record

Members retain a complete PT history throughout their career.

---

# 5.12 Rules Engine

The PT module automatically performs calculations.

Examples:

Calculate Age

Determine Age Category

Determine PT Standard

Calculate Due Date

Start Grace Period

Determine Required Components

Generate Notifications

Update Readiness

Create Audit Log

Create Approval Request

The PT module requires no manual calculations by leadership.

---

# 5.13 Future Expansion

The PT module supports organization-specific standards.

Examples:

* Air Force
* Army
* Navy
* Marine Corps
* Police Departments
* Fire Departments
* Civilian Organizations

The fitness standard is configurable without changing the application code.

# Chapter 6 - Training Module

## 6.1 Overview

The Training Module manages all training requirements assigned to personnel.

Persona automatically determines training requirements based on:

* Organization
* Squadron
* Flight
* Position
* AFSC / Career Field
* Mission Assignment
* Additional Duties

Training requirements are assigned automatically through templates or manually by leadership.

---

# 6.2 Training Categories

Training is organized into categories.

Examples include:

* Annual Training
* Recurring Training
* Initial Qualification
* Upgrade Training
* Mission Training
* Deployment Training
* Additional Duty Training
* Local Training
* Safety Training
* Cyber Training
* Organization-Specific Training

Categories are configurable.

---

# 6.3 Training Status

Every training requirement has one status.

Possible statuses:

* Not Started
* In Progress
* Pending Approval
* Complete
* Due Soon
* Overdue
* Waived
* Exempt

Only one status may be active at a time.

---

# 6.4 Member Dashboard

Training is divided into clear sections.

## Required Now

Displays all training currently required.

Examples:

* Cyber Awareness
* CBRN
* SABC

Each item shows:

* Due Date
* Days Remaining
* Assigned By
* Status

---

## Coming Due

Training approaching expiration.

Sorted by earliest due date.

---

## Completed

Historical list of completed training.

Displays:

Completion Date

Expiration Date

Approver

Training Certificate (optional)

---

## Newly Assigned

Training added after initial member setup.

Shows:

Assignment Date

Assigned By

Reason

Due Date

---

# 6.5 Templates

Training templates automatically assign requirements.

Examples:

Security Forces Template

* CBRN
* Weapons Qualification
* SABC
* Cyber Awareness
* Active Shooter Response

Communications Template

* Cyber Awareness
* COMSEC
* Information Protection

Templates may be assigned by:

* Organization
* Squadron
* Flight
* Position
* AFSC
* Additional Duty

Members automatically receive new requirements when a template changes.

---

# 6.6 Manual Assignments

Leadership may manually assign training.

Eligible roles include:

Commander

Chief

Flight Chief

Supervisor

CSS

Each assignment records:

Training Name

Assigned By

Reason

Assignment Date

Due Date

Priority

Approval Status

---

# 6.7 Supervisor View

Supervisors see:

Current Team Readiness

Training Due

Training Overdue

Training Assigned

Completion Percentage

Every member's training status.

---

# 6.8 Flight Chief View

Flight Chiefs see:

Flight Completion %

Training Due

Overdue Members

Upcoming Expirations

Supervisor Completion Rates

---

# 6.9 Commander Dashboard

Displays:

Squadron Completion %

Training Due

Overdue Training

Members Not Current

Flight Comparison

Training Trends

---

# 6.10 Notifications

Automatic reminders include:

30 Days

14 Days

7 Days

3 Days

Due Today

Overdue

Notifications follow the command hierarchy.

---

# 6.11 Approval Workflow

Training completion requires approval.

Workflow:

Member

↓

Supervisor Validation

↓

Pending Approval

↓

Commander OR Chief

↓

Training Marked Complete

Organizations may configure whether supervisory validation is required before final approval.

---

# 6.12 Training History

Every completed training remains permanently attached to the member profile.

Historical records include:

Completion Date

Expiration Date

Instructor

Certificate

Approver

Audit Record

Training is never permanently deleted.

---

# 6.13 Training Rules Engine

Persona automatically:

Assigns training from templates

Calculates due dates

Calculates expiration dates

Detects overdue items

Generates reminders

Updates readiness scores

Creates audit logs

Creates approval requests

Moves completed training to history

No manual tracking is required once the training is configured.

---

# 6.14 Future Expansion

Future capabilities include:

Learning Management System (LMS) integration

Certificate uploads

Digital signatures

Online quizzes

Instructor-led class scheduling

Automated completion imports

Training transcripts

Cross-organization training recognition

# Chapter 7 - Core Engine

## 7.1 Overview

The Core Engine is the foundation of Persona.

Every module within Persona utilizes the Core Engine.

Modules should never implement their own approval logic, notification logic, audit logging, or readiness calculations.

Instead, modules submit events to the Core Engine.

The Core Engine processes those events according to system rules.

---

# 7.2 Event Engine

Everything that happens inside Persona is an event.

Examples include:

Member Created

Member Updated

Position Changed

Supervisor Changed

Flight Changed

Mission Assigned

Orders Uploaded

Training Completed

PT Recorded

Profile Started

Profile Ended

Document Uploaded

Award Added

Equipment Issued

Recall Information Updated

Every event is processed by the Core Engine.

---

# 7.3 Rules Engine

The Rules Engine determines what should happen after an event occurs.

Example:

PT Recorded

↓

Update PT Record

↓

Recalculate Readiness

↓

Create Timeline Entry

↓

Create Audit Record

↓

Create Approval Request (if required)

↓

Generate Notifications

The Rules Engine eliminates manual processing.

---

# 7.4 Approval Engine

Certain actions require approval before becoming permanent.

Examples include:

PT Updates

Training Completion

Orders

Flight Transfers

Supervisor Changes

Position Assignments

Mission Assignments

Permission Changes

Profile Updates

Approval requires either:

Commander

OR

Chief

Only one approval is required.

Rejected requests do not update the member profile.

---

# 7.5 Audit Engine

Every significant action creates an audit record.

Audit records include:

User

Timestamp

Action

Affected Member

Previous Value

New Value

Approver

Reason

Approval Status

Audit records are permanent.

---

# 7.6 Timeline Engine

Every approved event creates a timeline entry.

Examples:

Promotion

PT Completed

Orders Uploaded

Mission Assignment

Training Completed

Profile Started

Supervisor Changed

Timeline entries create the member's career history.

---

# 7.7 Notification Engine

The Notification Engine automatically alerts personnel.

Notifications include:

PT Due

Training Due

Orders Expiring

Profile Ending

Mission Assignment

Recall Verification

Approval Requests

System Alerts

Notification recipients are determined by the Permission Engine.

---

# 7.8 Permission Engine

Permissions belong to positions.

Permissions never belong directly to users.

The Permission Engine determines:

Visibility

Editing

Approval Authority

Reporting

Dashboard Access

Module Access

Permission changes occur automatically when positions change.

---

# 7.9 Readiness Engine

The Readiness Engine calculates readiness.

Readiness is determined using configurable organizational policies.

Modules contributing to readiness may include:

PT

Training

Medical

Orders

Equipment

Documents

Mission Requirements

Organizations determine weighting.

---

# 7.10 Dashboard Engine

The Dashboard Engine determines what each user sees.

Visibility is based on scope.

Examples:

Member

Supervisor

Flight Chief

Chief

Commander

CSS

The Dashboard Engine automatically builds dashboards from available modules.

---

# 7.11 Search Engine

The Search Engine provides global search.

Searchable items include:

Members

Flights

Supervisors

Orders

Training

PT

Missions

Documents

Awards

Equipment

Reports

Search results are filtered by user permissions.

---

# 7.12 History Engine

Persona never permanently deletes operational records.

Instead, records become historical.

Examples:

Former Supervisor

Former Flight

Expired Orders

Completed Missions

Previous PT Tests

Completed Training

Every historical record remains searchable.

---

# 7.13 Module Integration

Every Persona module uses the Core Engine.

Example:

Orders Module

Uses:

Rules Engine

Approval Engine

Audit Engine

Timeline Engine

Notification Engine

Permission Engine

Readiness Engine

The same architecture applies to every module.

---

# 7.14 Design Philosophy

Modules should describe what they manage.

The Core Engine determines how the system behaves.

This architecture ensures consistent behavior across the entire platform.

Every feature should integrate with the Core Engine before becoming part of Persona.

# Chapter 8 - Database Architecture

## 8.1 Overview

Persona uses a member-centered database design.

The member profile is the core record.

All modules connect back to the member.

---

# 8.2 Core Tables

## Users

Stores login account information.

Fields:

* id
* email
* password_hash
* is_active
* created_at
* updated_at

---

## Members

Stores personnel profile information.

Fields:

* id
* user_id
* first_name
* middle_name
* last_name
* preferred_name
* rank
* date_of_birth
* gender
* phone
* address
* emergency_contact
* status
* created_at
* updated_at

---

## Organizations

Future-ready for multiple organizations.

Fields:

* id
* name
* type
* created_at
* updated_at

---

## Squadrons

Prototype starts with one squadron.

Fields:

* id
* organization_id
* name
* commander_member_id
* chief_member_id
* created_at
* updated_at

---

## Flights

Stores flight structure.

Fields:

* id
* squadron_id
* name
* flight_chief_member_id
* created_at
* updated_at

---

# 8.3 Position Tables

## Positions

Defines available positions.

Fields:

* id
* name
* scope_type
* description
* is_command_position

Examples:

* Commander
* Deputy Commander
* Chief
* First Sergeant
* CSS
* Flight Chief
* Supervisor
* Member

---

## Member Positions

Assigns positions to members.

Fields:

* id
* member_id
* position_id
* scope_type
* scope_id
* assignment_type
* start_date
* end_date
* is_active
* approved_by
* created_at
* updated_at

Assignment types:

* Primary
* Additional Duty
* Acting
* Temporary

---

# 8.4 Assignment Tables

## Member Flight Assignments

Tracks home flight assignment.

Fields:

* id
* member_id
* flight_id
* start_date
* end_date
* is_active
* approved_by

---

## Supervisor Assignments

Tracks who supervises each member.

Fields:

* id
* member_id
* supervisor_member_id
* assignment_type
* start_date
* end_date
* is_active
* approved_by

Assignment types:

* Home
* Mission
* Temporary

---

# 8.5 Mission Tables

## Missions

Fields:

* id
* squadron_id
* name
* type
* start_date
* end_date
* status
* mission_leader_member_id

---

## Mission Teams

Submissions/sub-teams under a mission.

Fields:

* id
* mission_id
* name
* team_leader_member_id

---

## Mission Assignments

Fields:

* id
* mission_id
* mission_team_id
* member_id
* temporary_supervisor_member_id
* start_date
* end_date
* status
* approved_by

---

# 8.6 Readiness Module Tables

## PT Records

Fields:

* id
* member_id
* test_date
* score
* status
* due_date
* expiration_date
* age_at_test
* approved_by

---

## Profiles

Fields:

* id
* member_id
* profile_type
* start_date
* end_date
* restrictions
* exempt_components
* required_components
* grace_period_end_date
* status
* approved_by

---

## Training Requirements

Fields:

* id
* name
* category
* recurrence_days
* requires_approval
* created_at

---

## Member Training

Fields:

* id
* member_id
* training_requirement_id
* status
* assigned_date
* due_date
* completed_date
* expiration_date
* assigned_by
* approved_by

---

## Orders

Fields:

* id
* member_id
* order_type
* start_date
* end_date
* status
* document_url
* approved_by

---

## Recall Roster

Fields:

* id
* member_id
* primary_phone
* secondary_phone
* email
* address
* emergency_contact
* last_verified_date
* verified_by

---

# 8.7 Core Engine Tables

## Events

Fields:

* id
* event_type
* module
* member_id
* created_by
* payload
* status
* created_at

---

## Approval Requests

Fields:

* id
* event_id
* requested_by
* approval_status
* approved_by
* approved_at
* rejected_by
* rejected_at
* reason

---

## Audit Logs

Fields:

* id
* event_id
* user_id
* action
* affected_member_id
* old_value
* new_value
* timestamp

---

## Timeline Entries

Fields:

* id
* member_id
* event_id
* title
* description
* category
* created_at

---

## Notifications

Fields:

* id
* recipient_member_id
* title
* message
* module
* status
* created_at
* read_at

---

# 8.8 Database Philosophy

The database should preserve history.

Records should rarely be deleted.

Most records should use:

* is_active
* status
* start_date
* end_date

This allows Persona to show current status and historical timelines without losing data.

The database should answer:

* Who is this member?
* Who supervises this member?
* What flight are they assigned to?
* What is their current readiness?
* What changed?
* Who approved it?
* What did they need to do?
* What do they need to do next?

# Chapter 9 - Approval Workflow

## 9.1 Overview

Persona uses a centralized **Change Request** system.

Official personnel records are never edited directly.

Instead, users submit change requests.

A change request is reviewed by the appropriate approving authority.

Once approved, Persona updates the official record and automatically executes all related actions.

---

# 9.2 Approval Philosophy

The official member record is considered the **single source of truth**.

Pending changes do not modify the official record.

Until approval:

* The current record remains unchanged.
* Readiness calculations remain unchanged.
* Dashboards continue displaying official information.
* Reports use only approved data.

This ensures data integrity across the system.

---

# 9.3 Change Request Lifecycle

Every request follows the same workflow.

```text
Draft
      ↓
Submitted
      ↓
Pending Approval
      ↓
Approved
      ↓
Applied
      ↓
Archived
```

If rejected:

```text
Pending Approval
      ↓
Rejected
      ↓
Archived
```

Rejected requests never update official records.

---

# 9.4 Approving Authority

Only one approval is required.

Authorized approvers:

* Commander
* Chief

The first valid approval completes the request.

No second approval is required.

---

# 9.5 Change Request Contents

Every request contains:

Request ID

Module

Affected Member

Requested By

Submission Date

Reason

Current Values

Requested Values

Calculated Changes

Approval Status

Approval History

---

# 9.6 Modules Using Change Requests

The following modules require approval before updating official records:

* PT
* Training
* Orders
* Profile Status
* Flight Transfers
* Supervisor Changes
* Position Assignments
* Mission Assignments
* Permission Changes
* Administrative Personnel Changes

Additional modules may require approval as configured by the organization.

---

# 9.7 Pending Data

While a request is pending:

The member profile continues displaying official information.

Users with appropriate permissions may also view the pending request.

Example:

Current PT Score

89.6

Pending Change

92.4

Status

Pending Approval

Official readiness does not change until approval.

---

# 9.8 Approval Actions

When a request is approved, Persona automatically:

Updates the official record.

Creates an audit log.

Creates a timeline event.

Recalculates readiness.

Generates required notifications.

Updates dashboards.

Archives the completed request.

The approver performs one action.

Persona performs the remaining updates automatically.

---

# 9.9 Rejections

Approvers may reject requests.

A rejection includes:

Reason

Date

Approver

Status

Rejected requests remain in history.

No official data is modified.

---

# 9.10 Approval Queue

Commander and Chief have access to a centralized approval queue.

Requests may be filtered by:

Module

Flight

Supervisor

Member

Priority

Submission Date

Status

The queue supports searching and sorting.

---

# 9.11 Priority Levels

Requests may be assigned priorities.

Levels include:

Critical

High

Normal

Low

Priority determines queue order and notification urgency.

---

# 9.12 Bulk Approvals

Authorized users may approve multiple requests simultaneously.

Example:

Approve all completed training requests.

Approve all PT score submissions from the Fitness Assessment Cell.

Every approved request still generates its own audit record.

---

# 9.13 Approval History

Every change request permanently stores:

Requester

Approver

Submission Date

Approval Date

Reason

Old Values

New Values

Status

Comments

Approval history is never deleted.

---

# 9.14 Design Philosophy

Personnel records should never be modified without accountability.

The approval workflow ensures:

Accuracy

Accountability

Transparency

Consistency

Historical traceability

The approval system protects the integrity of every official record within Persona.
