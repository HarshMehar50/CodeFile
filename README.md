# CodeFile

An online code editor. Sign up, create projects, and write and run code in
Python, JavaScript, Java, C, C++, Go and Bash from the browser.

## Features

- Accounts with hashed passwords and logins that last 7 days
- Private projects: create, rename, save and delete
- Code editor with syntax highlighting (Monaco, the editor inside VS Code)
- Program input, output, and compile and runtime errors
- Code runs in a sandbox with time, memory and output limits and no internet access
- Limits on login attempts, signups and code runs

## How it works

| Folder | What it is | Built with |
|---|---|---|
| `frontend/` | The website | React, Vite, Monaco |
| `backend/` | The API | Express, MongoDB (Mongoose), JWT |
| `piston/` | Runs users' code | [Piston](https://github.com/engineer-man/piston) in Docker |

The browser talks only to the backend. The backend sends code to Piston and
returns the result.

## Setup

You need [Node.js](https://nodejs.org) 22.12 or newer,
[Docker Desktop](https://www.docker.com/products/docker-desktop/), and a MongoDB
database (a free [Atlas](https://www.mongodb.com/atlas) cluster or a local one).

### 1. Code runner

```
cd piston
docker compose up -d
node install-languages.js python node
```

The Piston image is a download of about 330 MB. Languages are downloaded
separately, only once:

| Name | Languages | Download |
|---|---|---|
| `bash` | Bash | 5 MB |
| `node` | JavaScript | 45 MB |
| `go` | Go | 123 MB |
| `java` | Java | 186 MB |
| `python` | Python | 221 MB |
| `gcc` | C and C++ | 690 MB |

Run `node install-languages.js` without names to see what is installed.

### 2. Backend

```
cd backend
npm install
```

Copy `.env.example` to `.env` and fill it in:

| Setting | Meaning |
|---|---|
| `PORT` | Port of the backend, normally `3000` |
| `CLIENT_URL` | Address of the website. Browsers on other sites are refused |
| `MONGO_URI` | MongoDB connection string, including the database name (`/codefile`) |
| `JWT_SECRET` | Long random text that signs logins. `.env.example` shows how to make one |
| `PISTON_URL` | Address of the code runner, normally `http://127.0.0.1:2000` |

Never commit `.env`: it contains your database password.

### 3. Frontend

```
cd frontend
npm install
```

## Running it

Start Docker Desktop, which also starts Piston. Then use two terminals:

```
cd backend
npm start
```

```
cd frontend
npm run dev
```

Open http://localhost:5173.

In the editor, `Ctrl+S` saves and `Ctrl+Enter` runs. If a program reads input,
type all of it in the Input box before running.

## API

Routes marked 🔒 need the header `Authorization: Bearer <token>`.

| Route | What it does |
|---|---|
| `POST /signup` | Create an account: `fullName`, `email`, `password` |
| `POST /login` | Log in with `email` and `password`; returns a `token` |
| `GET /me` 🔒 | The logged-in user |
| `GET /languages` | Supported languages |
| `GET /projects` 🔒 | Your projects, most recently edited first |
| `POST /projects` 🔒 | Create a project: `name`, `language` |
| `GET /projects/:id` 🔒 | One project with its code |
| `PATCH /projects/:id` 🔒 | Change `name` or `code` |
| `DELETE /projects/:id` 🔒 | Delete a project |
| `POST /run` 🔒 | Run code: `language`, `code` and optional `input` |

## Limits

| What | Limit |
|---|---|
| Wrong passwords | 5 per account and 30 in total, per address every 15 minutes |
| Signups | 20 per address every hour |
| Code runs | 20 per user every minute |
| Running time | 10 seconds, plus up to 20 seconds to compile |
| Memory | 256 MB |
| Code size | 100,000 characters |

The first three are counted in memory, so restarting the backend resets them.

## Troubleshooting

| Problem | Fix |
|---|---|
| `mongoose connect error` in the backend | With Atlas, add your current IP address under Network Access |
| "Can't reach the server" on the website | Start the backend, and check that `CLIENT_URL` matches the website's address exactly |
| "The code runner is not available right now" | Start Docker Desktop and run `docker compose up -d` in `piston/` |
| "… is not installed on the code runner yet" | Install it with `node install-languages.js <name>` in `piston/` |
| `Found another Vite dev process` or `Port 5173 is already in use` | Close the other terminal or program using that port |
