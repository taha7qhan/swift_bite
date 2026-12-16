# SwiftBite

SwiftBite is a food-ordering web app with a React/Vite frontend, a C++ REST API
powered by Drogon, and a PostgreSQL database.

## Features

- Browse, search, filter, and sort menu items
- Add items to a persistent shopping cart
- Submit delivery details and place an order
- View an order confirmation
- Use the sample menu when the API is unavailable

## Project structure

```text
swift_bite/
├── .vscode/
│   └── settings.json
├── backend/
│   ├── CMakeLists.txt
│   ├── config.example.json
│   └── main.cpp
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── pages/
│       └── services/
├── Swiftbite_Project_Report.pdf
├── .gitignore
└── README.md
```

Generated files such as `frontend/node_modules`, `frontend/dist`, and
`backend/build` are intentionally not part of the source tree in Git.

## Requirements

- Node.js 18 or newer and npm
- CMake 3.20 or newer
- A C++17 compiler
- The Drogon development package and its dependencies, discoverable by CMake
- PostgreSQL

This project has no Python component, so it does not use a Python virtual
environment or `requirements.txt`. Frontend dependencies are declared in
`frontend\package.json` and pinned by `frontend\package-lock.json`; backend
dependencies are managed by CMake and your Drogon installation.

## Database setup

Create a PostgreSQL database, then apply the schema and sample data from the
repository root:

```powershell
psql -U postgres -c "CREATE DATABASE swiftbite;"
psql -U postgres -d swiftbite -f database\schema.sql
psql -U postgres -d swiftbite -f database\seed.sql
```

If the database already exists, skip the `CREATE DATABASE` command.

## Backend setup

From the repository root, create a local configuration file and update its
database connection values for your PostgreSQL installation:

```powershell
Copy-Item backend\config.example.json backend\config.json
```

`backend\config.json` is ignored by Git so local credentials are not committed.
Configure CMake and build the API:

```powershell
cmake -S backend -B backend\build
cmake --build backend\build --config Release
```

Run the backend from the repository root:

```powershell
Push-Location backend\build\Release
.\swiftbite.exe
Pop-Location
```

The multi-configuration executable location can vary by generator. The backend
loads `config.json` from its working directory, so run it from the directory
containing the generated configuration file if your generator uses a different
output path.

The API listens on port `8080` and provides:

- `GET /api/menu`
- `GET /api/categories`
- `POST /api/orders`

## Frontend setup

In a second terminal, install dependencies and start the Vite development server:

```powershell
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite (by default `http://localhost:5173`). The frontend
uses `http://localhost:8080/api` by default. To use a different API base URL,
set `VITE_API_URL` in the frontend environment.

Create a production build with:

```powershell
npm run build
```

## Notes

- The card payment option is a demo selection; the app does not collect card
  details or process payments.
- Never commit `backend/config.json` or put real credentials in
  `backend/config.example.json`.
