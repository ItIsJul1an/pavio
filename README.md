# Pavio

## Idee

### Problem

Autofahrer:innen – sei es als Pendler:in, Anwohner:in, Lieferdienst oder Tourist:in – stehen immer wieder vor demselben
Problem: Baustellen und Straßensperrungen sowie unzureichende und schlecht beschriftete Beschilderungen, die man schon
bei niedriger Geschwindigkeit kaum noch lesen kann. Zusätzlich weiß man besonders im Sommer oft nicht, ob und wann eine
Strecke wegen einer Baustelle gesperrt ist.

- Google Maps trägt Sperren zwar ein, ist damit aber oft zeitlich verzogen besonders auch was die Aufhebung von Sperren
  betrifft, oder fokussiert sich zu sehr auf Großstadtbaustellen
- Behörden-Apps wie die ASFINAG sind begrenzt auf Autobahnen
- Niemand zeigt Sperren vorausschauend

### Lösung

Eine App, die nicht nur Baustellen, sondern alle temporären Wegsperren in Oberösterreich zentral sichtbar macht - von
der städtischen Großbaustelle über das Dorffest bis zum Bauernmarkt. Sie kombiniert öffentliche Behördendaten (EVIS.AT
Verkehrsdaten) mit von Gemeinden gepflegten lokale Ereignissen und zeigt somit User:innen, wo eine Sperre sie betrifft (
mit dem Auto) und wann sie wieder verschwindet.
Die öffentlichen Behördendaten haben wir mithilfe einer Registrierung bei der Website EVIS.at erhalten, die uns
Einkünfte über alle Bundesländer gegeben und die Daten (bestehend aus geplanten Baustellen / Ereignisse und ungeplanten
Ereignissen) mithilfe des GeoJSON Formats zur Verfügung gestellt haben. Allerdings haben wir uns in diesem Projekt auf
die Daten (geplante Ereignisse) von Oberösterreich fokussiert.

**USP**

- Viele verschiedene Arten von Sperren werden dargestellt, nicht nur Baustellen
- Vorausplanung mit der Zeitübersicht möglich für den User / die Userin
- Two-Sided-Platform - Die Gemeinde pflegt die Eingaben für lokale Bürger:innen
- Persönliche Routen-Alerts / In-App-Notification sorgen dafür, dass der User / die Userin direkt informiert wird,
  sobald sich Sperren auf der eigenen erstellten Route befinden

### Anwendungsdomäne und Zielgruppe

**Bürger und Bürgerinnen (Standard-App-Konsumenten)**

- Pendler*innen mit Stamm-Strecken
- Lokale Geschäfte und Lieferdienste
- Touristen
- Personen, die Navigationssysteme nutzen und Auto fahren

**Gemeinden (Dashboard Nutzer*innen)**

- Gemeindemitarbeitende (Bauamt, Veranstaltungskoordination, Verwaltung)
- Mittelgroße bis kleine Gemeinden

### Kernfunktionalitäten und Features

**React Native Expo App**

Die Kernfunktionen der App teilen sich wie folgt auf:

- Eine Kartenansicht mit Map-Marker, die die aktuellen Sperren markieren, sowie eine Start- und Zieleingabe, um eine
  Route einzugeben
- Eine Zeitansicht, die durch Filterung verschiedene Sperreninfos anzeigt: Zukünftige Sperren, Aktuelle Sperren, Meine
  Routen (Sperren auf den gespeicherten Routen des Users / der Userin) und Baustellen
- Eine Routenansicht, bei der sich der User oder die Userin ihre selbsterstellten Routen ansehen und bearbeiten kann
- Ein Profilscreen, bei dem man sehen kann mit welcher E-mail man angemeldet ist, sich abmelden kann und seinen Account
  löschen kann
- Share-Funktion zum Teilen von Sperren – egal ob eine Blockade auf der eigenen gespeicherten Route liegt oder eine
  beliebige Sperre auf der Karte, diese kann einfach mit anderen geteilt werden

**Dashboard**

Die Kernfunktionen des Dashboards teilen sich wie folgt auf:

- Eine Übersichtsseite mit Kennzahlen (aktive Sperren, geplante Sperren, Events diese Woche, Gefahren & Hinweise) sowie
  einer Auflistung der aktuellen Einträge der Gemeinde
- Eine Sperren-Verwaltung, die alle Einträge der Gemeinde tabellarisch mit Titel, Ort, Typ, Zeitraum und Status anzeigt
  und das Durchsuchen sowie Filtern nach Status und Typ erlaubt; einzelne Sperren können bearbeitet, gelöscht und im
  Detail (inkl. Lage auf der Karte) angesehen werden
