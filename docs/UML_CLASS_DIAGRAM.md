# LearnSphere — UML Class Diagram (Core Domain)

Domain model of **main persistent entities** in LearnSphere (Supabase `public` schema).  
**Excluded** per presentation scope: `player_stats`, `xp_level_thresholds`, and all `*_attempt_history` analytics tables.

---

## 1. UML conventions used

| Element | Rule |
|---------|------|
| **Class** | One class per main table / enum type; name in **PascalCase**. |
| **Stereotype** | `<<enumeration>>` for Postgres enums; `<<external>>` for Supabase Auth. |
| **Attributes** | `+name : Type` (logical types: `UUID`, `String`, `DateTime`, `Integer`, `Boolean`, `JSON`, `Decimal`). |
| **PK / FK** | `{PK}` on primary key; `{FK}` on foreign keys. |
| **Association** | Solid line; multiplicities at both ends (`1`, `0..1`, `*`). |
| **Composition** | Filled diamond ◆ on owner side when child rows are deleted with parent (`ON DELETE CASCADE`). |
| **Aggregation** | Hollow diamond ◇ when child survives or uses `SET NULL` (optional references). |

---

## 2. Enumerations

```text
┌─────────────────────────<<enumeration>>─────────────────────────┐
│ UserRole                                                         │
├──────────────────────────────────────────────────────────────────┤
│ super_admin                                                      │
│ tenant_admin                                                     │
│ teacher                                                          │
│ student                                                          │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────<<enumeration>>─────────────────────────┐
│ GamePlayMode                                                     │
├──────────────────────────────────────────────────────────────────┤
│ solo                                                             │
│ live                                                             │
│ cooperative                                                      │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────<<enumeration>>─────────────────────────┐
│ LiveQuizStatus                                                   │
├──────────────────────────────────────────────────────────────────┤
│ lobby                                                            │
│ live                                                             │
│ ended                                                            │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────<<enumeration>>─────────────────────────┐
│ QuizCategory                                                     │
├──────────────────────────────────────────────────────────────────┤
│ robotics                                                         │
│ math                                                             │
│ chess                                                            │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────<<enumeration>>─────────────────────────┐
│ GameSessionStatus                                                │
├──────────────────────────────────────────────────────────────────┤
│ active                                                           │
│ completed                                                        │
│ abandoned                                                        │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────<<enumeration>>─────────────────────────┐
│ AppLocale                                                        │
├──────────────────────────────────────────────────────────────────┤
│ en                                                               │
│ fr                                                               │
│ ar                                                               │
└──────────────────────────────────────────────────────────────────┘
```

---

## 3. Entity classes (attributes)

### 3.1 Identity & organization

```text
┌────────────────────<<external>>────────────────────┐
│ AuthUser                                           │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +email : String                                    │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ Tenant                                             │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +name : String                                     │
│ +slug : String                                     │
│ +region : String                                   │
│ +createdAt : DateTime                              │
│ +updatedAt : DateTime                              │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ Profile                                            │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK, FK → AuthUser}                     │
│ +email : String                                    │
│ +fullName : String                                 │
│ +role : UserRole                                   │
│ +tenantId : UUID {FK → Tenant}                     │
│ +avatarUrl : String                                │
│ +preferredLocale : AppLocale                       │
│ +createdAt : DateTime                              │
│ +updatedAt : DateTime                              │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ PendingUser                                        │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +email : String                                    │
│ +fullName : String                                 │
│ +role : UserRole                                   │
│ +tenantId : UUID {FK → Tenant}                     │
│ +passwordHash : String                             │
│ +createdById : UUID {FK → Profile}                 │
│ +createdAt : DateTime                              │
└────────────────────────────────────────────────────┘
```

### 3.2 Classes & enrollments

```text
┌────────────────────────────────────────────────────┐
│ Class                                              │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +tenantId : UUID {FK → Tenant}                     │
│ +name : String                                     │
│ +description : String                              │
│ +teacherId : UUID {FK → Profile}                   │
│ +createdById : UUID {FK → Profile}                 │
│ +createdAt : DateTime                              │
│ +updatedAt : DateTime                              │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ ClassEnrollment                                    │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +classId : UUID {FK → Class}                       │
│ +studentId : UUID {FK → Profile}                   │
│ +enrolledAt : DateTime                             │
└────────────────────────────────────────────────────┘
```

