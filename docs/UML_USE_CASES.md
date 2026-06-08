# LearnSphere — UML Use Case Specification

This document lists **all use cases** for the four platform roles, plus a **Guest** actor for unauthenticated flows. It follows standard UML 2.x use case diagram rules:

| Relationship | Direction | Meaning |
|--------------|-----------|---------|
| **«include»** | From **base** use case → to **included** use case (dashed arrow, open arrowhead at included) | **Mandatory** sub-behavior; the base use case always executes the included one. |
| **«extend»** | From **extension** use case → to **base** use case (dashed arrow, open arrowhead at base) | **Optional** added behavior under a **condition** at an **extension point** in the base. |

**Actors (primary):**

| Actor | Code | DB role |
|-------|------|---------|
| Guest | `Guest` | (none) |
| Student | `Student` | `student` |
| Teacher | `Teacher` | `teacher` |
| School Director | `SchoolDirector` | `tenant_admin` |
| Super Admin | `SuperAdmin` | `super_admin` |

**System boundary:** `LearnSphere Platform`

**Legend — implementation status**

- ✅ Implemented in codebase  
- 🚧 Navigation exists; page is “Coming Soon” placeholder  
- 🔧 Dev / preview only (not production RBAC)

---

## 1. Cross-cutting use cases (inside system boundary)

These are typically **«included»** by role-specific use cases. They have **no primary actor** (or actor is implicit via the including UC).

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SYS-01 | **Authenticate User** | ✅ | Validate credentials, establish session (Supabase Auth). |
| UC-SYS-02 | **Authorize By Role** | ✅ | Enforce role + tenant scope on server actions and pages. |
| UC-SYS-03 | **Load User Profile** | ✅ | Read `profiles` (+ tenant name when needed). |
| UC-SYS-04 | **Change Preferred Locale** | ✅ | Update `preferred_locale` (profile or locale switcher). |
| UC-SYS-05 | **Revalidate Dashboard Cache** | ✅ | Next.js `revalidatePath` after mutations (internal). |

### Include chain (typical)

Almost every dashboard use case:

```text
UC-<Role>-*  ──«include»──►  UC-SYS-01 Authenticate User
                ──«include»──►  UC-SYS-02 Authorize By Role
```

Profile/locale updates additionally:

```text
UC-*-UpdateMyProfile  ──«include»──►  UC-SYS-04 Change Preferred Locale
```

---

## 2. Guest actor

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-G-01 | **View Landing Page** | ✅ | Marketing home (`/`). |
| UC-G-02 | **Sign In** | ✅ | Email/password login (`/auth`). |

### Relationships

```text
UC-G-02 Sign In  ──«include»──►  UC-SYS-01 Authenticate User

UC-G-03 Activate Pending Account  ──«extend»──►  UC-G-02 Sign In
  Condition: [email exists in pending_users and auth fails on first attempt]
  Extension point: after failed credential check
```

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-G-03 | **Activate Pending Account** | ✅ | First login converts `pending_users` → Auth user + profile. |

---

## 3. Shared by all authenticated roles

| ID | Use case | Actors | Status | Description |
|----|----------|--------|--------|-------------|
| UC-COM-01 | **Sign Out** | All 4 roles | ✅ | End session, redirect to `/auth`. |
| UC-COM-02 | **View My Profile** | All 4 roles | ✅ | `/dashboard/profile`. |
| UC-COM-03 | **Update My Profile** | All 4 roles | ✅ | Name, avatar URL, preferred locale. |
| UC-COM-04 | **Switch UI Locale** | All 4 roles | ✅ | Header locale switcher (session UX). |
| UC-COM-05 | **Chat With LearnSphere Assistant** | All 4 roles | ✅ | Floating AI assistant (Mistral); any reasonable topic. |
| UC-COM-06 | **View Role Dashboard Home** | All 4 roles | ✅ | `/dashboard` — role-specific hub component. |

### Relationships

