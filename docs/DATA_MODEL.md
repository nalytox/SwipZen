# Modelo de datos

La fuente de verdad es `apps/api/prisma/schema.prisma` (Prisma 7, D-013), junto con sus migraciones en `apps/api/prisma/migrations/`. Este diagrama sale de ese schema tal como quedó con D-028. Quien cambie el schema actualiza este archivo en el mismo `chore(shared)`.

Las tablas van en snake_case plural y las columnas en snake_case. Todas usan ids `uuid` y tienen `created_at` y `updated_at`, y cada clave foránea tiene su índice. Son las 16 tablas de la sección 6 de la propuesta, sin `conversations` ni `messages`, que quedan para la Etapa 5.

## Diagrama

```mermaid
erDiagram
    users {
        uuid id PK
        string email UK
        string password_hash
        Role role
        datetime created_at
        datetime updated_at
    }
    refresh_tokens {
        uuid id PK
        uuid user_id FK
        string token_hash
        datetime expires_at
        datetime revoked_at "opcional"
        datetime created_at
        datetime updated_at
    }
    password_reset_tokens {
        uuid id PK
        uuid user_id FK
        string token_hash
        datetime expires_at
        datetime used_at "opcional"
        datetime created_at
        datetime updated_at
    }
    files {
        uuid id PK
        uuid owner_user_id FK
        FileKind kind
        string storage_key UK
        string mime
        int size
        string original_name
        datetime created_at
        datetime updated_at
    }
    candidate_profiles {
        uuid id PK
        uuid user_id FK, UK
        string first_name
        string last_name
        string phone "opcional"
        string city "opcional"
        string region "opcional"
        string country "opcional"
        char comuna_code "opcional"
        string profession "opcional"
        string area_of_interest "opcional"
        string_list skills
        text bio "opcional"
        uuid photo_file_id FK, UK "opcional"
        datetime created_at
        datetime updated_at
    }
    candidate_experiences {
        uuid id PK
        uuid candidate_id FK
        string company
        string position
        date start_date
        date end_date "opcional"
        text description "opcional"
        datetime created_at
        datetime updated_at
    }
    candidate_educations {
        uuid id PK
        uuid candidate_id FK
        string institution
        string degree
        string field "opcional"
        date start_date
        date end_date "opcional"
        datetime created_at
        datetime updated_at
    }
    resumes {
        uuid id PK
        uuid candidate_id FK
        uuid file_id FK, UK
        bool is_current
        datetime created_at
        datetime updated_at
    }
    employer_profiles {
        uuid id PK
        uuid user_id FK, UK
        string company_name
        text description "opcional"
        string city "opcional"
        string country "opcional"
        string contact_email "opcional"
        string phone "opcional"
        string website "opcional"
        uuid logo_file_id FK, UK "opcional"
        uuid image_file_id FK, UK "opcional"
        ImageShape image_shape "opcional"
        datetime created_at
        datetime updated_at
    }
    job_offers {
        uuid id PK
        uuid employer_id FK
        string title
        string company_name
        string location
        char comuna_code "opcional"
        Modality modality
        string contract_type
        string work_schedule "opcional"
        string experience_level "opcional"
        string education_level "opcional"
        string language "opcional"
        bool is_inclusive
        int salary_min "opcional"
        int salary_max "opcional"
        char salary_currency "opcional"
        string category
        text summary
        text section_experience
        text section_profile
        text section_responsibilities
        text section_benefits "opcional"
        uuid image_file_id FK, UK "opcional"
        JobStatus status
        datetime published_at "opcional"
        datetime deleted_at "opcional"
        datetime created_at
        datetime updated_at
    }
    job_questions {
        uuid id PK
        uuid job_offer_id FK
        string text
        int position
        bool is_required
        datetime created_at
        datetime updated_at
    }
    job_swipes {
        uuid id PK
        uuid candidate_id FK
        uuid job_offer_id FK
        SwipeDirection direction
        datetime created_at
        datetime updated_at
    }
    applications {
        uuid id PK
        uuid candidate_id FK
        uuid job_offer_id FK
        uuid resume_id FK
        text cover_letter "opcional"
        ApplicationStatus status
        datetime submitted_at
        datetime decided_at "opcional"
        datetime created_at
        datetime updated_at
    }
    application_answers {
        uuid id PK
        uuid application_id FK
        uuid question_id FK
        string question_text
        bool answer
        datetime created_at
        datetime updated_at
    }
    application_reviews {
        uuid id PK
        uuid application_id FK, UK
        uuid employer_id FK
        ReviewDecision decision
        datetime created_at
        datetime updated_at
    }
    matches {
        uuid id PK
        uuid application_id FK, UK
        uuid candidate_id FK
        uuid employer_id FK
        uuid job_offer_id FK
        datetime created_at
        datetime updated_at
    }
    users ||--o{ refresh_tokens : "user_id"
    users ||--o{ password_reset_tokens : "user_id"
    users ||--o{ files : "owner_user_id"
    users ||--o| candidate_profiles : "user_id"
    files |o--o| candidate_profiles : "photo_file_id"
    candidate_profiles ||--o{ candidate_experiences : "candidate_id"
    candidate_profiles ||--o{ candidate_educations : "candidate_id"
    candidate_profiles ||--o{ resumes : "candidate_id"
    files ||--o| resumes : "file_id"
    users ||--o| employer_profiles : "user_id"
    files |o--o| employer_profiles : "logo_file_id"
    files |o--o| employer_profiles : "image_file_id"
    employer_profiles ||--o{ job_offers : "employer_id"
    files |o--o| job_offers : "image_file_id"
    job_offers ||--o{ job_questions : "job_offer_id"
    candidate_profiles ||--o{ job_swipes : "candidate_id"
    job_offers ||--o{ job_swipes : "job_offer_id"
    candidate_profiles ||--o{ applications : "candidate_id"
    job_offers ||--o{ applications : "job_offer_id"
    resumes ||--o{ applications : "resume_id"
    applications ||--o{ application_answers : "application_id"
    job_questions ||--o{ application_answers : "question_id"
    applications ||--o| application_reviews : "application_id"
    employer_profiles ||--o{ application_reviews : "employer_id"
    applications ||--o| matches : "application_id"
    candidate_profiles ||--o{ matches : "candidate_id"
    employer_profiles ||--o{ matches : "employer_id"
    job_offers ||--o{ matches : "job_offer_id"
```

