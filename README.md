# iMessage

A full-stack, real-time messaging application built with the MERN stack and TypeScript. It provides authenticated user accounts, contact management, one-to-one messaging, and persistent groups.

## Features

- Account registration, email verification, login, and logout
- JWT authentication stored in an HTTP-only cookie
- Protected API routes and role-based protection for administrative user routes
- Send, cancel, accept, and reject contact requests
- View and manage contacts
- Create persistent groups, then join or leave groups
- Persist direct messages in MongoDB
- Load existing messages for a contact
- Send and receive real-time direct messages with Socket.IO

## Tech stack

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Motion
- Socket.IO Client

### Backend

- Node.js
- Express 5
- TypeScript
- MongoDB with Mongoose
- Socket.IO
- JSON Web Tokens
- HTTP-only cookies
- Nodemailer and Mailtrap

## Project structure

```text
iMessage/
├── frontend/       # React client
└── backend/        # Express API, Socket.IO server, and MongoDB models
```

## Prerequisites

- Node.js 22 or later
- npm
- MongoDB (local for development, or a MongoDB Atlas deployment)
- An SMTP provider for verification emails

## Installation

Install the backend dependencies:

```bash
cd backend
npm install
```

Install the frontend dependencies:

```bash
cd frontend
npm install
```

## Environment configuration

Create `backend/.env`. Do not commit this file.

```env
PORT=3000
MODE=DEV
JWT_SECRET=replace-with-a-long-random-secret

# Used outside DEV mode
MONGODB_URI=mongodb+srv://<db_username>:<db_password>@<cluster-host>/
MONGODB_USERNAME=your-database-username
MONGODB_PASSWORD=your-database-password

# Email verification
EMAIL_HOST=your-smtp-host
EMAIL_PORT=your-smtp-port
EMAIL_USER=your-smtp-username
EMAIL_PASS=your-smtp-password
MAILTRAP_TOKEN=your-mailtrap-token
```

With `MODE=DEV`, the server connects to a local MongoDB database named `iMessage` at `mongodb://127.0.0.1:27017/iMessage`. For non-development mode, it uses the MongoDB connection settings above.

## Running locally

Start the backend in one terminal:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

The frontend runs at `http://localhost:5173`, and the backend runs at `http://localhost:3000` by default. Use `localhost` consistently rather than mixing it with `127.0.0.1`, since authentication cookies are host-specific.

## API overview

All protected endpoints require the authentication cookie created at login.

| Area | Endpoint | Purpose |
| --- | --- | --- |
| Authentication | `POST /api/users/signup` | Create an account and send a verification email |
| Authentication | `GET /api/users/verify/:token` | Verify an account |
| Authentication | `POST /api/users/login` | Sign in and set the authentication cookie |
| Authentication | `POST /api/users/logout` | Sign out |
| Current user | `GET /api/users/me` | Retrieve the signed-in user, contacts, and groups |
| Contacts | `GET /api/users/contacts` | Retrieve contacts |
| Requests | `GET /api/requests` | Retrieve pending contact requests |
| Requests | `POST /api/requests` | Send a contact request |
| Requests | `PATCH /api/requests` | Accept or reject a contact request |
| Requests | `PATCH /api/requests/cancel` | Cancel a sent contact request |
| Messages | `GET /api/messages/:contactId` | Retrieve direct-message history |
| Groups | `POST /api/groups` | Create a persistent group |
| Groups | `PATCH /api/groups/join/:groupId` | Join a group |
| Groups | `PATCH /api/groups/leave/:groupId` | Leave a group |

## Real-time messaging

Socket.IO runs on the same backend server and uses the authentication cookie during the handshake. A client joins a deterministic room based on the two participant IDs.

- `join-room` joins the selected contact's direct-message room.
- `leave-room` leaves that room.
- `send-message` stores a message and broadcasts it to the room.
- `receive-message` delivers a new message to connected room members.

Only authenticated contacts are authorized to join a direct-message room or send messages to one another.

## Scripts

### Backend

```bash
npm run dev      # Start the TypeScript development server
npm run build    # Compile TypeScript
npm start        # Run the compiled server
```

### Frontend

```bash
npm run dev      # Start the Vite development server
npm run build    # Type-check and build for production
npm run lint     # Run ESLint
npm run preview  # Preview the production build
```
