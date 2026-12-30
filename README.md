# iMessage

A full-stack, real-time messaging application built with React, Express, MongoDB, and TypeScript. It supports email-verified accounts, contacts through friend requests, persistent groups, and both direct and group conversations over Socket.IO.

# Screenshots

<img src="assets/scr-1.png" width="45%">
<img src="assets/scr-3.png" width="45%">
<img src="assets/scr-2.png" width="45%">

# Architecture

<img src="assets/arch.png">

## Features

- Registration, email verification, and login
- JWT authentication stored in an HTTP-only cookie
- Send, cancel, accept, and reject contact requests
- View and remove contacts
- Create, join, and leave persistent groups
- Real-time direct and group messaging with stored history
- Live room updates when you create, join, or leave a group, accept a request, or remove a contact
- Custom token bucket rate limiter on the API
- Unread message counts for contacts and groups
- Sender names and avatars in group chats
- Upload profile and group pictures, stored on Cloudinary
- Custom page for unknown routes
- Logout through the API
- Role-based protection for admin user routes

## Tech stack

**Frontend:** React 19, TypeScript, Vite, React Router, Tailwind CSS, Motion, Socket.IO Client

**Backend:** Node.js, Express 5, TypeScript, MongoDB with Mongoose, Socket.IO, JSON Web Tokens, bcrypt, Nodemailer, Mailtrap, Multer, Cloudinary

**Design:** Figma

## Project structure

```text
iMessage/
├── frontend/       # React client
└── backend/        # Express API, Socket.IO server, and MongoDB models
```

## Getting started

### Prerequisites

- Node.js 22 or later
- npm
- MongoDB running locally
- A Mailtrap account (sandbox for development, API token for production)
- A Cloudinary account for profile and group pictures

### Installation

```bash
git clone https://github.com/roankraj/iMessage.git
cd iMessage

cd backend && npm install
cd ../frontend && npm install
```

### Environment variables

Create `backend/.env`. Do not commit this file.

```env
PORT=3000
MODE=DEV
JWT_SECRET=replace-with-a-long-random-secret

# Email: Mailtrap sandbox (used unless MODE=PROD)
EMAIL_HOST=your-smtp-host
EMAIL_PORT=your-smtp-port
EMAIL_USER=your-smtp-username
EMAIL_PASS=your-smtp-password

# Email: Mailtrap sending API (used when MODE=PROD)
MAILTRAP_TOKEN=your-mailtrap-token

# Profile-picture uploads
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

The server currently always connects to `mongodb://127.0.0.1:27017/iMessage`. `MODE` only changes how email is sent: `PROD` sends real emails through Mailtrap's API, and anything else uses the SMTP sandbox. Emails are sent from `no-reply@ronakraj.site`, so change that address in `userController.ts` if you use your own domain.

### Running locally

Start each app in its own terminal:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

The frontend runs at `http://localhost:5173` and the backend at `http://localhost:3000`. Use `localhost` rather than `127.0.0.1` in the browser, since authentication cookies are host-specific.

## API overview

Every endpoint except signup, verify, login, logout, and `/health` requires the authentication cookie.