## Reglas que el diagrama no muestra

- **Únicos compuestos:** `job_questions (job_offer_id, position)`, `job_swipes (candidate_id, job_offer_id)`, `applications (candidate_id, job_offer_id)` y `application_answers (application_id, question_id)`.
- **Mazo de ofertas:** índice `job_offers (status, published_at)`.
- **Un CV vigente por candidato:** índice único parcial `resumes_one_current_per_candidate` sobre `resumes (candidate_id) WHERE is_current`.
- **Matches (D-001):** el trigger de restricción diferido `matches_require_match_status` exige que la postulación esté en `MATCH` al confirmar la transacción. Si no lo está, la transacción falla con el código 23514.
- **Imagen de la empresa (D-028):** el `CHECK` `employer_profiles_image_pair` exige que `image_file_id` e `image_shape` vengan las dos o ninguna.
- **Listas en español (D-025, D-028):** `category`, `contract_type`, `work_schedule`, `experience_level`, `education_level` y `language` guardan el texto de su lista, y `comuna_code`, el código oficial de `COMUNAS`. Las listas están en `@swipzen/shared/common` y las valida la API, no la base.
- **Borrado:** en cascada desde `users` a perfiles y tokens, desde `candidate_profiles` a experiencias, formación, CVs y swipes, desde `job_offers` a preguntas y swipes, y desde `applications` a respuestas y evaluación. Las demás claves foráneas usan Restrict. Por eso no se puede borrar un perfil o una oferta con postulaciones o matches, ni un archivo en uso, ni un usuario dueño de archivos.

## Enums

Tienen los mismos nombres y valores que en `@swipzen/shared/common`.

| Enum | Valores |
|---|---|
| `Role` | `CANDIDATE`, `EMPLOYER` |
| `ApplicationStatus` | `PENDING`, `REJECTED`, `ACCEPTED`, `WITHDRAWN`, `MATCH` (transiciones en C-01) |
| `JobStatus` | `DRAFT`, `ACTIVE`, `PAUSED`, `CLOSED` |
| `Modality` | `ONSITE`, `HYBRID`, `REMOTE` |
| `SwipeDirection` | `LEFT`, `RIGHT` |
| `FileKind` | `CV`, `PHOTO`, `LOGO`, `COMPANY_IMAGE`, `JOB_IMAGE` |
| `ImageShape` | `WIDE` (3 a 1), `SQUARE` (1 a 1) |
| `ReviewDecision` | `ACCEPT`, `REJECT` |