```text
UC-COM-03 Update My Profile  ──«include»──►  UC-SYS-04 Change Preferred Locale
UC-COM-04 Switch UI Locale   ──«include»──►  UC-SYS-04 Change Preferred Locale  (optional alternate path)

UC-COM-05 Chat With LearnSphere Assistant  ──«include»──►  UC-SYS-01 Authenticate User
                                           ──«include»──►  UC-SYS-02 Authorize By Role
                                           ──«include»──►  Invoke AI Assistant (see §10)

UC-COM-02, UC-COM-03, UC-COM-05, UC-COM-06  ──«include»──►  UC-SYS-01, UC-SYS-02
```

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-COM-07 | **Preview Role UI (Mock)** | 🔧 | `setMockRole` cookie — UI preview only; **does not** change DB role. |

---

## 4. Student actor

### 4.1 Hub & progress

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-ST-01 | **View Student Hub** | ✅ | Dashboard home: XP bar, game shortcuts. |
| UC-ST-02 | **View Player XP Stats** | ✅ | `getPlayerStats` — XP, level, streaks. |

```text
UC-ST-01 View Student Hub  ──«include»──►  UC-ST-02 View Player XP Stats  (when stats load succeeds)
```

### 4.2 Classes

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-ST-10 | **View Enrolled Classes** | ✅ | `/dashboard/classrooms` — classes from enrollments. |
| UC-ST-11 | **View Class Roster (Read-Only)** | ✅ | `/dashboard/classes/[id]` — enrollment list; no manage actions. |

### 4.3 Mind games (solo)

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-ST-20 | **Browse Mind Games Catalog** | ✅ | `/dashboard/games`. |
| UC-ST-21 | **View Game Level List** | ✅ | Per-game hub (5 games). |
| UC-ST-22 | **Play Solo Mind Game Level** | ✅ | Start level → play → complete. |
| UC-ST-23 | **Start Game Session** | ✅ | Persist session start (per game API). |
| UC-ST-24 | **Complete Game Session** | ✅ | Submit result, XP, unlock progression, attempt history. |

**Per-game level list & play (specializations via «extend»):**

| ID | Use case | Game | Status |
|----|----------|------|--------|
| UC-ST-21a | View Stroop Flex Level List | Stroop Flex | ✅ |
| UC-ST-21b | View Spatial Rotation Level List | Spatial Rotation | ✅ |
| UC-ST-21c | View Algo-Bot Level List | Algo-Bot | ✅ |
| UC-ST-21d | View Sensor Sync Level List | Sensor Sync | ✅ |
| UC-ST-21e | View Code Stack Level List | Code Stack | ✅ |
| UC-ST-22a | Play Stroop Flex Level | Stroop Flex | ✅ |
| UC-ST-22b | Play Spatial Rotation Level | Spatial Rotation | ✅ |
| UC-ST-22c | Play Algo-Bot Level | Algo-Bot | ✅ |
| UC-ST-22d | Play Sensor Sync Level | Sensor Sync | ✅ |
| UC-ST-22e | Play Code Stack Level | Code Stack | ✅ |

```text
UC-ST-22 Play Solo Mind Game Level  ──«include»──►  UC-ST-23 Start Game Session
                                    ──«include»──►  UC-ST-24 Complete Game Session

UC-ST-22a … UC-ST-22e  ──«extend»──►  UC-ST-22 Play Solo Mind Game Level
  Condition: [selected game slug = respective game]

UC-ST-21a … UC-ST-21e  ──«extend»──►  UC-ST-21 View Game Level List
  Condition: [selected game slug = respective game]
```

### 4.4 Live quiz

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-ST-30 | **Browse Live Quiz Sessions** | ✅ | `/dashboard/live-quiz` — active & offline-eligible. |
| UC-ST-31 | **Join Live Quiz Session** | ✅ | Enroll as participant if in class. |
| UC-ST-32 | **Participate in Live Quiz** | ✅ | Lobby + live question flow. |
| UC-ST-33 | **Submit Live Quiz Answer** | ✅ | Per-question answer during live phase. |
| UC-ST-34 | **View Live Quiz Room State** | ✅ | Poll room state (host + participants). |
| UC-ST-35 | **Practice Offline Quiz** | ✅ | Answer after session ended when `allowOffline`. |
| UC-ST-36 | **Submit Offline Quiz Answer** | ✅ | Offline practice submissions. |

