# SwiftParcel Courier Booking & Tracking System

ITUE301 · Set A · React + Vite · Express · MongoDB + Mongoose

## 1. Set up MongoDB and start the app

Open this folder in VS Code. Use Node.js 22.12+ and npm.

**MongoDB Atlas**. Create a deployment in Atlas. Add your current IP in Network Access, create a database user with read/write access to `swiftparcel`, then copy the Node.js connection string from **Connect → Drivers**. Replace the password placeholder locally and set the database path to `/swiftparcel` before any query string. Percent-encode special characters in the database password. You can instead use a running local MongoDB at the address in the example file. [MongoDB connection guide](https://www.mongodb.com/docs/drivers/node/current/get-started/)

**Terminal 1**, starting from the SwiftParcel folder:

```sh
cd backend
npm ci
cp .env.example .env
openssl rand -hex 32
```

Open `backend/.env` in VS Code. Set `MONGO_URI` to your connection string, paste the generated value after `JWT_SECRET=`, and leave `PORT=4000`. Keep this file local. Then run:

```sh
npm run seed
npm start
```

`node server.js` also starts the API from `backend`. The seed creates two open hubs and one closed hub. Running it again resets those hubs to their seed values.

**Terminal 2**, starting from the SwiftParcel folder:

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Open the localhost address printed by Vite. If you change the backend port, update `VITE_API_URL` in `frontend/.env` including the `/api/v1` suffix and restart Vite.

## 2. Try the customer and agent flows

1. Choose **Create an account**, then **Book a parcel**. Select an open hub, destination, 2 kg and Express. The estimate should be ₹135. Book it and copy the tracking ID.
2. Open **My parcels**. Try the status filter. Book a second parcel and cancel it to leave both booked and cancelled badges visible.
3. Sign out. Register a second account with a different email. In Compass or Atlas Data Explorer, open `swiftparcel → Customer`. Find that exact email and edit its `role` to `agent`. Sign out and sign in again to get a JWT with the new role.
4. In **Agent panel**, paste the first parcel's tracking ID and select **in-transit**. Sign back in as the customer to see the status. The next valid moves are **out-for-delivery** and then **delivered**.

## 3. Test and capture evidence in Postman

In Postman Desktop, import `SwiftParcel.postman_collection.json`. Use your own Postman account if the app requires sign-in to work with collections. [Postman setup](https://learning.postman.com/docs/getting-started/installation/install-app) On the collection's **Variables** tab set `customerEmail`, `customerPassword`, `agentEmail` and `agentPassword` to throwaway demo account details. Keep these values local to your Postman session. If you already created accounts in the browser, start at the login requests. Otherwise run both registration requests, promote the agent directly in MongoDB, then run both login requests. Requests save tokens, hub ID and tracking IDs for later requests. The customer registration test deliberately sends an agent role to verify that public registration always creates a customer.

Run **List hubs**, **Book 2 kg express parcel** and **Duplicate email**. Capture the 201 and 409 response bodies. Run the numbered cache groups in order, each with a toggle, MISS, and HIT. Open the response **Headers** tab for the cache screenshots and copy all six times from Postman into the table. Restore the original hub state using the last toggle request. Start the cache groups again if a HIT has expired after 60 seconds.

**Local Newman baseline** from running the included Postman collection against MongoDB 8.0.4.

| Sample | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 2 | 3 |
| 2 | 2 | 2 |
| 3 | 2 | 2 |
| Average | 2.00 | 2.33 |

In this run the average HIT was slower than the average MISS. A HIT skips the MongoDB query, and local request overhead affects both measurements. Record your own six Postman desktop measurements for the final submission.

## 4. Capture build, browser, console and database evidence

- In `frontend`, run `npm run build` and capture the output showing the standalone `AgentPanel-*.js` chunk. Run `npm run preview`.
- Open the preview app in Chrome. Sign in as agent once, then use the **SwiftParcel** logo to return to `/`. In DevTools **Network**, turn on **Disable cache**, select **Slow 3G**, and reload `/` with DevTools open. Filter for `AgentPanel` and capture the empty list. Click **Agent panel** in the nav and capture its chunk request under the same throttling settings. The same-tab session survives reloads. If Chrome only shows a preset named **3G**, add a custom **Slow 3G** profile with 400 kbit/s download, 400 kbit/s upload and 400 ms latency to match the included screenshots.
- In the backend terminal, capture the matching `[NOTIFY] start`, `[POST] [/api/v1/parcels] [201]` and `[NOTIFY] done` lines. The finished response and the completed simulation refer to the same booking.
- In Compass or Atlas Data Explorer, open the `Parcel` collection and filter by the tracking ID returned by Postman. Capture the saved document. Capture the customer **My parcels** page with its filter and badges.
- Add the screenshots to the report, fill in the Postman timing table, and export the report as `[RollNo]_SetA_Report.pdf`. Keep credentials, passwords, and bearer tokens out of screenshots.

## Task 2 · Production bundle measurement

| Build | Main JS minified | Main JS gzip |
|---|---:|---:|
| Static AgentPanel import | 273.48 kB | 87.34 kB |
| React.lazy + Suspense | 273.61 kB | 87.04 kB |

Vite 6.4.4 reported a separate 1.31 kB AgentPanel chunk (0.70 kB gzip). The lazy build's minified entry grew by 0.13 kB and its gzipped entry fell by 0.30 kB. This panel is small, so the bundle-size difference is modest.

The eager build uses a static AgentPanel import. The lazy build changes that import to `lazy(() => import(...))` and wraps the component in Suspense. Both builds use the same page code and dependencies.

## Task 3 · Richardson Maturity Model

**Level 2.** The API exposes resource-oriented URLs and uses HTTP verbs and status codes to express outcomes.  
It does not provide hypermedia links or controls for discovering the next action, as Level 3 requires.

| Method | Endpoint under /api/v1 | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /hubs | Public |
| PATCH | /hubs/:id | Agent, MongoDB hub ID |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner, parcel tracking ID |
| PATCH | /parcels/:id/status | Agent, parcel tracking ID |

## Task 5 · Three backend instances

Each instance has its own node-cache, so a hub update can leave stale copies on the other instances.  
Use shared Redis caching with a 60-second TTL and invalidate the shared key after database writes.  
An EventEmitter reaches listeners in its own process, and pending work can disappear if that instance stops.  
Use a durable queue and an idempotent worker so any stateless API instance can accept requests without owning notification delivery.

## 5. Publish and submit

Create an **empty public** GitHub repository named `itue301-exam-[roll-number]-[batch]`. Sign in with your GitHub account yourself. From this folder, replace the example remote URL with the one GitHub gives you:

```sh
git init -b main
git add .
git status --short
git diff --cached --name-only
git commit -m "Implement SwiftParcel practical"
git remote add origin https://github.com/YOUR-USERNAME/itue301-exam-YOUR-ROLL-YOUR-BATCH.git
git push -u origin main
git rev-parse HEAD
```

The staged list should include the two `.env.example` files. If Git asks you to set your identity, use `git config user.name "Your Name"` and `git config user.email "your-email"` in this repository. Authenticate in GitHub Desktop or with your configured Git credential manager if prompted. Verify the repo opens publicly, then submit the URL, full commit SHA, and your final PDF in the faculty Google Form.

## Viva walkthrough

- **React**. AuthContext shares the signed-in profile and token. ProtectedRoute checks auth before rendering its child. The estimate and filter use existing state during render. ParcelCard renders props and calls the parent callback, which makes the API request and updates one item.
- **API**. The finish listener measures completed responses. authGuard verifies the token and authorize checks its role. validateParcel rejects invalid booking input before the database is queried. The route derives the charge independently of React.
- **Database**. Mongoose schemas enforce field constraints, the unique indexes protect emails and tracking IDs, and the compound index supports customer history sorted newest first. The conditional status updates prevent simultaneous requests from overwriting a newer status.
- **Cache and events**. The first hub read caches the data and the next one can reuse it. A successful toggle clears the key. EventEmitter calls the listener synchronously up to its first await, then the two-second timer yields so Express can finish the response.
