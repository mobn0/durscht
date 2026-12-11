# durscht

Eine Hybrid-App (Android + PWA), die dich ans Trinken erinnert. Getränke erfassen, Tagesziel erreichen, Verlauf und Statistik anschauen und in der Rangliste sehen, wer am meisten trinkt.

Projektarbeit ÜK Modul 335 – Mobile-Applikation realisieren.

## Funktionen

- **Login / Registrieren**: Konto mit E-Mail, Passwort und Benutzername (Supabase Auth)
- **Heute**: Fortschritt zum Tagesziel, Schnell-Erfassung (250 / 330 / 500 ml oder eigene Menge, z.B. 594 ml), Getränke von heute
- **Verlauf**: alle Getränke nach Tag gruppiert, bearbeiten und löschen (wischen)
- **Rangliste**: wer hat heute / diese Woche / diesen Monat am meisten getrunken (nur Wasser oder alle Getränke)
- **Statistik**: Balkendiagramm 7 / 30 Tage, Durchschnitt, Serie, Verteilung nach Getränk
- **Einstellungen**: Konto (Benutzername ändern, Abmelden), Tagesziel, Erinnerungen, Dark-Mode (System / Hell / Dunkel)
- **Getränk erfassen / bearbeiten**: Art, Menge, Zeit, Notiz und Foto

### Geräteschnittstellen

| Schnittstelle | Plugin | Verwendung |
| --- | --- | --- |
| Kamera | `@capacitor/camera` | Foto vom Getränk aufnehmen oder aus der Galerie wählen |
| Verbindung | `@capacitor/network` | Online/Offline-Anzeige, Sync sobald wieder online |
| Benachrichtigungen | `@capacitor/local-notifications` | Trink-Erinnerungen und Meldung wenn das Ziel erreicht ist |
| Lokale Speicherung | `@capacitor/preferences` | Login-Session, Einstellungen, Offline-Cache und Warteschlange für Änderungen |

## Technologien

- Ionic 9 / Angular 22
- Capacitor 9
- Supabase (Auth, Postgres-Datenbank, Storage für Fotos)

## Voraussetzungen

- Node.js und npm
- Ionic CLI: `npm i -g @ionic/cli`
- Android Studio (mit Android SDK, JDK ist dabei)
- Ein Supabase-Projekt

## Installation

```bash
git clone <repo-url> durscht
cd durscht
npm install
```

### Supabase einrichten

1. Neues Projekt auf [supabase.com](https://supabase.com) erstellen
2. Im SQL-Editor den Inhalt von [`supabase/schema.sql`](supabase/schema.sql) ausführen. Das erstellt die Tabellen `drink_types`, `profiles` und `drinks`, die Funktionen für Registrierung und Rangliste, die Row Level Security Policies und den Storage-Bucket `drink-photos`.
3. Unter *Authentication → Sign In / Providers → Email* die Option **Confirm email** ausschalten. Sonst muss jede neue E-Mail-Adresse zuerst bestätigt werden (und der Standard-Mailer von Supabase verschickt nur an Mitglieder des eigenen Teams).
4. Unter *Project Settings → API Keys* die Projekt-URL und den **Publishable Key** kopieren
5. Beide Werte in `src/environments/environment.ts` und `src/environments/environment.prod.ts` eintragen:

```typescript
export const environment = {
  production: false,
  supabaseUrl: 'https://<projekt>.supabase.co',
  supabaseKey: 'sb_publishable_...',
};
```

## Starten im Browser

```bash
ionic serve
```

oder `npm start` (läuft dann auf http://localhost:4200).

## Android

```bash
ionic build
npx cap sync android
npx cap open android
```

In Android Studio den Emulator starten und auf *Run* klicken.

Mit Live-Reload im Emulator:

```bash
ionic cap run android -l --external
```

### APK erstellen

1. `ionic build` und `npx cap sync android`
2. In Android Studio: *Build → Generate Signed App Bundle / APK → APK*
3. Keystore erstellen oder auswählen, *release* wählen
4. Die APK liegt danach in `android/app/release/`

### Icons und Splashscreen

Die Quelldateien liegen in `resources/`. Neu generieren mit:

```bash
npx capacitor-assets generate --android
```

## PWA

```bash
ionic build
```

Der Ordner `www/` kann auf einen beliebigen Webserver (HTTPS) geladen werden. Der Service Worker ist nur im Production-Build aktiv.

## Datenbank

**drink_types** – Getränkearten (Wasser, Tee, Kaffee, …)

| Feld | Typ |
| --- | --- |
| id | bigint, PK |
| name | text |
| icon | text (Ionicons-Name) |
| color | text |
| sort | integer |

**profiles** – ein Profil pro Benutzer (wird beim Registrieren per Trigger erstellt)

| Feld | Typ |
| --- | --- |
| id | uuid, PK, FK → auth.users.id |
| username | text (2–24 Zeichen, eindeutig) |
| created_at | timestamptz |

**drinks** – erfasste Getränke

| Feld | Typ |
| --- | --- |
| id | uuid, PK |
| created_at | timestamptz |
| user_id | uuid, FK → auth.users.id |
| type_id | bigint, FK → drink_types.id |
| amount_ml | integer (1–5000) |
| drunk_at | timestamptz |
| note | text, optional |
| photo_url | text, optional |

Die Benutzer selbst verwaltet Supabase Auth (`auth.users`). Die RLS-Policies erlauben nur Zugriff auf die eigenen Getränke und das eigene Profil.

**Funktionen**

| Funktion | Wer darf sie aufrufen | Zweck |
| --- | --- | --- |
| `username_available(name)` | nicht angemeldet | prüft beim Registrieren, ob der Benutzername noch frei ist |
| `leaderboard(since, water_only)` | angemeldet | Summe pro Benutzer ab einem Datum, gibt nur Benutzername und Total zurück, keine einzelnen Getränke |
| `handle_new_user()` | Trigger auf `auth.users` | erstellt das Profil mit dem Benutzernamen aus der Registrierung |

Fotos werden im Bucket `drink-photos` in einem Ordner pro Benutzer (`<user-id>/…`) gespeichert.

## Projektstruktur

```
src/app/
├── components/     # drink-item, progress-ring
├── guards/         # auth guard (Login nötig / nur ohne Login)
├── models/         # Drink, DrinkType, LeaderboardEntry
├── pages/          # login, heute, verlauf, rangliste, statistik, einstellungen, drink-form
├── services/       # supabase, auth, drink (inkl. offline sync), leaderboard, photo, network, reminder, settings, theme
├── tabs/
└── utils/
supabase/schema.sql
resources/          # Icon und Splashscreen
```
