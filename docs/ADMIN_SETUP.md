# Admin setup guide

This guide walks through everything needed to turn on the `/admin` editor for
this portfolio: creating the Firebase project, turning on the right database
product, creating your own login, deploying the security rules, and proving
it all actually works before you trust it.

It assumes you have never used Firebase before. Every step says exactly what
to click.

If you already created a Firebase project for this portfolio and hit a wall
where the database looked nothing like Firestore — that's addressed head-on
in [Step 2](#2-enable-cloud-firestore-not-realtime-database) below.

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
11. [Known limitation: the counter has no rate limit](#11-known-limitation-the-counter-has-no-rate-limit)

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
3. You'll be asked for a **Database ID**, pre-filled with `(default)`.
   **Leave it as `(default)`.** This is a second, modern version of the same
   RTDB-vs-Firestore mistake: Firebase now lets one project hold several
   Firestore databases side by side, but this app's code
   (`getFirestore(firebaseApp)` in `src/firebase/config.ts`) only ever
   connects to the one literally named `(default)`. Typing any other name
   here creates a separate database the app can never see — you'd deploy
   your rules to it, everything would look correctly configured, and the
   admin panel would still silently fail, for exactly the same underlying
   reason as pointing it at a Realtime Database.
4. Choose a location (any region is fine; pick one close to you — it can't
   be changed later, but it has no effect on how this app behaves).
5. Start in **production mode** when prompted for a starting rule set. This
   locks everything down by default; Step 7 below replaces that default
   with the rules from this repo. (If it defaults to test mode instead,
   that's fine too — Step 7 overwrites whatever is there.)
6. Click **Create**. You should land on the Firestore **Data** tab, showing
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

**This also opens self-registration — close it back up.** The moment
Email/Password is enabled, anyone holding your project's public
`VITE_FIREBASE_API_KEY` (which, per Step 8, ships in your bundle and is
*meant* to be public) can create their own account directly against
Google's `identitytoolkit.googleapis.com` REST API. That has nothing to do
with this app's UI — the login form having no sign-up option doesn't stop
it, because the registration endpoint is a property of the Firebase project,
not of this codebase.

This is fine for Firestore specifically, and it's worth understanding why:
`firestore.rules`'s `isOwner()` never trusts "is this request authenticated"
by itself — it checks the caller's UID against your *one* exact UID (Steps
5–6). A stranger who self-registers gets a real account with a real
`request.auth`, but a different UID, so they're denied exactly like an
anonymous visitor. (This is also why no rule in this file should ever be
written as bare `request.auth != null` — that alone would let any
self-registered stranger through.)

Firestore is safe either way, but an open sign-up endpoint is still worth
shutting for its own sake — otherwise your user list is spammable. In the
left sidebar, go to **Authentication → Settings → User actions**, disable
account creation ("Enable create (Sign-up)", wording may vary slightly by
console version), and turn on **email enumeration protection**.

## 4. Create your admin account

1. Still under **Authentication**, open the **Users** tab.
2. Click **Add user**.
3. Enter the email address you want to sign in with, and choose a password.
   This is a real password you're picking right now — treat it like any
   other account password. Nothing about it is generated for you or stored
   anywhere in this repo.
4. Click **Add user**. You'll see one row appear in the users table — that
   row is the only account that will ever be able to write to `content/*`.

This project intentionally supports exactly one admin account. The app's
login screen has no sign-up form, and — if you followed the "close it back
up" note in Section 3 above — self-registration is disabled at the Firebase
Authentication level too, not just absent from the UI. The only way a new
account gets created is here, in the console, by you.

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
installed and are comfortable with it, run this **inside this repo's working
copy** — not a scratch checkout elsewhere. The deploy command publishes
whatever file `firebase.json` points its `firestore.rules` key at, and that
needs to be *your edited file* (real UID, Step 6), not a fresh template.

```bash
firebase login
firebase init firestore
```

`firebase init firestore` will offer to overwrite the existing
`firestore.rules` with its own starter template — answer **No**. Answering
"Yes" here replaces your edited rules with the CLI's default deny-everything
template, and the deploy step below would then publish *that* instead. That
fails closed with no error message anywhere: the rules "successfully"
deploy, but they deny the owner's own writes too, so the admin panel goes
dark and looks identical to "no edits saved yet."

Before deploying, open the `firebase.json` this command created and confirm
its `firestore.rules` key points at the `firestore.rules` file at the repo
root — the one you edited in Step 6 — then deploy:

```bash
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
     storageBucket: "portofilo-35882.firebasestorage.app",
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
2. Visit `/admin` on the running site (locally: `http://localhost:3000/admin`
   after `pnpm dev` — this project's `vite.config.ts` pins the dev server to
   port 3000, not Vite's usual default).
3. **Expected:** you land on `/admin/login`, not the editor. This is
   `RequireAuth` (`src/components/admin/RequireAuth.tsx`) doing its job —
   it's an interface-level guard, not the security boundary, but it should
   still behave correctly.

### 9.2 Signed in, `/admin` loads and Save persists in every section

1. On `/admin/login`, sign in with the email and password from Step 4.
2. **Expected:** you land on `/admin` and see the section editors.
3. Now do the same small edit-and-save in **all six** sections, one tab at a
   time — don't spot-check a single one. The six write six separate documents
   through six separate editors, so a section can be broken on its own:

   | Tab              | A small, easily-reverted edit                              |
   | ---------------- | ---------------------------------------------------------- |
   | Profile          | Change a word in **Status line**                           |
   | Social links     | Change a **Name** on any link                              |
   | Skills & tools   | Change a **Name** under Technologies                       |
   | Projects         | Add a line to a project's **Technologies (one per line)**  |
   | Experience       | Add a bullet to an entry's **Description**                 |
   | Uses             | Change a **Label** on any item                             |

   In each tab, click **Save** and wait for **Saved.** to appear next to the
   button. If you instead see _"Save failed. Check your rules and connection."_,
   open the browser console — the failure is logged there with the section key.

4. Reload the page fully (not just client-side navigation).
5. **Expected:** all six edits are still there. This proves each write reached
   Firestore and each read came back from Firestore — not just from local
   component state.
6. Revert the six edits (and Save each again) once you're satisfied.

> The two multi-line fields in the table — Projects' **Technologies** and
> Experience's **Description** — are worth typing a real second line into rather
> than just editing the first: press Enter and type. Both should end up as two
> separate entries after the reload.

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

### 9.4 Live check: the visitor counter actually increments

Every check so far in this section proves something is correctly *denied*.
None of them proves the one write that's supposed to *succeed* — an
anonymous visitor incrementing the counter — actually goes through. That
matters because the Rules Playground can't simulate `increment()` transforms
directly, and `useVisitorCounter` (`src/hooks/useVisitorCounter.ts`)
deliberately swallows any Firestore error (including `permission-denied`)
and just leaves the count unset — so a rules bug that wrongly denied *every*
increment would make the counter silently never appear on the public site,
with nothing in the UI to say why. This step is the only one that actually
exercises that path, and it also creates the `stats/visitorCount` document
that 9.5 below depends on.

1. Open the public site (not `/admin`) in a fresh incognito/private window —
   incognito avoids any cached state and guarantees this counts as a "new"
   visitor.
2. In the Firebase console, go to **Firestore Database → Data**.
3. **Expected:** a `stats` collection with a `visitorCount` document inside
   it, holding a `count` field that's a positive whole number.
4. Note that number, then open another fresh incognito window (or fully
   close and reopen the incognito window) and load the public site again.
5. Reload the Data tab.
6. **Expected:** `count` is exactly one higher than what you noted in step 3.

If `stats/visitorCount` never appears, or `count` doesn't move, stop and
treat that as a real failure — recheck that the rules published in Step 7
actually match the committed `firestore.rules`, with your real UID in place
of `OWNER_UID`.

### 9.5 Rules Playground: `stats/visitorCount` can't be set to an arbitrary value

Run this **after** 9.4 above, once `stats/visitorCount` already exists —
the check below specifically exercises the *update* rule's arithmetic guard
(`request.resource.data.count == resource.data.count + 1`), which only
applies once there's an existing `resource.data.count` to compare against.
Before the document exists, `resource` is null and every write is treated
as a `create`, so a "Denied" result at that point would actually come from
the stricter `create` rule (`count == 1`) — it wouldn't have tested the
guard this check is meant to verify at all.

1. Note the current `count` value from 9.4 above — call it **C**.
2. In the Firebase console, go to **Firestore Database → Rules**, then open
   the **Rules playground** (usually a button near the top of the Rules
   tab, sometimes labeled "Simulator").
3. Configure the simulation:
   - **Simulation type:** `update`
   - **Location:** `/stats/visitorCount`
   - **Authenticated:** off
   - **Payload:** `{ "count": 9999 }` — but first make sure `9999` is not
     literally `C + 1`. It won't be unless this project has already had
     thousands of visits; if you're at all unsure, use `C + 500` instead,
     which comfortably can't equal `C + 1`.
4. Click **Run**.
5. **Expected:** **Denied**.

Two things are worth being precise about here, because a sloppy version of
this check can cry wolf or pass for the wrong reason:

- If your payload's `count` genuinely does equal `C + 1`, the Playground
  will correctly show **Allowed** — that's not a bug, that's the rule
  correctly permitting the one legitimate next increment. It only means you
  picked a bad test value; pick one that's clearly not `C + 1` and re-run.
- If you pick a value that clearly isn't `C + 1` (as above) and still see
  **Allowed**, that's the real signal something is wrong — stop and do not
  consider the admin panel safe to use. Re-check that the rules actually
  published (Step 7) match the committed `firestore.rules`, including the
  arithmetic guard and `keys().hasOnly(['count'])`, and that you didn't
  accidentally leave a `true` fallthrough anywhere, then re-run.

The same standard applies to 9.3: an **Allowed** result there also means
stop and re-check, for the same reason.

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

Your UID would be harmless to commit into `firestore.rules` — it's not a
credential, for the reasons explained in Step 5 — but this repo deliberately
keeps the `OWNER_UID` placeholder in place rather than tracking a real one
(Step 6), so the same file works unmodified for anyone who clones the
project and sets up their own account. Keep your edited, real-UID copy local
to your own deploy; there's no need to commit or push it back. Your `.env`
itself is never committed either (it's git-ignored; only the blank
`.env.example` template is tracked), but even if its `VITE_FIREBASE_*`
values did leak, that would be fine too, per Step 8 — they're public by
design. The password is the one thing in this whole setup that must stay
only in your head and in Firebase's own systems.

## 11. Known limitation: the counter has no rate limit

The `stats/visitorCount` rules in this repo bound every write by *value*
(exactly one more than what's currently stored) and by *shape* (only a
`count` field, and it must be a whole number) — but not by *rate*. Nothing
in `firestore.rules` can stop a script from calling the increment endpoint
thousands of times a second; each individual call still passes every check,
since each one only ever asks "is this exactly one more than what's there
right now."

On the free Spark plan, Firestore allows roughly 20,000 document writes per
project per day. A script that floods this endpoint doesn't expose or
corrupt any data — the rules still hold — but it can burn through that daily
quota. Once it's gone, *every* write to the project fails until the quota
resets, including the owner's own saves from `/admin`.

This isn't fixable from inside `firestore.rules` while keeping the
requirement that any anonymous visitor can increment the counter — rate
limiting isn't something the rules language can express. It's accepted here
as a known limitation of this design, not an oversight. If this site ever
draws hostile attention and this becomes a real concern, the mitigation is
[Firebase App Check](https://firebase.google.com/docs/app-check), which lets
you require that writes come from a verified instance of your own app
before they ever reach rules evaluation — solving the problem a layer
earlier, rather than trying to express "rate" inside `firestore.rules`
itself.