### 3.3 Mind games (solo)

```text
┌────────────────────────────────────────────────────┐
│ Game                                               │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +slug : String                                     │
│ +title : String                                    │
│ +description : String                              │
│ +playMode : GamePlayMode                           │
│ +iconKey : String                                  │
│ +isActive : Boolean                                │
│ +sortOrder : Integer                               │
│ +config : JSON                                     │
│ +createdAt : DateTime                              │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ GameLevel                                          │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +gameId : UUID {FK → Game}                         │
│ +sortOrder : Integer                               │
│ +title : String                                    │
│ +description : String                              │
│ +config : JSON                                     │
│ +baseXp : Integer                                  │
│ +minPlayerLevel : Integer                          │
│ +isActive : Boolean                                │
│ +createdAt : DateTime                              │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ GameSession                                        │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +gameId : UUID {FK → Game}                         │
│ +gameLevelId : UUID {FK → GameLevel}               │
│ +userId : UUID {FK → Profile}                      │
│ +playMode : GamePlayMode                           │
│ +status : GameSessionStatus                        │
│ +score : Integer                                   │
│ +maxScore : Integer                                │
│ +accuracyPct : Decimal                             │
│ +roundsPlayed : Integer                            │
│ +roundsCorrect : Integer                           │
│ +durationMs : Integer                              │
│ +xpEarned : Integer                                │
│ +configSnapshot : JSON                             │
│ +liveRoomId : UUID                                 │
│ +startedAt : DateTime                              │
│ +endedAt : DateTime                                │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ GameLevelProgress                                  │
├────────────────────────────────────────────────────┤
│ +userId : UUID {PK, FK → Profile}                  │
│ +gameLevelId : UUID {PK, FK → GameLevel}           │
│ +bestScore : Integer                               │
│ +bestAccuracyPct : Decimal                         │
│ +attempts : Integer                                │
│ +completed : Boolean                               │
│ +firstCompletedAt : DateTime                       │
│ +lastPlayedAt : DateTime                           │
└────────────────────────────────────────────────────┘
```

### 3.4 Live quiz

```text
┌────────────────────────────────────────────────────┐
│ QuizTopic                                          │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +slug : String                                     │
│ +title : String                                    │
│ +description : String                              │
│ +category : QuizCategory                           │
│ +questions : JSON                                  │
│ +questionCount : Integer                           │
│ +questionDurationSec : Integer                     │
│ +isActive : Boolean                                │
│ +sortOrder : Integer                               │
│ +createdAt : DateTime                              │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ LiveQuizSession                                    │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +classId : UUID {FK → Class}                       │
│ +topicId : UUID {FK → QuizTopic}                   │
│ +hostTeacherId : UUID {FK → Profile}               │
│ +status : LiveQuizStatus                           │
│ +allowOffline : Boolean                            │
│ +currentQuestionIndex : Integer                    │
│ +questionStartedAt : DateTime                       │
│ +joinCode : String                                 │
│ +startedAt : DateTime                              │
│ +endedAt : DateTime                                │
│ +createdAt : DateTime                              │
│ +updatedAt : DateTime                              │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│ LiveQuizParticipant                                │
├────────────────────────────────────────────────────┤
│ +id : UUID {PK}                                    │
│ +sessionId : UUID {FK → LiveQuizSession}         │
│ +studentId : UUID {FK → Profile}                   │
│ +score : Integer                                   │
│ +answers : JSON                                    │
│ +offlineAnswers : JSON                             │
│ +offlineScore : Integer                            │
│ +joinedAt : DateTime                               │
│ +finishedLiveAt : DateTime                         │
│ +finishedOfflineAt : DateTime                      │
└────────────────────────────────────────────────────┘
```

---

## 4. Associations & multiplicities

