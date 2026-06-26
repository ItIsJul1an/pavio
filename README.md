# Pavio



## Idee
### Problem
Autofahrer:innen – sei es als Pendler:in, Anwohner:in, Lieferdienst oder Tourist:in – stehen immer wieder vor demselben Problem: Baustellen und Straßensperrungen sowie unzureichende und schlecht beschriftete Beschilderungen, die man schon bei niedriger Geschwindigkeit kaum noch lesen kann. Zusätzlich weiß man besonders im Sommer oft nicht, ob und wann eine Strecke wegen einer Baustelle gesperrt ist.
- Google Maps trägt Sperren zwar ein, ist damit aber oft zeitlich verzogen besonders auch was die Aufhebung von Sperren betrifft, oder fokussiert sich zu sehr auf Großstadtbaustellen
- Behörden-Apps wie die ASFINAG sind begrenzt auf Autobahnen
- Niemand zeigt Sperren vorausschauend

### Lösung
Eine App, die nicht nur Baustellen, sondern alle temporären Wegsperren in Oberösterreich zentral sichtbar macht - von der städtischen Großbaustelle über das Dorffest bis zum Bauernmarkt. Sie kombiniert öffentliche Behördendaten (EVIS.AT Verkehrsdaten) mit von Gemeinden gepflegten lokale Ereignissen und zeigt somit User:innen, wo eine Sperre sie betrifft (mit dem Auto) und wann sie wieder verschwindet. 
Die öffentlichen Behördendaten haben wir mithilfe einer Registrierung bei der Website EVIS.at erhalten, die uns Einkünfte über alle Bundesländer gegeben und die Daten (bestehend aus geplanten Baustellen / Ereignisse und ungeplanten Ereignissen) mithilfe des GeoJSON Formats zur Verfügung gestellt haben. Allerdings haben wir uns in diesem Projekt auf die Daten (geplante Ereignisse) von Oberösterreich fokussiert.


**USP**
- Viele verschiedene Arten von Sperren werden dargestellt, nicht nur Baustellen
- Vorausplanung mit der Zeitübersicht möglich für den User / die Userin
- Two-Sided-Platform - Die Gemeinde pflegt die Eingaben für lokale Bürger:innen
- Persönliche Routen-Alerts / In-App-Notification sorgen dafür, dass der User / die Userin direkt informiert wird, sobald sich Sperren auf der eigenen erstellten Route befinden


### Anwendungsdomäne und Zielgruppe
**Bürger und Bürgerinnen (Standard-App-Konsumenten)**
- Pendler*innen mit Stamm-Strecken
- Lokale Geschäfte und Lieferdienste
- Touristen
- Personen, die Navigationssysteme nutzen und Auto fahren

**Gemeinden (Dashboard Nutzer*innen)**
- Gemeindemitarbeitende (Bauamt, Veranstaltungskoordination, Verwaltung)
- Mittelgroße bis kleine Gmeeinden

### Kernfunktionalitäten und Features
**React Native Expo App**

Die Kernfunktionen der App teilen sich wie folgt auf:
- Eine Kartenasicht mit Map-Marker, die die aktuellen Sperren markieren, sowie eine Start- und Zeileingabe, um eine Route einzugeben
- Eine Zeitansicht, die durch Filterung verschiedene Sperreninfos anzeigt: Zukünftige Sperren, Aktuelle Sperren, Meine Routen (Sperren auf den gespeicherten Routen des Users / der Userin) und Baustellen
- Eine Routenansicht, bei der sich der User oder die Userin ihre selbsterstellten Routen ansehen und bearbeiten kann
- Ein Profilscreen, bei dem man sehen kann mit welcher E-mail man angemeldet ist, sich abmelden kann und seinen Account löschen kann

**Dashboard**

Die Kernfunktionen des Dashboards teilen sich wie folgt auf:
- .....

## Architektur





### APIs

- **Google Places API**
- **Google Maps SDK**

### Libraries / Frameworks

## Installation

**Voraussetzungen**
- Node.js >= 20.19.4 
- npm
- Expo Go App
- Ein Firebase Projekt mit Firestore und Storage
- Ein Google Places API Key

```bash 
# Repository klonen
git clone
cd mobile
cd pavio

# Dependencies installieren
npm install

```

**Umgebungsvariablen:**
Im Projektordner eine `.env` Datei anlegen:
```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=
```

### Daten einbauen
1. Die Rohdaten (GeoJSON, Quelle: EVIS.AT) befinden sich nicht im Repository. Sie werden bei der Abgabe beigelegt und sollten dann in einen Ordner `scripts/` im Rootverzeichnis `pavio` gelegt werden.
2. Seed-Script ausführen:










## Inbetriebnahme
