# DATABASE_SCHEMA.md

## Normalized Entities (IndexedDB v1 & PostgreSQL/Supabase Target)

Every record includes `id` (UUID), `userId`, `createdAt`, `updatedAt`, and optional `deletedAt` (soft delete) to maintain user isolation, referential integrity, and deterministic sync.

### Core Identity & Settings
- `users`: `{ id, name, email, phone, country, city, timezone, currency, profession, extraProfessions, authMethod, isDemo, createdAt, updatedAt }`
- `user_preferences`: `{ id, userId, language, interfaceMode, theme, autonomyLevel, automationPaused, quietHoursStart, quietHoursEnd, lockScreenPrivacy, onboardingCompleted, cardOrder, hiddenCards }`
- `assistant_profiles`: `{ id, userId, name, voice, voiceSpeed, dialect, style, addressForm, userAddressName }`
- `accessibility_preferences`: `{ id, userId, mode, highContrast, largeTextScale, fullVoice, reducedMotion, screenReaderAnnouncements, hapticFeedback }`
- `user_modules`: `{ id, userId, moduleId, enabled, notificationLevel, soundEnabled, vibrationEnabled }`

### Family, Pets & Contacts
- `family_members`: `{ id, userId, name, relation, birthDate, notes, schoolSchedule, emergencyContact }`
- `pets`: `{ id, userId, name, species, breed, birthDate, vetName, vetPhone, feedingSchedule, carePreferences, foodStockDays }`
- `contacts`: `{ id, userId, name, relation, phone, email, channel, memoryNotes }`

### Organization, Action Center & Calendar
- `tasks`: `{ id, userId, title, category, domain, status, priority, dueDate, dueTime, relatedEntityType, relatedEntityId, source, reminderConfig }`
- `reminders`: `{ id, userId, title, moduleId, dueAt, recurrence, priority, status, snoozedUntil, relatedPersonOrPet }`
- `calendar_events`: `{ id, userId, title, startAt, endAt, category, location, isFridayPrayerBlock, relatedEntityId, notes }`
- `availability_rules`: `{ id, userId, fridayPrayerBlockEnabled, fridayPrayerTime, workStart, workEnd }`
- `commitments`, `follow_ups`, `projects`, `goals`, `habits`

### Personal Finance
- `accounts`: `{ id, userId, name, type, balance, currency }`
- `transactions`: `{ id, userId, type ('income'|'expense'|'transfer'), amount, currency, category, description, accountId, toAccountId, date, relatedPersonOrPet }` — *Transfers never count as income.*
- `budgets`: `{ id, userId, category, monthlyLimit, currency, monthKey }`
- `savings_goals`, `bills`, `subscriptions`

### Daily Life, Health, Mobility, Travel & Documents
- `medications`: `{ id, userId, name, dosage, scheduleTimes, stockCount, lowStockThreshold, prescriber, notes }`
- `medication_confirmations`: `{ id, userId, medicationId, scheduledAt, confirmedAt, status }`
- `health_records`, `vaccination_records`
- `vehicles`, `maintenance_records`, `repair_records`
- `trips`, `bookings`, `reading_records`, `workout_plans`
- `documents`, `document_versions`

### AI, Trust, Notifications, Sync & Billing
- `assistant_conversations`, `assistant_memories`, `agent_actions`, `approval_requests`
- `notification_preferences`, `notification_events`
- `audit_logs`, `consent_records`, `sync_queue`
- `country_packs`, `external_data_sources`, `usage_records`, `billing_entitlements`
