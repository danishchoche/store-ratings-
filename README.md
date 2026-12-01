# Store Ratings

Store Ratings is a full-stack internship coding challenge. Normal Users rate registered stores on a scale of 1 to 5. All three roles use the same sign-in page, and each role gets its own dashboard.

## Features

| Role | What they can do |
| --- | --- |
| Administrator | View totals for users, stores, and ratings. Add users and stores, assign owners, search, filter and sort listings, and open individual user details. Store Owner details include the assigned store's average rating. |
| Normal User | Sign up, browse and search stores by name or address, view overall and personal ratings, and submit or update a score from 1 to 5. |
| Store Owner | View the assigned store's details, average, and rating count. Sort the table of users who rated that store by name, email, or score. |

All roles can view their profile, change their password, and sign out. The app validates forms and checks roles on protected API requests.

Names must have 20–60 characters, addresses can have up to 400 characters, and emails must use a valid format. Passwords must have 8–16 characters with at least one uppercase letter and one special character. Ratings must be whole numbers from 1 to 5.

## Technologies

- **Frontend** uses React, Vite, and CSS.
- **Backend** uses Node.js and Express.
- **Database** uses PostgreSQL through the `pg` Node.js driver.
- **Authentication** uses JSON Web Tokens, PostgreSQL-backed sessions, and bcrypt password hashing.

## Project structure

```text
client/
  public/             Favicon
  src/
    api/              HTTP requests and loading state
    components/       Forms, rating controls, and shared UI
    pages/            Role dashboards and profile page
    App.jsx           Session and role-based navigation
    styles.css        Responsive layout and styles
  vite.config.js      Frontend setup and API proxy
server/
  src/
    controllers/      Request handling and application logic
    db/               PostgreSQL connection and query helpers
    middleware/       JWT, role checks, and error responses
    routes/           API paths and their access rules
    scripts/          First administrator setup
    index.js          Express entry point
    validation.js     Server-side input rules
  sql/schema.sql      Tables, relationships, and constraints
  .env.example        Environment template
```

React sends requests to Express. Express checks the session, role, and input, then queries PostgreSQL and returns JSON.

## Setup on Windows

Use Node.js 22.12 or later and a running PostgreSQL server. The commands below use PowerShell from the project root.

1. Install the locked dependencies for each app. Copy the environment template if you're setting up the backend for the first time.

   ```powershell
   npm.cmd --prefix client ci
   npm.cmd --prefix server ci
   if (-not (Test-Path server/.env)) {
     Copy-Item server/.env.example server/.env
   }
   ```

2. Open `server/.env`. Set `PGPASSWORD` to your PostgreSQL password and adjust the other database settings if needed. Run the command below and copy its output into `JWT_SECRET`.

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. In pgAdmin, create a database named `store_ratings` (or the name you set in `PGDATABASE`). Open the Query Tool for that database and run the contents of `server/sql/schema.sql`. Alternatively, if `psql` is on your PATH, run these commands using the default settings from the template. PostgreSQL prompts for the password.

   ```powershell
   psql -h 127.0.0.1 -p 5432 -U postgres -d postgres -c "CREATE DATABASE store_ratings;"
   psql -h 127.0.0.1 -p 5432 -U postgres -d store_ratings -v ON_ERROR_STOP=1 -f server/sql/schema.sql
   ```

4. Create your first administrator from the project root. Enter a name of 20–60 characters and a password of 8–16 characters with an uppercase letter and a special character.

   ```powershell
   $env:ADMIN_NAME = Read-Host 'Admin name'
   $env:ADMIN_EMAIL = Read-Host 'Admin email'
   $env:ADMIN_ADDRESS = Read-Host 'Admin address'
   $adminPassword = Read-Host 'Admin password' -AsSecureString
   $env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $adminPassword).Password
   try {
     node --env-file=server/.env server/src/scripts/create-admin.js
   } finally {
     Remove-Item Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_ADDRESS, Env:ADMIN_PASSWORD
     $adminPassword.Dispose()
   }
   ```

5. From the project root, start the backend and frontend in separate PowerShell terminals.

   ```powershell
   # Terminal 1
   npm.cmd --prefix server run dev

   # Terminal 2
   npm.cmd --prefix client run dev
   ```

6. Open `http://127.0.0.1:3000/api/health`. A working connection returns `{"status":"ok","database":"connected"}`. For a 503 response, check the PostgreSQL service and the settings in `server/.env`. Open the URL printed by Vite (usually `http://localhost:5173`) and sign in with the administrator from step 4.