```text
UC-ST-32 Participate in Live Quiz  ──«include»──►  UC-ST-31 Join Live Quiz Session
                                   ──«include»──►  UC-ST-34 View Live Quiz Room State
                                   ──«include»──►  UC-ST-33 Submit Live Quiz Answer
                                   (repeated per question)

UC-ST-35 Practice Offline Quiz  ──«extend»──►  UC-ST-32 Participate in Live Quiz
  Condition: [session.status = ended AND allowOffline = true]

UC-ST-35  ──«include»──►  UC-ST-36 Submit Offline Quiz Answer
```

### 4.5 Planned (nav only)

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-ST-40 | **View Achievements** | 🚧 | `/dashboard/achievements`. |
| UC-ST-41 | **Access Robotics Lab** | 🚧 | `/dashboard/robotics` (separate from Algo-Bot game). |

---

## 5. Teacher actor

### 5.1 Dashboard & classes

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-TE-01 | **View Teacher Dashboard** | ✅ | Home overview. |
| UC-TE-10 | **View Assigned Classrooms** | ✅ | `/dashboard/classrooms`. |
| UC-TE-11 | **View Class Roster (Read-Only)** | ✅ | `/dashboard/classes/[id]` — no enroll/unenroll. |

### 5.2 Student provisioning (school scope)

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-TE-20 | **List School Students** | ✅ | Via students page (tenant scope). |
| UC-TE-21 | **Create Student Account** | ✅ | Pending user + credentials (same school). |
| UC-TE-22 | **Search Students** | ✅ | Students search dialog. |
| UC-TE-23 | **View Student Profile** | ✅ | `/dashboard/students/[id]`. |
| UC-TE-24 | **Update Student Account** | ✅ | Active or pending student. |
| UC-TE-25 | **Delete Student Account** | ✅ | Pending or active (admin API). |

```text
UC-TE-21 Create Student Account  ──«include»──►  UC-SYS-02 Authorize By Role
  Condition: [actor.role = teacher AND same tenant]

UC-TE-24 Update Student Account  ──«extend»──►  UC-TE-23 View Student Profile
  Condition: [director chooses edit]

UC-TE-25 Delete Student Account  ──«extend»──►  UC-TE-23 View Student Profile
  Condition: [director chooses delete]
```

### 5.3 Live quiz (host)

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-TE-30 | **Browse Hosted Live Quiz Sessions** | ✅ | Teacher live quiz hub. |
| UC-TE-31 | **Create Live Quiz Session** | ✅ | Class + topic + offline flag + join code. |
| UC-TE-32 | **Host Live Quiz** | ✅ | Lobby → live → end. |
| UC-TE-33 | **Start Live Quiz** | ✅ | Move session from lobby to live. |
| UC-TE-34 | **Advance Live Quiz Question** | ✅ | Next question index. |
| UC-TE-35 | **End Live Quiz** | ✅ | Set session ended. |
| UC-TE-36 | **View Live Quiz Room State** | ✅ | Host view of participants & scores. |
| UC-TE-37 | **List Quiz Topics** | ✅ | Robotics, math, chess categories. |

```text
UC-TE-32 Host Live Quiz  ──«include»──►  UC-TE-31 Create Live Quiz Session
                       ──«include»──►  UC-TE-37 List Quiz Topics
                       ──«include»──►  UC-TE-36 View Live Quiz Room State

UC-TE-33 Start Live Quiz           ──«extend»──►  UC-TE-32  [extension point: lobby, host clicks start]
UC-TE-34 Advance Live Quiz Question ──«extend»──►  UC-TE-32  [extension point: live, between questions]
UC-TE-35 End Live Quiz             ──«extend»──►  UC-TE-32  [extension point: host ends session]
```

### 5.4 Game analytics

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-TE-40 | **View Game Analytics Dashboard** | ✅ | `/dashboard/game-analytics`. |
| UC-TE-41 | **Select Analytics Game** | ✅ | Stroop, Spatial, Algo-Bot, Sensor Sync, Code Stack. |
| UC-TE-42 | **Select Students for Analytics** | ✅ | Up to 8 students from teacher’s classes. |
| UC-TE-43 | **Fetch Student Game Analytics** | ✅ | Charts + metrics from attempt history. |
| UC-TE-44 | **View AI Analytics Narrative** | ✅ | Mistral strengths/weaknesses summary per student. |