- Eine Eingabemaske für neue Sperren, bei der die Gemeinde den Ort auf der Karte als Punkt, Straßenstück (Linie) oder
  Fläche (Polygon) markiert, Details wie Titel, Typ, Zeitraum, Beschreibung und betroffene Verkehrsmodi erfasst,
  optional Fotos hochlädt und optional eine verifizierte Umfahrungsempfehlung als offizielle Alternative hinterlegt
- Ein Einstellungsbereich, in dem die Gemeinde ihre Stammdaten (Name, Bezirk, PLZ) einsieht und Kontakt-E-Mail sowie
  zuständige Abteilung pflegen kann

## Architektur

Pavio ist eine Client-App mit Firebase als Backend-as-a-Service aufgebaut.

### Client (React Native / Expo)

Der komplette Funktionsumfang läuft am Client:

- **Expo Router** übernimmt Navigation (Tab- und Auth-Gruppen via `(tabs)` und `(auth)`)
- Die gesamte Logik (Sperren-Filterung, Routen-Matching, Geospatial-Berechnung) läuft direkt in der App
- State-Management über React Hook/Context

### Backend (Firebase - BaaS)

- **Firebase Auth** für Login/Registrierung
- **Firestore** als Datenbank mit den Collections `closures`, `user_routes`, `municipality` und `user_route_matches`
- **Firebase Storage** für die Speicherung von Bildern zu Sperren – Fotos werden vor dem Upload clientseitig
  komprimiert, um Speicherplatz und Ladezeiten zu optimieren
- Der Client spricht Firestore direkt an (über Security Rules)

### Datenimport

- Die Rohdaten (GeoJSON) kommen von *EVIS.AT* und enthalten geplante Sperren/Ereignisse in OÖ
- Ein einmaliges Node-**Seed-Script** lädt diese Daten in Firestore

### Geospatial-Logik

- **getClosuresAffectingRoute** prüft, ob eine Route von einer Sperre betroffen ist
- Performance-Optimierung über Bounding-Box-Vorfilterung (anhand der Route) mit Buffer, danach je nach Sperrentyp
  entweder exakte Polygon-Intersection oder Abstandsmessung zum Sperrenpunkt

### Maps & Location

- **react-native-maps** (Google Maps SDK) für die Kartendarstellung
- **Google Places API** für die Adress-Eingabe/Autocomplete bei der Routenerstellung
- **Google Directions API** für alternative Routenvorschläge bei Sperren auf der eigenen Route
- **expo-location** als Device API für den GPS-Standort, inkl. Permission-Flow

### Sonstiges

- **AsyncStorage** für lokale Persistenz (OnBoarding-Status, Region-Cache)
- Eigenes Theming-System (wird von Betriebssystem gelesen, Dark / Light Mode)

### APIs

- **Google Places API** – Adress-Autocomplete bei der Routenerstellung (Start/Ziel eingeben)
- **Google Maps SDK** – Kartendarstellung (Basis für react-native-maps)
- **Google Directions API** – Berechnung der alternativen Route bei Sperren auf der eigenen Strecke

### Libraries / Frameworks

- **Expo** (`expo`, `expo-router`, `expo-constants`, `expo-font`, `expo-linking`, `expo-sharing`, `expo-splash-screen`,
  `expo-status-bar`)
- **Firebase** (`firebase`) – Auth, Firestore
- **Turf.js** (`@turf/turf`) – Geospatial-Berechnungen (Bounding-Box-Filter, Polygon-Intersection, Distanzmessung)
- **react-native-maps** – Kartendarstellung
- **react-native-map-clustering** – Cluster-Darstellung von Markern auf der Karte
- **react-native-google-places-autocomplete** – Anbindung der Google Places API
- **expo-location** – Device API für GPS-Standort
- **expo-notifications** – Device API für lokale Notifications
- **@react-native-async-storage/async-storage** – lokale Persistenz (Onboarding-Status, Region-Cache)
- **date-fns** – Datumsformatierung
- **lottie-react-native** – Animationen
- **lucide-react-native** – Icon-Set

**Nur für Tooling/Seed-Script (nicht Teil der eigentlichen App):**

- **firebase-admin** – Admin-Zugriff auf Firestore fürs Seed-Script
- **ngeohash** – wandelt Koordinaten in einen Geohash-String um (kompakte Repräsentation eines geografischen Bereichs),
  damit Sperren in Firestore später effizienter nach Nähe gefiltert werden können

## Installation

**Voraussetzungen**