Vite forwards `/api` requests to Express on port 3000. If you configured a different backend port, set `$env:STORE_RATINGS_API_TARGET = 'http://127.0.0.1:YOUR_PORT'` in the client terminal before starting Vite.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | Express port. The template uses `3000`. |
| `PGHOST`, `PGPORT` | PostgreSQL host and port. The template uses `127.0.0.1` and `5432`. |
| `PGDATABASE` | Database where you ran `schema.sql`. The template uses `store_ratings`. |
| `PGUSER`, `PGPASSWORD` | PostgreSQL login. Use the credentials for the database server. |
| `JWT_SECRET` | Random signing secret generated in step 2. Keep it in the ignored local `.env` file. |

### Check your local setup

- If `/api/health` returns **503**, confirm PostgreSQL is running and that the database name, port, and credentials match `server/.env`. If your database password contains `#`, wrap the value in quotes in that file.
- If the health check succeeds but Express logs a missing table during login, run `server/sql/schema.sql` in the database named by `PGDATABASE`. Run the admin creation command once for the email you want to use.
- If Express works directly but the app cannot sign in, check the Vite terminal and make sure its API target matches the Express port.
- If the app shows **No stores have been registered yet**, sign in as an admin and add a store. A fresh database starts empty.

If you set up Phase 1 already, reuse your database and run `schema.sql` again to add the session table. Add `JWT_SECRET` to your existing `server/.env`.

Build the React client with `npm.cmd --prefix client run build`.

## End-to-end demo

1. Sign in as the administrator. Create a store, create a Store Owner account, and assign that owner to the store.
2. Sign out, create a Normal User account, and sign in. Find the store by name or address. Submit a rating of 3, then update it to 5. Check that **Your rating** is 5.
3. Sign in as the Store Owner. If the new store has one rating, it should show an average of **5.00 / 5**, a total of **1**, and one row for the Normal User.
4. Sign back in as the administrator and confirm **Submitted ratings** increased by one. Updating the score keeps that count the same.
5. Change a password from **Profile**. Verify that the old password fails and the new one signs in. After signing out, opening a dashboard URL should show the shared sign-in page.

## Try the Admin Dashboard

1. **Overview** shows user, store, and rating totals from PostgreSQL.
2. **Users** lets you create an Administrator or Normal User. Search by name or email, select a role and sort order, and click **Apply**. Open **View details** on a row.
3. **Stores** lets you add a store and create a Store Owner account. Choose **Assign owner** on a store and select the account. Search by name, email, or address and try sorting by rating. A new store shows **No ratings yet** until a Normal User submits a rating.
4. **Profile** shows your account information and lets you change your password. Sign in again with the new password, then select **Sign out**. Opening a dashboard address while signed out should show the sign-in form.
5. For a role check, sign in as a Normal User and open `/#users`. The app shows the Normal User store listings.

## Try the Normal User Dashboard

1. Open the same Vite URL. On the sign-in page, choose **Create an account**. Enter your name, email, address, and password, then sign in with that account.
2. Open **Browse stores**. If the database is empty, sign in as an admin first and add a store. Search by part of a store's name or address. Use **Reset** to see the full list again.
3. Select a star rating and choose **Submit rating**. Check **Your rating** and **Overall rating**. Select a different score and choose **Update rating**. If you're the only user who has rated the store, its overall rating should equal your score.
4. In **Profile**, verify your account details and change your password. Sign in with the new password, then use **Sign out**. Opening `/#browse` while signed out should show the shared sign-in page.

## Try the Store Owner Dashboard

1. As an admin, open **Stores**, create a Store Owner account, and assign it to a store. Sign out and sign in with the owner's email and password.
2. In **My store**, check the store name, address, average rating, and total ratings. The table shows the name, email, and score of everyone who rated that store.
3. For a sorting check, have two Normal Users rate the store. In **My store**, select **Name**, **Email**, or **Rating**, choose an order, and click **Apply sort**.
4. Use **Profile** to check the account information and change the password. Sign in again with the new password, then use **Sign out**.

## How the tables fit together

- `users` holds admin, normal user, and store owner accounts. Login emails are unique regardless of capitalization.
- `stores` can reference an owner in `users`. An owner can be assigned to one store.
- `ratings` connects users and stores. Each pair can have one score, from 1 to 5.
- `auth_sessions` tracks active JWTs. Logout removes the current session. Password changes remove every session for that account. Tokens expire after one hour.

PostgreSQL enforces one rating per user and store. An edit updates that same row. The displayed average is calculated from the stored scores, so an edit can change the average while the rating count stays the same.

## API reference