```text
UC-TE-40 View Game Analytics Dashboard  ──«include»──►  UC-TE-41 Select Analytics Game
                                        ──«include»──►  UC-TE-42 Select Students for Analytics
                                        ──«include»──►  UC-TE-43 Fetch Student Game Analytics

UC-TE-44 View AI Analytics Narrative  ──«extend»──►  UC-TE-43 Fetch Student Game Analytics
  Condition: [MISTRAL_API_KEY configured AND fetch succeeded]
```

### 5.5 AI level builder

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-TE-50 | **Open AI Level Builder** | ✅ | `/dashboard/level-builder`. |
| UC-TE-51 | **List AI-Eligible Games** | ✅ | Solo games from catalog. |
| UC-TE-52 | **Generate AI Game Level** | ✅ | Mistral from prompt + prior levels context. |
| UC-TE-53 | **Save AI Level to Catalog** | ✅ | Insert level in Supabase. |

```text
UC-TE-52 Generate AI Game Level  ──«include»──►  UC-TE-51 List AI-Eligible Games
                               ──«include»──►  Invoke AI Level Generation (§10)

UC-TE-53 Save AI Level to Catalog  ──«include»──►  UC-TE-52 Generate AI Game Level
```

### 5.6 Planned (nav only)

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-TE-60 | **View Class Roster Page** | 🚧 | `/dashboard/roster` (dedicated roster UI). |

---

## 6. School Director actor (`tenant_admin`)

### 6.1 School overview

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SD-01 | **View School Dashboard** | ✅ | Tenant stats, quick links. |
| UC-SD-02 | **View School Reports** | ✅ | `/dashboard/reports` — enrollment snapshot. |
| UC-SD-03 | **View My School Settings** | ✅ | `/dashboard/school`. |
| UC-SD-04 | **Update School Information** | ✅ | Tenant name/settings. |
| UC-SD-05 | **View Tenant Statistics** | ✅ | Teachers, students, pending counts. |

```text
UC-SD-02 View School Reports  ──«include»──►  UC-SD-05 View Tenant Statistics
UC-SD-04 Update School Information  ──«extend»──►  UC-SD-03 View My School Settings
```

### 6.2 Teachers

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SD-10 | **List School Teachers** | ✅ | `/dashboard/teachers`. |
| UC-SD-11 | **Create Teacher Account** | ✅ | Pending/active teacher for own tenant. |

### 6.3 Students

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SD-20 | **List School Students** | ✅ | `/dashboard/students`. |
| UC-SD-21 | **Create Student Account** | ✅ | Same as UC-TE-21 (tenant-scoped). |
| UC-SD-22 | **Search Students** | ✅ | |
| UC-SD-23 | **View Student Profile** | ✅ | |
| UC-SD-24 | **Update Student Account** | ✅ | |
| UC-SD-25 | **Delete Student Account** | ✅ | |

*(Same «extend» pattern as §5.2 for update/delete.)*

### 6.4 Classes

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SD-30 | **List School Classes** | ✅ | `/dashboard/classes`. |
| UC-SD-31 | **Create Class** | ✅ | `/dashboard/classes/new`. |
| UC-SD-32 | **View Class Detail** | ✅ | `/dashboard/classes/[id]`. |
| UC-SD-33 | **Update Class** | ✅ | Name, description, assigned teacher. |
| UC-SD-34 | **Delete Class** | ✅ | |
| UC-SD-35 | **Enroll Student in Class** | ✅ | Active students only. |
| UC-SD-36 | **Unenroll Student from Class** | ✅ | |
| UC-SD-37 | **List Enrollable Students** | ✅ | For enrollment picker. |
| UC-SD-38 | **List Assignable Teachers** | ✅ | For teacher assignment. |

```text
UC-SD-32 View Class Detail  ──«include»──►  UC-SD-37 List Enrollable Students  (when managing)
                            ──«include»──►  UC-SD-38 List Assignable Teachers

UC-SD-33 Update Class        ──«extend»──►  UC-SD-32  [manage mode]
UC-SD-34 Delete Class        ──«extend»──►  UC-SD-32  [manage mode]
UC-SD-35 Enroll Student      ──«extend»──►  UC-SD-32  [manage mode]
UC-SD-36 Unenroll Student    ──«extend»──►  UC-SD-32  [manage mode]

UC-SD-31 Create Class  ──«include»──►  UC-SD-38 List Assignable Teachers
```