| # | From | To | Multiplicity | Nav / role | UML kind | Notes |
|---|------|-----|--------------|------------|----------|-------|
| A1 | AuthUser | Profile | 1 — 0..1 | authenticates | Association | 1:1; `profiles.id` → `auth.users.id` |
| A2 | Tenant | Profile | 1 — * | employs | Aggregation ◇ | `tenant_id` nullable; `SET NULL` on delete |
| A3 | Tenant | PendingUser | 1 — * | provisions | Aggregation ◇ | Pre-login accounts |
| A4 | Profile | PendingUser | 1 — * | created | Aggregation ◇ | `created_by`; optional |
| A5 | Tenant | Class | 1 — * | owns | **Composition ◆** | `ON DELETE CASCADE` |
| A6 | Profile | Class | 0..1 — * | teaches | Aggregation ◇ | `teacher_id`; teacher role |
| A7 | Profile | Class | 0..1 — * | created | Aggregation ◇ | `created_by` |
| A8 | Class | ClassEnrollment | 1 — * | contains | **Composition ◆** | Enrollment link rows |
| A9 | Profile | ClassEnrollment | 1 — * | enrolledIn | Association | Student side; role = student |
| A10 | Game | GameLevel | 1 — * | has | **Composition ◆** | Ordered levels |
| A11 | Game | GameSession | 1 — * | playedAs | Association | |
| A12 | GameLevel | GameSession | 0..1 — * | playedAt | Aggregation ◇ | Optional level |
| A13 | Profile | GameSession | 1 — * | plays | Association | Student player |
| A14 | Profile | GameLevelProgress | 1 — * | tracks | Association | Composite PK `(userId, gameLevelId)` |
| A15 | GameLevel | GameLevelProgress | 1 — * | progressOf | Association | |
| A16 | Class | LiveQuizSession | 1 — * | hosts | **Composition ◆** | Session scoped to class |
| A17 | QuizTopic | LiveQuizSession | 1 — * | usedIn | Association | `RESTRICT` on delete |
| A18 | Profile | LiveQuizSession | 1 — * | hostsQuiz | Association | Host teacher |
| A19 | LiveQuizSession | LiveQuizParticipant | 1 — * | has | **Composition ◆** | |
| A20 | Profile | LiveQuizParticipant | 1 — * | participates | Association | Student participant |

**Derived business rules (constraints, not separate classes):**

- `Class.teacher` must be a `Profile` with `role = teacher` and same `tenantId`.
- `ClassEnrollment.student` must be a `Profile` with `role = student` and same tenant as class.
- `PendingUser.email` is unique until activated into `AuthUser` + `Profile`.

---

## 5. Mermaid class diagram

