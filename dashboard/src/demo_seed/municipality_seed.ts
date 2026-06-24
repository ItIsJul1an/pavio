/**
 * Seed-Script: legt die groesseren Gemeinden in Oberoesterreich an
 * und erstellt fuer jede Gemeinde ein Firebase-Auth-Konto (E-Mail/Passwort)
 * inklusive Custom-Claim `gemeindeId`.
 *
 * Voraussetzungen:
 *   npm install firebase-admin
 *   Service-Account-Key (Firebase Console -> Projekteinstellungen
 *   -> Dienstkonten -> "Neuen privaten Schluessel generieren").
 *
 * Ausfuehren:
 *   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json \
 *   SEED_PASSWORD=pavio-demo-2026 \
 *   node seed-gemeinden.js
 *
 * Idempotent:
 *   - Firestore: set(..., {merge:true}) mit fixer Doc-ID (Slug) -> keine Duplikate.
 *   - Auth: existiert der User schon (per E-Mail), wird er wiederverwendet statt
 *     neu angelegt; der Custom-Claim wird jedes Mal frisch gesetzt.
 *
 * Login-Schema:  <slug>@<EMAIL_DOMAIN>   z.B. linz@gemeinde.pavio.test
 * Passwort:      SEED_PASSWORD (env) oder Default unten. Fuer ALLE gleich,
 *                damit ihr euch im Demo bequem als jede Gemeinde einloggen koennt.
 *                -> Vor produktivem Einsatz aendern!
 */