### 6.5 Game analytics & AI levels

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SD-40 | **View Game Analytics Dashboard** | ✅ | All students in tenant. |
| UC-SD-41 | **Select Analytics Game** | ✅ | Same as UC-TE-41. |
| UC-SD-42 | **Select Students for Analytics** | ✅ | School-wide student list. |
| UC-SD-43 | **Fetch Student Game Analytics** | ✅ | |
| UC-SD-44 | **View AI Analytics Narrative** | ✅ | |
| UC-SD-50 | **Open AI Level Builder** | ✅ | |
| UC-SD-51 | **Generate AI Game Level** | ✅ | |
| UC-SD-52 | **Save AI Level to Catalog** | ✅ | |

*(Include/extend chains same as §5.4–5.5.)*

**Note:** School Director **cannot** host live quizzes (page redirects non-teacher/student).

---

## 7. Super Admin actor

### 7.1 Platform overview

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SA-01 | **View Platform Dashboard** | ✅ | Enterprise overview + stats. |
| UC-SA-02 | **View Platform Statistics** | ✅ | Schools, students, teachers, classes counts. |

### 7.2 Partner schools (tenants)

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SA-10 | **List Partner Schools** | ✅ | `/dashboard/schools`. |
| UC-SA-11 | **Create Partner School** | ✅ | `/dashboard/schools/new`. |
| UC-SA-12 | **View Partner School Detail** | ✅ | `/dashboard/schools/[id]`. |
| UC-SA-13 | **Update Partner School** | ✅ | |
| UC-SA-14 | **View Partner School Metrics** | ✅ | Teachers, students, classes per tenant. |

```text
UC-SA-12 View Partner School Detail  ──«include»──►  UC-SA-14 View Partner School Metrics
UC-SA-13 Update Partner School       ──«extend»──►  UC-SA-12
```

### 7.3 Users & classes (platform-wide)

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SA-20 | **List All Students** | ✅ | Cross-tenant `/dashboard/students`. |
| UC-SA-21 | **Create User Account** | ✅ | Student, teacher, or school director + pick tenant. |
| UC-SA-22 | **Search Students** | ✅ | |
| UC-SA-23 | **View Student Profile** | ✅ | |
| UC-SA-24 | **Update Student Account** | ✅ | Can reassign tenant. |
| UC-SA-25 | **Delete Student Account** | ✅ | |
| UC-SA-30 | **List All Teachers** | ✅ | `/dashboard/teachers`. |
| UC-SA-31 | **Create Teacher Account** | ✅ | With tenant selection. |
| UC-SA-32 | **Create School Director Account** | ✅ | `tenant_admin` role (super admin only). |
| UC-SA-40 | **List All Classes** | ✅ | `/dashboard/classes` — all tenants. |
| UC-SA-41 | **Create Class** | ✅ | Requires tenant selection. |
| UC-SA-42 | **View Class Detail** | ✅ | |
| UC-SA-43 | **Update Class** | ✅ | |
| UC-SA-44 | **Delete Class** | ✅ | |
| UC-SA-45 | **Enroll Student in Class** | ✅ | |
| UC-SA-46 | **Unenroll Student from Class** | ✅ | |
| UC-SA-47 | **List Tenants for Provisioning** | ✅ | Pick school when creating users/classes. |

```text
UC-SA-21 Create User Account  ──«include»──►  UC-SA-47 List Tenants for Provisioning
  Specializations:
  UC-SA-31 Create Teacher Account        ──«extend»──►  UC-SA-21  [role = teacher]
  UC-SA-32 Create School Director Account ──«extend»──►  UC-SA-21  [role = tenant_admin]
  (default student path — no extra extend ID needed)

UC-SA-41 Create Class  ──«include»──►  UC-SA-47 List Tenants for Provisioning
```

### 7.4 Analytics & AI

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SA-50 | **View Game Analytics Dashboard** | ✅ | Platform-wide students. |
| UC-SA-51 | **Fetch Student Game Analytics** | ✅ | |
| UC-SA-52 | **View AI Analytics Narrative** | ✅ | |
| UC-SA-60 | **Generate AI Game Level** | ✅ | |
| UC-SA-61 | **Save AI Level to Catalog** | ✅ | |