- Node.js >= 20.19.4
- npm
- Expo Go App (für die Mobile App)
- Ein moderner Browser (für das Dashboard)
- Ein Firebase Projekt mit Firestore, Auth und Storage
- Ein Google API Key mit aktivierter Maps SDK / Maps JavaScript API, Places API und Directions API (idealerweise alle
  Schnittstellen unter einem Key)

Mobile App und Dashboard greifen auf **dasselbe** Firebase-Projekt zu. Das Repository wird daher nur einmal geklont:

```bash
git clone https://github.com/ItIsJul1an/pavio.git
cd pavio
```

### Mobile App (React Native / Expo)

```bash
cd mobile/pavio

# Dependencies installieren
npm install
```

**Umgebungsvariablen:**
Im Projektordner `mobile/pavio` eine `.env` Datei anlegen & mit den Informationen aus Firebase anreichern:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=
```

### Dashboard (React / Vite)

```bash
# Vom Repository-Root aus
cd dashboard

# Dependencies installieren
npm install
```

**Umgebungsvariablen:**
Im Projektordner `dashboard` eine `.env` Datei anlegen & mit den Informationen aus Firebase anreichern. Vite liest
ausschließlich Variablen mit dem Präfix `VITE_` (Zugriff im Code über `import.meta.env`):

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

VITE_GOOGLE_MAPS_API_KEY=
```

> Die Variablennamen müssen mit den im Dashboard-Code referenzierten `import.meta.env.VITE_*`-Schlüsseln übereinstimmen.

### Daten einbauen (Seed-Scripts)