Use in [Mermaid Live](https://mermaid.live). For strict UML composition, prefer PlantUML (§6).

```mermaid
classDiagram
  direction TB

  class UserRole {
    <<enumeration>>
    super_admin
    tenant_admin
    teacher
    student
  }

  class GamePlayMode {
    <<enumeration>>
    solo
    live
    cooperative
  }

  class AuthUser {
    <<external>>
    +UUID id
    +String email
  }

  class Tenant {
    +UUID id
    +String name
    +String slug
    +String region
    +DateTime createdAt
    +DateTime updatedAt
  }

  class Profile {
    +UUID id
    +String email
    +String fullName
    +UserRole role
    +UUID tenantId
    +String avatarUrl
    +AppLocale preferredLocale
    +DateTime createdAt
    +DateTime updatedAt
  }

  class PendingUser {
    +UUID id
    +String email
    +String fullName
    +UserRole role
    +UUID tenantId
    +String passwordHash
    +UUID createdById
    +DateTime createdAt
  }

  class Class {
    +UUID id
    +UUID tenantId
    +String name
    +String description
    +UUID teacherId
    +UUID createdById
    +DateTime createdAt
    +DateTime updatedAt
  }

  class ClassEnrollment {
    +UUID id
    +UUID classId
    +UUID studentId
    +DateTime enrolledAt
  }

  class Game {
    +UUID id
    +String slug
    +String title
    +GamePlayMode playMode
    +Boolean isActive
    +JSON config
  }

  class GameLevel {
    +UUID id
    +UUID gameId
    +Integer sortOrder
    +String title
    +JSON config
    +Integer baseXp
  }

  class GameSession {
    +UUID id
    +UUID gameId
    +UUID gameLevelId
    +UUID userId
    +GameSessionStatus status
    +Integer score
    +Integer xpEarned
    +DateTime startedAt
    +DateTime endedAt
  }

  class GameLevelProgress {
    +UUID userId
    +UUID gameLevelId
    +Integer bestScore
    +Boolean completed
    +Integer attempts
  }

  class QuizTopic {
    +UUID id
    +String slug
    +String title
    +QuizCategory category
    +JSON questions
    +Integer questionCount
  }

  class LiveQuizSession {
    +UUID id
    +UUID classId
    +UUID topicId
    +UUID hostTeacherId
    +LiveQuizStatus status
    +String joinCode
    +Boolean allowOffline
  }

  class LiveQuizParticipant {
    +UUID id
    +UUID sessionId
    +UUID studentId
    +Integer score
    +JSON answers
    +Integer offlineScore
  }

  AuthUser "1" --> "0..1" Profile : authenticates
  Tenant "1" --> "*" Profile : employs
  Tenant "1" --> "*" PendingUser : provisions
  Tenant "1" *-- "*" Class : owns
  Profile "0..1" --> "*" Class : teaches
  Profile "1" --> "*" ClassEnrollment : enrolledIn
  Class "1" *-- "*" ClassEnrollment : contains
  Profile "1" --> "*" PendingUser : created
  Game "1" *-- "*" GameLevel : has
  Game "1" --> "*" GameSession : playedAs
  GameLevel "0..1" --> "*" GameSession : playedAt
  Profile "1" --> "*" GameSession : plays
  Profile "1" --> "*" GameLevelProgress : tracks
  GameLevel "1" --> "*" GameLevelProgress : progressOf
  Class "1" *-- "*" LiveQuizSession : hosts
  QuizTopic "1" --> "*" LiveQuizSession : usedIn
  Profile "1" --> "*" LiveQuizSession : hostsQuiz
  LiveQuizSession "1" *-- "*" LiveQuizParticipant : has
  Profile "1" --> "*" LiveQuizParticipant : participates
  Profile --> UserRole : role
  Game --> GamePlayMode : playMode
```

---

## 6. PlantUML (strict UML)

Copy into [PlantUML](https://www.plantuml.com/plantuml) or StarUML import.

```plantuml
@startuml LearnSphere_Core_Domain

skinparam classAttributeIconSize 0
skinparam linetype ortho

enum UserRole {
  super_admin
  tenant_admin
  teacher
  student
}

enum GamePlayMode {
  solo
  live
  cooperative
}

enum LiveQuizStatus {
  lobby
  live
  ended
}

enum QuizCategory {
  robotics
  math
  chess
}

enum GameSessionStatus {
  active
  completed
  abandoned
}

enum AppLocale {
  en
  fr
  ar
}

class AuthUser <<external>> {
  +id : UUID
  +email : String
}

class Tenant {
  +id : UUID
  +name : String
  +slug : String
  +region : String
  +createdAt : DateTime
  +updatedAt : DateTime
}

class Profile {
  +id : UUID
  +email : String
  +fullName : String
  +role : UserRole
  +tenantId : UUID
  +avatarUrl : String
  +preferredLocale : AppLocale
  +createdAt : DateTime
  +updatedAt : DateTime
}

class PendingUser {
  +id : UUID
  +email : String
  +fullName : String
  +role : UserRole
  +tenantId : UUID
  +passwordHash : String
  +createdById : UUID
  +createdAt : DateTime
}

class Class {
  +id : UUID
  +tenantId : UUID
  +name : String
  +description : String
  +teacherId : UUID
  +createdById : UUID
  +createdAt : DateTime
  +updatedAt : DateTime
}

class ClassEnrollment {
  +id : UUID
  +classId : UUID
  +studentId : UUID
  +enrolledAt : DateTime
}

class Game {
  +id : UUID
  +slug : String
  +title : String
  +playMode : GamePlayMode
  +iconKey : String
  +isActive : Boolean
  +sortOrder : Integer
  +config : JSON
  +createdAt : DateTime
}

class GameLevel {
  +id : UUID
  +gameId : UUID
  +sortOrder : Integer
  +title : String
  +config : JSON
  +baseXp : Integer
  +minPlayerLevel : Integer
  +isActive : Boolean
}

class GameSession {
  +id : UUID
  +gameId : UUID
  +gameLevelId : UUID
  +userId : UUID
  +playMode : GamePlayMode
  +status : GameSessionStatus
  +score : Integer
  +xpEarned : Integer
  +startedAt : DateTime
  +endedAt : DateTime
}

class GameLevelProgress {
  +userId : UUID
  +gameLevelId : UUID
  +bestScore : Integer
  +completed : Boolean
  +attempts : Integer
  +lastPlayedAt : DateTime
}

class QuizTopic {
  +id : UUID
  +slug : String
  +title : String
  +category : QuizCategory
  +questions : JSON
  +questionCount : Integer
  +questionDurationSec : Integer
}

class LiveQuizSession {
  +id : UUID
  +classId : UUID
  +topicId : UUID
  +hostTeacherId : UUID
  +status : LiveQuizStatus
  +joinCode : String
  +allowOffline : Boolean
  +currentQuestionIndex : Integer
}

class LiveQuizParticipant {
  +id : UUID
  +sessionId : UUID
  +studentId : UUID
  +score : Integer
  +answers : JSON
  +offlineScore : Integer
}

AuthUser "1" -- "0..1" Profile : authenticates >

Tenant "1" o-- "*" Profile : employs
Tenant "1" o-- "*" PendingUser
Tenant "1" *-- "*" Class : owns

Profile "0..1" o-- "*" Class : teaches
Profile "1" o-- "*" PendingUser : created
Profile "1" -- "*" ClassEnrollment
Profile "1" -- "*" GameSession : plays
Profile "1" -- "*" GameLevelProgress
Profile "1" -- "*" LiveQuizSession : hosts
Profile "1" -- "*" LiveQuizParticipant

Class "1" *-- "*" ClassEnrollment
Class "1" *-- "*" LiveQuizSession

Game "1" *-- "*" GameLevel
Game "1" -- "*" GameSession

GameLevel "0..1" -- "*" GameSession
GameLevel "1" -- "*" GameLevelProgress

QuizTopic "1" -- "*" LiveQuizSession

LiveQuizSession "1" *-- "*" LiveQuizParticipant

@enduml
```

---

## 7. Logical packages (for large diagrams)

Split into **4 subsystems** when presenting on slides:

```text
┌─────────────────────┐     ┌─────────────────────┐
│  Identity & Access  │     │  School Organization │
│  AuthUser           │     │  Tenant              │
│  Profile            │     │  Class               │
│  PendingUser        │     │  ClassEnrollment     │
│  UserRole           │     │                      │
└─────────────────────┘     └─────────────────────┘

┌─────────────────────┐     ┌─────────────────────┐
│  Mind Games         │     │  Live Quiz           │
│  Game               │     │  QuizTopic           │
│  GameLevel          │     │  LiveQuizSession     │
│  GameSession        │     │  LiveQuizParticipant │
│  GameLevelProgress  │     │                      │
│  GamePlayMode       │     │  LiveQuizStatus      │
└─────────────────────┘     └─────────────────────┘
```

---

## 8. Excluded tables (do not draw)

| Table | Reason |
|-------|--------|
| `player_stats` | Aggregated **stats** (XP/level denormalized) |
| `xp_level_thresholds` | Lookup curve for stats (optional slide footnote only) |
| `stroop_flex_attempt_history` | Per-play **history** / analytics |
| `spatial_rotation_attempt_history` | Same |
| `algo_bot_attempt_history` | Same |
| `sensor_sync_attempt_history` | Same |
| `code_stack_attempt_history` | Same |

**Optional note on diagram:** `GameSession` is the operational play record; detailed analytics are stored in `*_attempt_history` (out of scope).

---

## 9. Entity count summary

| Type | Count |
|------|------:|
| Entity classes | **14** |
| Enumerations | **6** |
| External class (`AuthUser`) | **1** |
| Associations | **20** |

*Source: `supabase/migrations/001_profiles.sql`, `005_pending_users.sql`, `007_classes.sql`, `010_games_learning.sql`, `015_live_quiz.sql`, `013_stroop_i18n.sql`.*