Use `http://127.0.0.1:3000/api` as the base URL. For protected endpoints, send `Authorization: Bearer <token>` using a token from login.

| Method and path | Access | Input and result |
| --- | --- | --- |
| `GET /health` | Public | Checks the database connection. Returns 200 or 503. |
| `POST /auth/signup` | Public | Send `name`, `email`, `address`, and `password`. Creates a Normal User and returns 201 with `user`. |
| `POST /auth/login` | Public | Send `email` and `password`. Returns `token` and `user`. |
| `GET /auth/me` | Any signed-in role | Returns the signed-in `user`. |
| `POST /auth/logout` | Any signed-in role | Revokes the current token and returns 204. |
| `PATCH /auth/password` | Any signed-in role | Send `currentPassword` and `newPassword`. Returns 204. Sign in again afterward. |
| `GET /admin/dashboard` | Admin | Returns the `users`, `stores`, and `ratings` counts. |
| `POST /admin/users` | Admin | Send the signup fields and optional `role` (`admin`, `user`, or `owner`). Defaults to `user`. Returns 201 with `user`. |
| `GET /admin/users` | Admin | Returns `users`. Filter and sort by `name`, `email`, `address`, or `role`. |
| `GET /admin/users/:id` | Admin | Returns `user`. For a Store Owner, includes their store details and average. |
| `POST /admin/stores` | Admin | Send `name`, `email`, `address`, and an optional `ownerId`. Returns 201 with `store`. |
| `PATCH /admin/stores/:id/owner` | Admin | Send `ownerId` from a Store Owner account. Returns the updated `store`. |
| `GET /admin/stores` | Admin | Returns `stores`. Filter by `name`, `email`, or `address`. Sort by those fields or `averageRating`. |
| `GET /stores` | Normal User | Returns `stores` with `averageRating` and `myRating`. Filter by `name` or `address`. Sort by those fields or either rating. |
| `PUT /stores/:id/rating` | Normal User | Send `{"score": 4}` with any integer from 1 to 5. Creates or updates your rating and returns `rating`. |
| `GET /owner/dashboard` | Store Owner | Returns the assigned `store` with its address and average, and all `users` who rated it. Sort users by `name`, `email`, `address`, or `score`. The dashboard uses the length of the returned list as the total rating count. |

Pass filters as query parameters. For example, `/admin/users?role=owner&sortBy=email&order=desc` lists owners by email in descending order. Both admin lists and the Normal User store list accept `search` for a partial match across their text fields. A missing rating is `null`.

Errors return `{"error":"message"}`. Common statuses are 400 for invalid input, 401 for missing or expired authentication, 403 for the wrong role, 404 for missing records, and 409 for duplicate emails or an owner who already has a store.

## Test with Postman

1. Create a Postman environment and add `baseUrl` with value `http://127.0.0.1:3000/api`. Set your request URLs to `{{baseUrl}}/...`. For requests with bodies, choose **Body → raw → JSON**. For protected requests, choose **Authorization → Bearer Token** and use the matching role's token.
2. Check `GET /health`. Log in as your local admin with `POST /auth/login` and save the returned token as `adminToken`. Use `{{adminToken}}` with `GET /auth/me` and the admin endpoints.
3. Call `POST /admin/users` with the four account fields and `"role":"owner"`. Save the returned `user.id` as `ownerId`. Use the same endpoint with a different email and `"role":"user"` to verify admin-created Normal Users.
4. Call `POST /admin/stores` with a 20–60 character name, email, and address. Save `store.id` as `storeId`. Call `PATCH /admin/stores/{{storeId}}/owner` with `{"ownerId": {{ownerId}}}`. Check `GET /admin/users/{{ownerId}}`, both admin lists, and the admin dashboard.
5. Call `POST /auth/signup` with a separate Normal User's account details. Log in as that Normal User and save the token as `userToken`. Call `GET /stores` with `{{userToken}}` and try the `search` and `sortBy` parameters. Send a score to `PUT /stores/{{storeId}}/rating`, then send a different score to the same URL. The rating count stays the same and `myRating` changes.
6. Log in as the Store Owner and save the token as `ownerToken`. Use it on `GET /owner/dashboard` and confirm the list and average reflect the latest rating. Try `PATCH /auth/password` with `{{ownerToken}}` and with `{{userToken}}`, using the respective current and new passwords. Each old token should return 401 on `GET /auth/me`.
7. Log in again. Use the new token on `POST /auth/logout` and confirm that it no longer works on `GET /auth/me`. Also try a rating of 6 (400), a duplicate signup email (409), and the admin dashboard with a Normal User token (403).