import {initializeApp, FirebaseError, cert, type ServiceAccount} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
import {FieldValue, getFirestore} from 'firebase-admin/firestore'
import {readFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const serviceAccountPath = resolve(__dirname, '../../serviceAccountKey.json')
const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8')) as ServiceAccount

const firebaseConfig = {
    credential: cert(serviceAccount),
    projectId: serviceAccount.projectId,
}

const app = initializeApp(firebaseConfig)

const auth = getAuth(app)
const db = getFirestore(app)

const BUNDESLAND = 'Oberösterreich'
const EMAIL_DOMAIN = 'gemeinde.pavio.test'
const PASSWORD = 'pavioDemo2026'

// name, slug, bezirk, plz, lat, lng
const GEMEINDEN = [
    {name: 'Linz', slug: 'linz', bezirk: 'Linz-Stadt', plz: '4020', lat: 48.3069, lng: 14.2858},
    {name: 'Wels', slug: 'wels', bezirk: 'Wels-Stadt', plz: '4600', lat: 48.1575, lng: 14.0289},
    {name: 'Steyr', slug: 'steyr', bezirk: 'Steyr-Stadt', plz: '4400', lat: 48.0428, lng: 14.4214},
    {name: 'Leonding', slug: 'leonding', bezirk: 'Linz-Land', plz: '4060', lat: 48.2667, lng: 14.2528},
    {name: 'Traun', slug: 'traun', bezirk: 'Linz-Land', plz: '4050', lat: 48.2206, lng: 14.2381},
    {name: 'Braunau am Inn', slug: 'braunau-am-inn', bezirk: 'Braunau am Inn', plz: '5280', lat: 48.2585, lng: 13.0431},
    {name: 'Ansfelden', slug: 'ansfelden', bezirk: 'Linz-Land', plz: '4052', lat: 48.2089, lng: 14.2914},
    {name: 'Marchtrenk', slug: 'marchtrenk', bezirk: 'Wels-Land', plz: '4614', lat: 48.1908, lng: 14.1117},
    {name: 'Bad Ischl', slug: 'bad-ischl', bezirk: 'Gmunden', plz: '4820', lat: 47.7117, lng: 13.6231},
    {name: 'Gmunden', slug: 'gmunden', bezirk: 'Gmunden', plz: '4810', lat: 47.9181, lng: 13.7989},
    {name: 'Vöcklabruck', slug: 'voecklabruck', bezirk: 'Vöcklabruck', plz: '4840', lat: 48.0044, lng: 13.6569},
    {name: 'Enns', slug: 'enns', bezirk: 'Linz-Land', plz: '4470', lat: 48.2128, lng: 14.4764},
    {
        name: 'Ried im Innkreis',
        slug: 'ried-im-innkreis',
        bezirk: 'Ried im Innkreis',
        plz: '4910',
        lat: 48.2106,
        lng: 13.4894
    },
    {name: 'Laakirchen', slug: 'laakirchen', bezirk: 'Gmunden', plz: '4663', lat: 47.9819, lng: 13.8228},
    {name: 'Engerwitzdorf', slug: 'engerwitzdorf', bezirk: 'Urfahr-Umgebung', plz: '4209', lat: 48.3492, lng: 14.4439},
    {
        name: 'Attnang-Puchheim',
        slug: 'attnang-puchheim',
        bezirk: 'Vöcklabruck',
        plz: '4800',
        lat: 48.0125,
        lng: 13.7164
    },
    {name: 'Sierning', slug: 'sierning', bezirk: 'Steyr-Land', plz: '4522', lat: 48.0419, lng: 14.3072},
    {name: 'Perg', slug: 'perg', bezirk: 'Perg', plz: '4320', lat: 48.2506, lng: 14.6336},
    {name: 'Pasching', slug: 'pasching', bezirk: 'Linz-Land', plz: '4061', lat: 48.2419, lng: 14.2078},
    {name: 'Freistadt', slug: 'freistadt', bezirk: 'Freistadt', plz: '4240', lat: 48.5114, lng: 14.5044},
    {name: 'Mattighofen', slug: 'mattighofen', bezirk: 'Braunau am Inn', plz: '5230', lat: 48.1056, lng: 13.1503},
    {name: 'Schärding', slug: 'schaerding', bezirk: 'Schärding', plz: '4780', lat: 48.4561, lng: 13.4339},
    {name: 'Grieskirchen', slug: 'grieskirchen', bezirk: 'Grieskirchen', plz: '4710', lat: 48.2336, lng: 13.8314},
    {
        name: 'Kirchdorf an der Krems',
        slug: 'kirchdorf-an-der-krems',
        bezirk: 'Kirchdorf',
        plz: '4560',
        lat: 47.9081,
        lng: 14.1247
    },
    {name: 'Eferding', slug: 'eferding', bezirk: 'Eferding', plz: '4070', lat: 48.3097, lng: 14.0211},
    {name: 'Rohrbach-Berg', slug: 'rohrbach-berg', bezirk: 'Rohrbach', plz: '4150', lat: 48.5708, lng: 13.9897},
]

/**
 * Auth-User anlegen oder (falls vorhanden) wiederverwenden.
 * Setzt anschliessend den Custom-Claim gemeindeId.
 */
const upsertAuthUser = async (gemeinde: {
    name: string,
    slug: string,
    bezirk?: string,
    plz?: string,
    lat?: number,
    lng?: number
}, email: string) => {
    let user

    try {
        user = await auth.getUserByEmail(email)
    } catch (err) {
        const firebaseError = err as FirebaseError

        if (firebaseError.code === 'auth/user-not-found') {
            user = await auth.createUser({
                email,
                password: PASSWORD,
                displayName: `Gemeinde ${gemeinde.name}`,
                emailVerified: true,
            })
        } else {
            throw err
        }
    }

    // Custom-Claim immer (neu) setzen -> Dashboard/Storage-Rules nutzen gemeindeId
    await auth.setCustomUserClaims(user.uid, {
        gemeindeId: gemeinde.slug,
        role: 'municipality',
    })

    return user.uid
}

const seed = async () => {
    console.log(`Seeding ${GEMEINDEN.length} Gemeinden in "${BUNDESLAND}"...\n`)

    const now = FieldValue.serverTimestamp()
    const batch = db.batch()
    const credentials = []

    for (const g of GEMEINDEN) {
        const email = `${g.slug}@${EMAIL_DOMAIN}`
        const uid = await upsertAuthUser(g, email)

        const ref = db.collection('municipality').doc(g.slug)

        batch.set(ref, {
            name: g.name,
            slug: g.slug,
            bezirk: g.bezirk,
            bundesland: BUNDESLAND,
            plz: g.plz,
            location: {
                latitude: g.lat,
                longitude: g.lng,
            },
            contactEmail: email,
            authUid: uid,
            updatedAt: now,
            createdAt: now,
        }, {merge: true})

        credentials.push({gemeinde: g.name, email})
        console.log(`  ✓ ${g.name.padEnd(24)} ${email}`)
    }

    await batch.commit()

    console.log(`\nFertig. ${GEMEINDEN.length} Gemeinden + Auth-Konten angelegt/aktualisiert.`)
    console.log(`Passwort für alle Konten: "${PASSWORD}"`)
}

seed()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('\nSeeding fehlgeschlagen:', err)
        process.exit(1)
    })