### 7.5 Planned (nav only)

| ID | Use case | Status | Description |
|----|----------|--------|-------------|
| UC-SA-70 | **View Platform Analytics** | 🚧 | `/dashboard/analytics`. |
| UC-SA-71 | **Manage All Users** | 🚧 | `/dashboard/users` (unified user admin). |

---

## 8. AI / system services (included by use cases)

| ID | Use case | Included by | Status |
|----|----------|-------------|--------|
| UC-AI-01 | **Invoke AI Assistant (Mistral)** | UC-COM-05 | ✅ |
| UC-AI-02 | **Invoke AI Level Generation** | UC-TE-52, UC-SD-51, UC-SA-60 | ✅ |
| UC-AI-03 | **Invoke AI Analytics Narrative** | UC-TE-44, UC-SD-44, UC-SA-52 | ✅ |
| UC-AI-04 | **Build Page Context for Assistant** | UC-AI-01 | ✅ | Internal — pathname + role. |
| UC-AI-05 | **Load Mind Games Knowledge Base** | UC-AI-01 | ✅ | Coach rules in system prompt. |

```text
UC-COM-05 Chat With LearnSphere Assistant  ──«include»──►  UC-AI-01
                                           ──«include»──►  UC-AI-04
                                           ──«include»──►  UC-AI-05 (when games context relevant)
```

---

## 9. Complete «include» matrix (reference)

| Base use case | Included use case(s) |
|---------------|----------------------|
| All authenticated UCs | UC-SYS-01, UC-SYS-02 |
| UC-G-02 Sign In | UC-SYS-01 |
| UC-COM-03 Update My Profile | UC-SYS-04 |
| UC-ST-22 Play Solo Mind Game Level | UC-ST-23, UC-ST-24 |
| UC-ST-32 Participate in Live Quiz | UC-ST-31, UC-ST-34, UC-ST-33 (repeated) |
| UC-ST-35 Practice Offline Quiz | UC-ST-36 |
| UC-TE-32 Host Live Quiz | UC-TE-31, UC-TE-37, UC-TE-36 |
| UC-TE-40 View Game Analytics | UC-TE-41, UC-TE-42, UC-TE-43 |
| UC-TE-52 Generate AI Level | UC-TE-51, UC-AI-02 |
| UC-TE-53 Save AI Level | UC-TE-52 |
| UC-SD-31 Create Class | UC-SD-38 |
| UC-SD-32 View Class Detail (manage) | UC-SD-37, UC-SD-38 |
| UC-SA-21 Create User Account | UC-SA-47 |
| UC-SA-41 Create Class | UC-SA-47 |
| UC-COM-05 Chat With Assistant | UC-AI-01, UC-AI-04 |

---

## 10. Complete «extend» matrix (reference)

| Extension use case | Extends (base) | Condition (summary) |
|--------------------|----------------|---------------------|
| UC-G-03 Activate Pending Account | UC-G-02 Sign In | Pending invitation exists |
| UC-ST-22a–e Play * Game Level | UC-ST-22 Play Solo Level | Game slug |
| UC-ST-21a–e View * Level List | UC-ST-21 View Game Level List | Game slug |
| UC-ST-35 Practice Offline Quiz | UC-ST-32 Participate in Live Quiz | Session ended + offline allowed |
| UC-TE-33 Start Live Quiz | UC-TE-32 Host Live Quiz | Host starts from lobby |
| UC-TE-34 Advance Question | UC-TE-32 Host Live Quiz | Between questions |
| UC-TE-35 End Live Quiz | UC-TE-32 Host Live Quiz | Host ends session |
| UC-TE-44 AI Analytics Narrative | UC-TE-43 Fetch Analytics | AI configured |
| UC-TE-24 / UC-TE-25 Update/Delete Student | UC-TE-23 View Student | User action |
| UC-SD-33–36 Class manage ops | UC-SD-32 View Class Detail | Manage mode |
| UC-SD-04 Update School | UC-SD-03 View School Settings | Director edits |
| UC-SA-13 Update Partner School | UC-SA-12 View School Detail | Admin edits |
| UC-SA-31 Create Teacher | UC-SA-21 Create User Account | role = teacher |
| UC-SA-32 Create School Director | UC-SA-21 Create User Account | role = tenant_admin |