| Area           | Endpoint                              | Purpose                                                                  |
| -------------- | ------------------------------------- | ------------------------------------------------------------------------ |
| Health         | `GET /health`                         | Check that the server is up                                              |
| Authentication | `POST /api/users/signup`              | Create an account and send a verification email                          |
| Authentication | `GET /api/users/verify/:token`        | Verify an account                                                        |
| Authentication | `POST /api/users/login`               | Sign in and set the cookie                                               |
| Authentication | `POST /api/users/logout`              | Sign out                                                                 |
| Current user   | `GET /api/users/me`                   | Get the signed-in user, contacts, and groups                             |
| Profile        | `POST /api/users/profile-pic`         | Upload an image (`multipart/form-data`, field `profilePic`, max 8 MB)    |
| Contacts       | `GET /api/users/contacts`             | List contacts                                                            |
| Contacts       | `DELETE /api/users/contacts`          | Remove a contact (`contactId` in the body)                               |
| Requests       | `GET /api/requests`                   | List pending requests                                                    |
| Requests       | `POST /api/requests`                  | Send a request                                                           |
| Requests       | `PATCH /api/requests`                 | Accept or reject a request                                               |
| Requests       | `PATCH /api/requests/cancel`          | Cancel a sent request                                                    |
| Messages       | `GET /api/messages/:id?type=direct`   | Get direct-message history with a contact                                |
| Messages       | `GET /api/messages/:id?type=group`    | Get history for a group you belong to                                    |
| Groups         | `POST /api/groups`                    | Create a group                                                           |
| Groups         | `PATCH /api/groups/join/:groupId`     | Join a group                                                             |
| Groups         | `PATCH /api/groups/leave/:groupId`    | Leave a group                                                            |
| Groups         | `POST /api/groups/group-pic/:groupId` | Upload a group image (`multipart/form-data`, field `groupPic`, max 8 MB) |

## Rate limiting

Requests to the API, including `/health`, pass through an in-memory token bucket. Each IP address can burst up to 100 requests and regains 2 tokens per second. Requests over the limit get `429`. Socket.IO traffic is not rate limited.

## Real-time events

Socket.IO shares the backend server and authenticates the handshake with the HTTP-only cookie. On connection, the server adds the socket to one room per contact and one per group.

| Event             | Direction        | Payload                                                                |
| ----------------- | ---------------- | ---------------------------------------------------------------------- |
| `ready`           | Server to client | None. Rooms are joined and the client can send                         |
| `send-message`    | Client to server | `{ id, group, message }`, with a `{ status, message }` acknowledgement |
| `receive-message` | Server to client | `{ _id, roomId, sender: { _id, username }, text }`                     |
| `join-room`       | Client to server | `{ id, group }`, with a `{ status, message }` acknowledgement          |
| `leave-room`      | Client to server | `{ id, group }`                                                        |

`id` is the contact ID or group ID. Messages are limited to 2000 characters. The server checks contact or group membership before storing a message, and applies the same rule to `join-room` and history requests. When someone leaves a group or removes a contact, the server also removes the affected sockets from that room.

## Error handling

API failures return a `status` and a client-safe `message`:

```json
{
  "status": "error",
  "message": "internal server error"
}
```

Unexpected server errors are logged and return the generic message above.

In the frontend, use the `useErrorSuccess` hook with a message and a Tailwind background class. A red class shows the message as an error; any other color currently shows only "success".

```tsx
const showErrorSuccess = useErrorSuccess();

showErrorSuccess('Cannot reach the server', 'bg-red-700');
```

## Security

- Passwords are hashed with bcrypt
- Helmet, XSS sanitizing, and HTTP parameter pollution protection
- Client input is type-checked before it reaches database queries. Never pass raw `req.body` or `req.query` to Mongoose

## Scripts

| Folder     | Command           | Purpose                             |
| ---------- | ----------------- | ----------------------------------- |
| `backend`  | `npm run dev`     | Start the development server        |
| `backend`  | `npm run build`   | Compile TypeScript                  |
| `backend`  | `npm start`       | Run the compiled server             |
| `frontend` | `npm run dev`     | Start the Vite development server   |
| `frontend` | `npm run build`   | Type-check and build for production |
| `frontend` | `npm run lint`    | Run ESLint                          |
| `frontend` | `npm run preview` | Preview the production build        |

## Known limitations

- Server, client, database, and verification link URLs are hard-coded to local addresses
- A joined group appears in the sidebar only after a reload
- The sender of a contact request sees the new contact only after a reload
- If the verification email fails, signup returns an error but the account is still created
- Rate limit buckets reset on restart, and behind a reverse proxy all users share one bucket

## Roadmap

- Anonymous chat rooms with temporary usernames
- Media and voice messages
- Voice and video calls
- End-to-end encryption
- Redis integration (client is set up but not connected yet)
