# Admin setup guide

This guide walks through everything needed to turn on the `/admin` editor for
this portfolio: creating the Firebase project, turning on the right database
product, creating your own login, deploying the security rules, and proving
it all actually works before you trust it.

It assumes you have never used Firebase before. Every step says exactly what
to click.

If you already created a Firebase project for this portfolio and hit a wall
where the database looked nothing like Firestore — skip ahead to
[A mistake worth naming: Realtime Database vs. Cloud Firestore](#a-mistake-worth-naming-realtime-database-vs-cloud-firestore)
first, then come back to Step 2.

## Contents

1. [Create the Firebase project](#1-create-the-firebase-project)
2. [Enable Cloud Firestore (not Realtime Database)](#2-enable-cloud-firestore-not-realtime-database)
3. [Enable the Email/Password sign-in provider](#3-enable-the-emailpassword-sign-in-provider)
4. [Create your admin account](#4-create-your-admin-account)
5. [Find your UID](#5-find-your-uid)
6. [Put your UID into `firestore.rules`](#6-put-your-uid-into-firestorerules)
7. [Deploy the rules](#7-deploy-the-rules)
8. [Fill in `.env` from the Firebase config object](#8-fill-in-env-from-the-firebase-config-object)
9. [Verify it actually works](#9-verify-it-actually-works)
10. [Where your password lives (and doesn't)](#10-where-your-password-lives-and-doesnt)

---

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com/> and sign in with your Google
   account.
2. Click **Add project** (or select your existing project if you already
   made one — this build uses project id `portofilo-35882`).
3. Give it a name, click through the Google Analytics prompt (either choice
   is fine; this portfolio doesn't depend on it), and wait for the project
   to finish provisioning.
4. You'll land on the project's **Project Overview** page. That's your home
   base for the rest of this guide — the left sidebar is where everything
   below happens.

## 2. Enable Cloud Firestore (not Realtime Database)

This is the step that's easy to get wrong, because Firebase offers **two**
different database products from the same sidebar, and their names sound
similar:

| | Realtime Database | Cloud Firestore |
|---|---|---|
| Sidebar label | "Realtime Database" | "Firestore Database" |
| Data model | One giant JSON tree | Collections of documents |
| Rules syntax | `{ ".read": ..., ".write": ... }` | `match /path/{doc} { allow read: if ...; }` |
| Used by this project | **No** | **Yes** |

This build's code (`src/firebase/config.ts`, `src/firebase/contentService.ts`,
`src/firebase/visitorService.ts`) calls `getFirestore()` from the
`firebase/firestore` package and reads/writes documents at paths like
`content/profile` and `stats/visitorCount`. None of that works against a
Realtime Database — it's a different product with a different API, and the
`firestore.rules` file in this repo is meaningless to it.

**If you already created a Realtime Database for this project:** that's a
separate product sitting alongside where Firestore should be. It doesn't
need to be deleted — it's simply not used by this app. Leave it alone (or
delete it from **Realtime Database → the trash-can icon** if you'd rather
not see it) and proceed below to create Firestore, which is a distinct
resource.

To enable Firestore:

1. In the left sidebar, click **Build → Firestore Database**. (Not
   **Realtime Database** — that's a different item a few rows above it.)
2. Click **Create database**.
3. Choose a location (any region is fine; pick one close to you — it can't
   be changed later, but it has no effect on how this app behaves).
4. Start in **production mode** when prompted for a starting rule set. This
   locks everything down by default; Step 7 below replaces that default
   with the rules from this repo. (If it defaults to test mode instead,
   that's fine too — Step 7 overwrites whatever is there.)
5. Click **Enable**. You should land on the Firestore **Data** tab, showing
   an empty database. If instead you see a screen with `.read` / `.write`
   keys or a "Go to Realtime Database" link, you're in the wrong product —
   go back to the sidebar and click **Firestore Database**.

You do **not** need to create any documents by hand here. The app creates
`content/*` documents the first time you save each section in `/admin`, and
`stats/visitorCount` the first time a visitor loads the public site.

## 3. Enable the Email/Password sign-in provider

1. In the left sidebar, click **Build → Authentication**.
2. Click **Get started** if this is the first time, then open the
   **Sign-in method** tab.
3. Click **Email/Password** in the provider list, toggle it **Enabled**,
   leave "Email link (passwordless sign-in)" off, and click **Save**.

This is the only sign-in method the app supports — `src/firebase/auth.ts`
calls `signInWithEmailAndPassword`, nothing else.

## 4. Create your admin account

1. Still under **Authentication**, open the **Users** tab.
2. Click **Add user**.
3. Enter the email address you want to sign in with, and choose a password.
   This is a real password you're picking right now — treat it like any
   other account password. Nothing about it is generated for you or stored
   anywhere in this repo.
4. Click **Add user**. You'll see one row appear in the users table — that
   row is the only account that will ever be able to write to `content/*`.

This project intentionally supports exactly one admin account. There's no
sign-up flow in the app itself — accounts are created here, in the console,
by you.

## 5. Find your UID

1. In that same **Users** table, find the row for the account you just
   created.
2. The **User UID** column shows a long string, something like
   `A1b2C3d4E5f6G7h8I9j0K1l2M3n4`. Click it to copy it (or select and copy
   manually).

A UID is not a secret — it's an opaque identifier, not a credential. Knowing
someone's UID doesn't let you sign in as them or do anything at all with it
on its own; it only becomes meaningful inside a rule that says "this exact
UID may write here," which is exactly how it's used in the next step. That's
why it's fine for `firestore.rules` — UID and all — to be committed to the
repo, while the password from Step 4 never appears in any file.

## 6. Put your UID into `firestore.rules`

Open `firestore.rules` at the repo root. Near the top you'll see:

```
function isOwner() {
  return request.auth != null && request.auth.uid == 'OWNER_UID';
}
```

Replace the literal text `OWNER_UID` with the UID you copied in Step 5,
keeping the quotes:

```
function isOwner() {
  return request.auth != null && request.auth.uid == 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4';
}
```

Do this only in your local working copy at deploy time — the version
tracked in the repository keeps the `OWNER_UID` placeholder so the rules
file works the same way for anyone who clones the project and goes through
this same setup with their own account.

## 7. Deploy the rules

You need the *edited* version of `firestore.rules` (with your real UID) live
in the Firebase project. Either of these works — pick whichever is easier
for you.

### Option A: Paste into the console (no CLI required)

1. In the Firebase console, go to **Firestore Database → Rules**.
2. Select all the text in the editor and delete it.
3. Paste in the full contents of your edited `firestore.rules` (real UID
   included).
4. Click **Publish**.

### Option B: Firebase CLI

If you have the [Firebase CLI](https://firebase.google.com/docs/cli)
installed and are comfortable with it:

```bash
firebase login
firebase init firestore   # first time only, in a scratch/local checkout — links the project and creates firebase.json
firebase deploy --only firestore:rules
```

Either way, after deploying, the **Rules** tab in the console should show
your edited rules (with your real UID, not `OWNER_UID`) as the currently
published version.

## 8. Fill in `.env` from the Firebase config object

1. In the Firebase console, click the gear icon next to **Project Overview**
   → **Project settings**.
2. Scroll to **Your apps**. If there's no web app yet, click the `</>`
   (web) icon to register one — a nickname is enough, no hosting setup
   needed.
3. You'll see a config object like:

   ```js
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "portofilo-35882.firebaseapp.com",
     projectId: "portofilo-35882",
     storageBucket: "portofilo-35882.appspot.com",
     messagingSenderId: "...",
     appId: "1:...:web:...",
     measurementId: "G-...",
   };
   ```

4. Copy `.env.example` to `.env` in the repo root (`.env` is already
   git-ignored — it will never be committed):

   ```bash
   cp .env.example .env
   ```

5. Fill in each `VITE_FIREBASE_*` line in `.env` from the matching field
   above (`apiKey` → `VITE_FIREBASE_API_KEY`, and so on).
6. Restart the dev server (`pnpm dev`) if it was already running, so Vite
   picks up the new environment variables.

As `.env.example` now notes: these `VITE_FIREBASE_*` values are public by
design. Vite bakes them into the JavaScript bundle that ships to every
visitor's browser — anyone can view-source or open devtools and read them
back out. That's normal for Firebase web config, not a leak. It is not what
keeps your data safe; `firestore.rules` is. Don't let that fact make you
casual about the one value that *is* sensitive — the password from Step 4 —
which never goes anywhere near `.env` or a `VITE_*` variable.

## 9. Verify it actually works

Deploying rules and hoping is not verification. Do these checks in order.

### 9.1 Signed out, `/admin` redirects to login

1. Make sure you're signed out (or use a private/incognito window).
2. Visit `/admin` on the running site (locally: `http://localhost:5173/admin`
   after `pnpm dev`).
3. **Expected:** you land on `/admin/login`, not the editor. This is
   `RequireAuth` (`src/components/admin/RequireAuth.tsx`) doing its job —
   it's an interface-level guard, not the security boundary, but it should
   still behave correctly.

### 9.2 Signed in, `/admin` loads and Save persists

1. On `/admin/login`, sign in with the email and password from Step 4.
2. **Expected:** you land on `/admin` and see the section editors.
3. Change something small in one section (e.g. edit a line in Profile) and
   click **Save**.
4. Reload the page fully (not just client-side navigation).
5. **Expected:** your edit is still there. This proves the write reached
   Firestore and the read came back from Firestore — not just from local
   component state.

### 9.3 Rules Playground: unauthenticated write to `content/profile` is denied

1. In the Firebase console, go to **Firestore Database → Rules**, then open
   the **Rules playground** (usually a button near the top of the Rules
   tab, sometimes labeled "Simulator").
2. Configure the simulation:
   - **Simulation type:** `write` (or `create`/`update` — either represents
     a write)
   - **Location:** `/content/profile`
   - **Authenticated:** **off** (leave "Firebase Authentication" unchecked
     or the auth field blank — this simulates an anonymous visitor)
   - Provide any JSON payload for the write, e.g. `{ "headline": "hacked" }`
3. Click **Run**.
4. **Expected:** **Denied** (the simulator shows a red "Denied" result).
   This is `content/*`'s `allow write: if isOwner();` rejecting a request
   with no `request.auth` at all — exactly the case an attacker with your
   public site URL and nothing else would be in.

### 9.4 Rules Playground: `stats/visitorCount` can't be set to an arbitrary value

1. Same Rules Playground.
2. Configure:
   - **Simulation type:** `update`
   - **Location:** `/stats/visitorCount`
   - **Authenticated:** off
   - Payload: `{ "count": 9999 }`
3. Click **Run**.
4. **Expected:** **Denied**. The rule only allows an update where
   `request.resource.data.count == resource.data.count + 1` — a jump to a
   fixed number like `9999` fails that check regardless of what the current
   count is, and regardless of whether the request is authenticated at all.

If any of 9.3 or 9.4 comes back **Allowed**, stop — do not consider the
admin panel safe to use. Re-check that the rules actually published (Step
7) include your edits and that you didn't accidentally leave a `true` fallthrough
somewhere, then re-run the simulation.

## 10. Where your password lives (and doesn't)

To be explicit, because this is the part worth double-checking yourself
rather than taking on faith:

- Your password is **never** written to any file in this repository.
- Your password is **never** written to `.env` or `.env.example` — only the
  Firebase project's public config values (Step 8) go there.
- Your password is **never** exposed through a `VITE_*` variable or any
  other value that ends up in the client bundle.
- The only place your password exists is Firebase Authentication's own
  storage (Step 4), and in your own memory/password manager. The app only
  ever sends it directly to Firebase's sign-in API from the login form —
  it's never logged, stored in `localStorage`, or persisted by this
  codebase in any form.

What *is* committed to the repo is your UID inside `firestore.rules` (once
you paste your edited copy over the `OWNER_UID` placeholder and push it) —
and that's fine to have out in the open, for the reasons explained in Step 5.
Your `.env` itself is never committed (it's git-ignored; only the blank
`.env.example` template is tracked), but even if its `VITE_FIREBASE_*`
values did leak, that would be fine too, per Step 8 — they're public by
design. The password is the one thing in this whole setup that must stay
only in your head and in Firebase's own systems.