---

## 11. Actor ↔ use case allocation (summary tables)

### Student (32 implemented + 2 planned)

`UC-ST-01`–`02`, `10`–`11`, `20`–`24`, `21a`–`e`, `22a`–`e`, `30`–`36`, `UC-COM-*`, `UC-G` (sign-in only as guest), `40`–`41` planned.

### Teacher (28 implemented + 1 planned)

`UC-TE-01`, `10`–`11`, `20`–`25`, `30`–`37`, `40`–`44`, `50`–`53`, `UC-COM-*`, `60` planned.

### School Director (35 implemented)

`UC-SD-01`–`05`, `10`–`11`, `20`–`25`, `30`–`38`, `40`–`44`, `50`–`52`, `UC-COM-*`.

### Super Admin (40 implemented + 2 planned)

`UC-SA-01`–`02`, `10`–`14`, `20`–`25`, `30`–`32`, `40`–`47`, `50`–`52`, `60`–`61`, `UC-COM-*`, `70`–`71` planned.

### Guest (2)

`UC-G-01`, `UC-G-02` (+ `UC-G-03` extends sign-in).

---

## 12. Mermaid — use case diagram (high level)

Paste into [Mermaid Live](https://mermaid.live) or PlantUML converter. For strict UML, draw «include»/«extend» in Enterprise Architect / StarUML using §9–§10.

```mermaid
flowchart LR
  subgraph Actors
    Guest((Guest))
    Student((Student))
    Teacher((Teacher))
    SchoolDirector((School Director))
    SuperAdmin((Super Admin))
  end

  subgraph LearnSphere["LearnSphere Platform"]
    Auth[Authenticate User]
    SignIn[Sign In]
    StudentHub[View Student Hub]
    PlayGame[Play Solo Mind Game Level]
    LiveJoin[Participate in Live Quiz]
    HostQuiz[Host Live Quiz]
    ManageClass[Manage Class]
    GameAnalytics[View Game Analytics]
    AIBuilder[Generate AI Game Level]
    Assistant[Chat With Assistant]
    ManageSchool[Manage Partner School]
  end

  Guest --> SignIn
  SignIn -.->|include| Auth
  Student --> StudentHub
  Student --> PlayGame
  Student --> LiveJoin
  Teacher --> HostQuiz
  Teacher --> GameAnalytics
  Teacher --> AIBuilder
  SchoolDirector --> ManageClass
  SchoolDirector --> GameAnalytics
  SuperAdmin --> ManageSchool
  Student --> Assistant
  Teacher --> Assistant
  SchoolDirector --> Assistant
  SuperAdmin --> Assistant
  PlayGame -.->|include| Auth
  HostQuiz -.->|include| Auth
  Assistant -.->|include| Auth
```

---

## 13. UML drawing checklist

When building the formal diagram:

1. **One system boundary** rectangle: `LearnSphere Platform`.
2. **Place actors outside** the boundary; primary associations are solid lines to use cases they initiate.
3. **«include»**: dashed arrow **from base to included** (arrowhead on included). Label `<<include>>`.
4. **«extend»**: dashed arrow **from extension to base** (arrowhead on base). Label `<<extend>>`. Document condition in a note.
5. **Do not** connect actors to included/extended use cases unless they also directly initiate them.
6. **Generalization**: optional — `UC-ST-22a` can generalize to `UC-ST-22` if you use inheritance notation; «extend» is already specified above.
7. Split large diagrams by **actor** or **subsystem** (Auth, Games, Live Quiz, Admin, AI).

---

## 14. Counts

| Category | Count |
|----------|------:|
| Implemented use cases (unique IDs) | **~95** |
| Planned (placeholder pages) | **5** |
| Cross-cutting / AI service use cases | **9** |
| «include» relationships documented | **20+** |
| «extend» relationships documented | **25+** |

*Generated from LearnSphere codebase: roles (`lib/roles.ts`), permissions (`lib/permissions.ts`), server actions (`app/actions/*`), and dashboard routes (`app/dashboard/*`).*