Die Seed-Scripts laufen über das Firebase Admin SDK und benötigen eine Service-Account-Datei (Firebase Console >
Projekteinstellungen > Dienstkonten > „Neuen privaten Schlüssel generieren").

**1. Verkehrsdaten (EVIS.AT):**

1. Die Rohdaten (GeoJSON, Quelle: EVIS.AT) befinden sich nicht im Repository. Sie werden bei der Abgabe beigelegt und
   sollten dann in einen Ordner `scripts/` im Verzeichnis `mobile/pavio` gelegt werden.
2. Die Service-Account-Datei (JSON) ebenfalls in `scripts/` mit dem Namen `serviceAccountKey.json` ablegen.
3. Seed-Script ausführen:

```bash
cd mobile/pavio
npx tsx lib/seedScript/seed.ts
```

**2. Gemeinden + Dashboard-Konten:**

Damit man sich im Dashboard als Gemeinde anmelden kann, legt ein zweites Seed-Script die Gemeinden (Collection
`municipality`) samt zugehörigem Auth-Konto und `gemeindeId`-Claim an. Service-Account-Datei in denselben Ordner legen
und ausführen:

```bash
npm install firebase-admin
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json SEED_PASSWORD=pavio-demo-2026 node seed-gemeinden.js
```

Jede Gemeinde erhält die Login-Adresse `<slug>@gemeinde.pavio.test` (z.B.: `linz@gemeinde.pavio.test`) mit dem gesetzten
Passwort.

## Inbetriebnahme

### Mobile App

```bash
cd mobile/pavio
npx expo start
```

Danach öffnet sich im Terminal/Browser ein QR-Code:

- **Am Smartphone:** Expo Go App öffnen und QR-Code scannen (Android: direkt in der Expo Go App, iOS: über die
  Kamera-App)

Beim ersten Start fragt die App nach der **Standortberechtigung** – diese muss bestätigt werden, sonst lässt sich die
App nicht verwenden (die Standortfreigabe wird für die Kartenansicht und Routenfunktionen benötigt).

### Dashboard

```bash
cd dashboard
npm run dev
```

Das Dashboard startet standardmäßig unter `http://localhost:5173` und kann im Browser geöffnet werden. Die Anmeldung
erfolgt mit einem der per Seed-Script angelegten Gemeinde-Konten (siehe oben).

## Screenshots

Im Folgenden werden Screenshots bereitgestellt, die einen Einblick in die App geben. Die gesamte App verfügt über ein
automatisches Light-/Dark-Theme, das anhand der Systemeinstellung von iOS bzw. Android erkannt wird. In diesem Abschnitt
liegt der Fokus überwiegend auf dem Dark-Theme, einzelne Features werden zusätzlich im Light Mode gezeigt. Sämtliche
Features stehen jedoch durch die automatische Theme-Umstellung selbstverständlich in beiden Varianten zur Verfügung.

### Anmeldung / Registrierung & Onboarding

Die App startet initial mit einem Anmelde-Screen, bei dem man auch auf die Registrieren-Seite gelangen kann.

Nach der Anmeldung landet man beim ersten Screen der Navigation: `map.tsx`.

Nach der Registrierung ladet man bei den Onboarding Screens, die eine Einleitung darüber geben, was Pavio kann und warum
Standortberechtigungen essentiell sind. Bei den Onboarding-Screens wurden Animationen der `LottieFiles` /
`lottie-react-native` Library verwendet.

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/Anmelden.jpeg" width="220" alt="Anmelden">
  <img src="./screenshots/Registrieren.jpeg" width="220" alt="Registrieren">
  <img src="./screenshots/Onboarding_1.jpeg" width="220" alt="Onboarding Pavio erklärt">
  <img src="./screenshots/Onboarding_2.jpeg" width="220" alt="Onboarding Pavio Standortberechtigung erklärt">
  <img src= "./screenshots/Onboarding_3.jpeg" width="220" alt="Onboarding Pavio Funktion erkärt">
</div>

### Kartenansicht / `map.tsx`

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/Map_Overview_Closures_UpperAustria.jpeg" width="220" alt="Karten Überblick Sperren">
  <img src="./screenshots/Map_ClosureDrawer.jpeg" width="220" alt="Karten Sperre Drawer">
  <img src="./screenshots/Map_RoadClosure_Example.jpeg" width="220" alt="Karte Straßensperre Beispiel">
</div>

Einige Beispiele aus der Light-Theme Variante:
<div style="display: flex; gap: 10px;">
  <img src="./screenshots/LightTheme_Map_Overview.jpeg" width="220" alt="Karten Überblick Light-Mode">
  <img src="./screenshots/LightTheme_NotificationClosure.jpeg" width="220" alt="Initialbenachrichtigung bei Sperre auf deiner Route">
  <img src="./screenshots/LightTheme_Map_RouteInput.jpeg" width="220" alt="Route eingeben im Map-Screen">
   <img src="./screenshots/LightTheme_Map_RouteInput_befuellt.jpeg" width="220" alt="Route eingeben im Map-Screen mit Eingabe">
</div>

### Zeitansicht (Zukunft) / `timeline.tsx`

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/Timeline_MeineRouten_1.jpeg" width="220" alt="Timeline Meine Routen Übersicht">
  <img src="./screenshots/Timeline_Zukünftige_2.jpeg" width="220" alt="Timeline Zukünftige Übersicht">
  <img src="./screenshots/Timeline_Baustellen_3.jpeg" width="220" alt="Timeline Baustellen Übersicht">
  <img src="./screenshots/Timeline_Laufende_4.jpeg" width="220" alt="Timeline Laufende Sperren Übersicht">
</div>

### Routensicht / `routes.tsx`

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/MeineRouten_leer.jpeg" width="220" alt="Meine Routen unbefüllt">
  <img src="./screenshots/MeineRouten_befuellt.jpeg" width="220" alt="Meine Routen Beispielroute">
  <img src="./screenshots/Route_anlegen.jpeg" width="220" alt="Route anlegen Beispiel">
  <img src="./screenshots/Route_anlegen_befuellt.jpeg" width="220" alt="Route anlegen mit Eingabe">
  <img src="./screenshots/Route_bearbeiten.jpeg" width="220" alt="Route bearbeiten">
</div>

### Profil / `profile.tsx`

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/ProfilScreen.jpeg" width="220" alt="Profilscreen mit Möglichkeit Ausloggen und Account löschen">
</div>

### Dashboard (Gemeinde)

Das Dashboard ist die Web-Oberfläche für Gemeinden und wird im Browser aufgerufen. Die Anmeldung erfolgt mit einem
Gemeinde-Konto (E-Mail/Passwort).

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/DashboardLogin.png" width="800" alt="Dashboard Login">
</div>

Nach dem Login landet man auf der Übersicht mit den wichtigsten Kennzahlen der Gemeinde (aktive Sperren, geplante
Sperren, Events diese Woche, Gefahren & Hinweise) sowie den aktuellen Einträgen.

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/DashboardOverview.png" width="800" alt="Dashboard Übersicht">
</div>

Unter „Sperren" werden alle Einträge der Gemeinde tabellarisch mit Such- und Filtermöglichkeiten (Status, Typ)
verwaltet. Eine einzelne Sperre lässt sich im Detail inklusive der Lage auf der Karte ansehen.

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/DashboardClosures.png" width="800" alt="Dashboard Sperren-Verwaltung">
</div>

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/DashboardClosureDetail.png" width="800" alt="Dashboard Sperre Detail">
</div>

Beim Eintragen einer neuen Sperre markiert die Gemeinde zunächst den Ort auf der Karte – als Punkt, Straßenstück
(Linie) oder Fläche (Polygon).

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/DashboardClosureNew_1.png" width="800" alt="Neue Sperre – Ort markieren">
</div>

Anschließend werden Titel, Typ, Zeitraum, Beschreibung und betroffene Verkehrsmodi erfasst und optional Fotos
hochgeladen.

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/DashboardClosureNew_2.png" width="800" alt="Neue Sperre – Details">
</div>

Optional kann eine verifizierte Umfahrungsempfehlung angegeben werden, die in der App als offizielle Alternative
markiert und angezeigt wird.

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/DashboardClosureNew_3.png" width="800" alt="Neue Sperre – Empfohlene Umfahrung">
</div>

Im Einstellungsbereich sieht die Gemeinde ihre Stammdaten (Name, Bezirk, PLZ) und pflegt Kontakt-E-Mail sowie
zuständige Abteilung.

<div style="display: flex; gap: 10px;">
  <img src="./screenshots/DashboardSettings.png" width="800" alt="Dashboard Einstellungen">
</div>

## Erweiterungsmöglichkeiten

Pavio deckt aktuell den vollständigen Ablauf von der Pflege durch die Gemeinde bis zur Anzeige und
Routen-Benachrichtigung beim User ab. Für einen produktiven Einsatz und weitere Ausbaustufen bieten sich u.a.
folgende Erweiterungen an:

- **Navigation über externe Karten-App starten** – Aktuell zeigt Pavio die eigene Route sowie die (verifizierte oder
  berechnete) Umfahrung nur an. Eine naheliegende Erweiterung ist, die betrachtete Route direkt in Google Maps oder
  Apple Maps zu öffnen und dort die echte Turn-by-Turn-Navigation zu starten – etwa über die jeweiligen URL-Schemes /
  Deep Links mit Start, Ziel und Wegpunkten.
- **Push-Benachrichtigungen** – Routen-Alerts erscheinen derzeit als In-App-Hinweis beim Öffnen der Karte. Über
  `expo-notifications` / FCM könnten User auch bei geschlossener App benachrichtigt werden, sobald eine neue Sperre
  auf einer gespeicherten Route auftaucht.
- **Automatischer Datenimport** – Statt des einmaligen Seed-Scripts könnte ein geplanter Import (z.B.: Cloud Function /
  Cron-Job) die EVIS-Daten regelmäßig aktualisieren, damit neue und aufgehobene Sperren ohne manuellen Eingriff aktuell
  bleiben.
- **Ungeplante Ereignisse & Ausweitung auf ganz Österreich** – EVIS.AT liefert neben den geplanten auch ungeplante
  Ereignisse sowie Daten aller Bundesländer. Beides ließe sich integrieren, um über Oberösterreich hinaus auch
  kurzfristige Sperren abzudecken.
- **Weitere Verkehrsmodi** – Das Datenmodell erfasst bereits betroffene Verkehrsmodi (Auto, Fahrrad, Fußgänger).
  Routen-Matching und Umfahrungsberechnung sind aber auf das Auto ausgelegt und könnten auf Fahrrad- und Fußwege
  erweitert werden.
- **Self-Service für Gemeinden** – Gemeinde-Konten werden derzeit per Admin-Seed-Script angelegt. Ein Einladungs- bzw.
  Registrierungs-Flow mit Rollen- und Rechteverwaltung im Dashboard würde das Onboarding neuer Gemeinden ohne manuellen
  Eingriff ermöglichen.

## Daten & Lizenz

Die Verkehrsdaten (geplante Sperren/Ereignisse in OÖ) stammen von **EVIS.AT** (ASFINAG) und stehen unter der **CC-BY 4.0
Lizenz**.

Über die Registrierung bei EVIS.AT steht u.a. der Datentyp **EventsPlanned** zur Verfügung (Formate: DATEX II 2.3,
GeoJSON) – er enthält Informationen zu geplanten Ereignissen wie Baustellen, Wartungsarbeiten oder öffentlichen
Veranstaltungen (z.B. Marathons, Radrennen). Pavio nutzt davon die GeoJSON-Daten (Geplante Events / Ereignisse) für
Oberösterreich.

Die CC-BY 4.0 Lizenz erlaubt die Nutzung, Weiterverarbeitung und Darstellung der Daten, solange die Quelle genannt
wird (Attribution) und – laut Punkt 4 der Lizenzbedingungen – Regelungen, die einer behördlichen Anordnung entsprechen,
unverändert in ihrer Verkehrswirkung übernommen und dargestellt werden müssen.

Pavio hält sich an diese Vorgabe und übernimmt die Daten unverändert aus dem GeoJSON, ohne deren Inhalt oder
Verkehrswirkung zu verändern.
