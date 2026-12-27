# iMessage

A full-stack, real-time messaging application built with the MERN stack and TypeScript. It supports authenticated accounts, contacts, persistent groups, profile pictures, and both direct and group conversations.

## Features

- Account registration, email verification, login, and logout
- JWT authentication stored in an HTTP-only cookie
- Protected API routes and role-based protection for administrative user routes
- Send, cancel, accept, and reject contact requests
- View and manage contacts
- Upload profile pictures to Cloudinary
- Create persistent groups, then join or leave groups
- Persist and retrieve both direct and group messages from MongoDB
- Send and receive real-time direct and group messages with Socket.IO
- Display sender names and profile pictures for group messages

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
- Multer
- Cloudinary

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

# Profile-picture uploads
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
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
| Profile | `POST /api/users/profile-pic` | Upload a profile picture as `multipart/form-data` using the `profilePic` field |
| Messages | `GET /api/messages/:id?type=direct` | Retrieve direct-message history for a contact |
| Messages | `GET /api/messages/:id?type=group` | Retrieve group-message history for a group the user belongs to |
| Groups | `POST /api/groups` | Create a persistent group |
| Groups | `PATCH /api/groups/join/:groupId` | Join a group |
| Groups | `PATCH /api/groups/leave/:groupId` | Leave a group |

## Messaging and real-time events

Socket.IO runs on the same backend server and authenticates the handshake with the HTTP-only cookie. The client joins either a deterministic direct-message room based on the two participant IDs or a room named after the selected group ID.

- `join-room` joins the selected direct or group conversation.
- `leave-room` leaves that conversation.
- `send-message` validates membership, stores a message, and broadcasts it to the room.
- `receive-message` delivers the message, including sender information, to connected room members.

Direct conversations are restricted to contacts. Group conversations are restricted to group participants. Message history uses the same authorization rules before returning stored messages.

## Error handling and notifications

API failures return a JSON body with a `status` and a client-safe `message`:

```json
{
  "status": "error",
  "message": "internal server error"
}
```

Invalid input, authentication, authorization, missing resources, conflicts, oversized payloads, and unsupported uploads return an appropriate 4xx status. Unexpected server failures are logged on the server and return the generic message above; implementation details are never returned to the client.

Socket.IO `join-room` and `send-message` acknowledgements use the same `status` and `message` shape. Their handlers validate incoming payloads and catch rejected asynchronous work before returning an `internal server error` response to the callback.

The frontend displays messages through the shared `useErrorSuccess` hook. Pass both the message and a Tailwind background-color class; current error call sites use `bg-red-700`, while success call sites can choose their own style.

```tsx
const showErrorSuccess = useErrorSuccess();

showErrorSuccess('Cannot reach the server', 'bg-red-700');
showErrorSuccess('Group created', 'bg-green-700');
```

## Input validation and query safety

The API type-checks and whitelists client values before using them in Mongoose filters or updates. Do not pass raw `req.body` or `req.query` into `find()`, `findOne()`, or update operations. New endpoints should validate each input field first and build database filters from approved primitive values only.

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
