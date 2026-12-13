# PULSE — Event Ticket Booking Platform

<p align="center">
  <strong>Discover. Experience. Remember.</strong>
</p>

PULSE is a full-stack event discovery and ticket-booking application. Users can explore upcoming events, search and filter listings, view event details, book tickets, and manage their reservations. Administrators have a dedicated dashboard for creating and managing events and ticket inventory.

The application is built with a React + Vite frontend and a Node.js + Express REST API backed by MongoDB and Mongoose.

---

## Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Repository Structure](#repository-structure)
- [Database Design](#database-design)
  - [Models Directory](#models-directory)
  - [Entity Relationship Diagram](#entity-relationship-diagram)
  - [Booking and Seat-Inventory Flow](#booking-and-seat-inventory-flow)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Authentication and Authorization](#authentication-and-authorization)
- [Validation and Business Rules](#validation-and-business-rules)
- [Testing](#testing)
- [Deployment](#deployment)
- [AI Usage](#ai-usage)
- [Future Improvements](#future-improvements)

---

## Features

### User features

- Register and log in using JWT-based authentication.
- Browse upcoming events by category.
- Search events by title, description, venue, or location.
- Filter events by category, date range, and price range.
- Sort events by date or ticket price.
- View event descriptions, schedules, venue, location, ticket price, and seat availability.
- Select a ticket quantity and book an event.
- View booking history and upcoming experiences in a personal dashboard.
- Cancel eligible bookings before the event starts.

### Administrator features

- Access a role-protected admin dashboard.
- View event listings and event overview statistics.
- Create and update events.
- Add seats to upcoming events.
- Search, filter, sort, and paginate event listings.
- Delete events that have no booking history.
- Archive events that have booking history, preserving historical booking references.

### Application and UX

- Responsive React interface.
- Editorial-inspired visual design with a hybrid light and dark visual treatment.
- Reusable UI components and shared application layout.
- Route-level lazy loading with `React.lazy` and `Suspense`.
- Loading, error, and empty states.
- Toast notifications and booking interaction effects.

---

## Technology Stack

### Frontend

| Technology | Role |
|---|---|
| React 19 | UI library |
| JavaScript / JSX | Application language |
| Vite | Development server and production build |
| Tailwind CSS 3 | Styling |
| React Router DOM | Client-side routing |
| Axios | HTTP client and API integration |
| TanStack Query | Installed server-state library |
| Framer Motion | UI animations |
| Lucide React | Icons |
| React Hot Toast | Notifications |
| Canvas Confetti | Confetti effects |

### Backend

| Technology | Role |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API framework |
| MongoDB | Document database |
| Mongoose | MongoDB object modeling |
| JSON Web Token (`jsonwebtoken`) | Authentication tokens |
| bcrypt | Password hashing |
| Zod | Request validation |
| Helmet | HTTP security headers |
| CORS | Cross-origin request handling |
| Morgan | HTTP request logging |

### Development and deployment

| Tool | Role |
|---|---|
| Git and GitHub | Version control and source hosting |
| ESLint | Frontend linting |
| Vitest | Backend unit and integration test runner |
| Supertest | HTTP endpoint testing |
| Railway | Backend hosting |
| Vercel | Frontend hosting |

---

## Architecture

The application uses a client-server architecture. The React frontend sends HTTP requests to the Express API. The backend validates requests, applies authentication and authorization, executes business logic, and accesses MongoDB through Mongoose models.

```mermaid
flowchart TD
    PERSON["User / Administrator"]

    subgraph FRONTEND["Frontend — React + Vite"]
        PAGES["Pages and UI Components"]
        ROUTER["React Router"]
        AUTHCTX["Authentication Context"]
        AXIOS["Axios API Client"]
    end

    subgraph BACKEND["Backend — Node.js + Express"]
        API["Express API Routes"]
        AUTH["Authentication / Admin Middleware"]
        VALIDATORS["Zod Validators"]
        CONTROLLERS["Controllers"]
        SERVICES["Services"]
        MODELS["Mongoose Models"]
    end

    MONGO[("MongoDB")]

    PERSON --> PAGES
    PAGES --> ROUTER
    ROUTER --> AUTHCTX
    ROUTER --> AXIOS
    AXIOS <-->|"HTTP / JSON"| API
    API --> AUTH
    AUTH --> VALIDATORS
    VALIDATORS --> CONTROLLERS
    CONTROLLERS --> SERVICES
    SERVICES --> MODELS
    MODELS <-->|"Queries and documents"| MONGO
```

### Backend request lifecycle

1. A frontend page makes an API request through the Axios client.
2. Express routes the request to the relevant controller.
3. Authentication middleware verifies the JWT on protected routes.
4. Admin middleware checks the user's role on administrator-only routes.
5. Zod validates request data where the route uses a schema.
6. Controllers call service functions for application operations.
7. Services read or update MongoDB through Mongoose models.
8. The API returns a JSON response to the frontend.

---

## Repository Structure

The following tree reflects the uploaded project archives. The frontend and backend are separate applications with their own `package.json` files.

```text
PULSE/
│
├── Backend/
│   ├── scripts/
│   │   └── seed.js
│   │
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── env.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── booking.controller.js
│   │   │   └── event.controller.js
│   │   │
│   │   ├── middlewares/
│   │   │   ├── admin.middleware.js
│   │   │   ├── auth.middleware.js
│   │   │   └── error.middleware.js
│   │   │
│   │   ├── models/
│   │   │   ├── booking.model.js
│   │   │   ├── event.model.js
│   │   │   └── user.model.js
│   │   │
│   │   ├── repositories/
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── booking.routes.js
│   │   │   ├── event.routes.js
│   │   │   ├── health.routes.js
│   │   │   └── index.js
│   │   │
│   │   ├── services/
│   │   │   ├── auth.service.js
│   │   │   ├── booking.service.js
│   │   │   └── event.service.js
│   │   │
│   │   ├── utils/
│   │   ├── validators/
│   │   │   ├── auth.validator.js
│   │   │   ├── booking.validator.js
│   │   │   └── event.validator.js
│   │   │
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   │   ├── integration/
│   │   │   ├── auth.login.test.js
│   │   │   ├── auth.middleware.test.js
│   │   │   ├── auth.register.test.js
│   │   │   ├── booking.test.js
│   │   │   ├── event.test.js
│   │   │   ├── frontend-contract.test.js
│   │   │   └── health.test.js
│   │   │
│   │   ├── unit/
│   │   │   ├── database.test.js
│   │   │   └── user.model.test.js
│   │   │
│   │   └── setup.js
│   │
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── vitest.config.mjs
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── common/
│   │   │   │   └── Logo.jsx
│   │   │   ├── events/
│   │   │   │   └── EventCard.jsx
│   │   │   ├── layout/
│   │   │   │   ├── AppLayout.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   └── Navbar.jsx
│   │   │   └── ui/
│   │   │       ├── Badge.jsx
│   │   │       ├── Button.jsx
│   │   │       ├── Card.jsx
│   │   │       ├── Input.jsx
│   │   │       ├── Loader.jsx
│   │   │       └── SectionHeading.jsx
│   │   │
│   │   ├── context/
│   │   │   ├── auth-context.js
│   │   │   ├── AuthContext.jsx
│   │   │   └── useAuth.js
│   │   │
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   ├── axios.js
│   │   │   ├── eventImages.js
│   │   │   └── utils.js
│   │   │
│   │   ├── pages/
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── DesignPreview.jsx
│   │   │   ├── EventDetailsPage.jsx
│   │   │   ├── EventsPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── PlaceholderPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   │
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
│
└── README.md
```

---

# Database Design

PULSE uses three primary MongoDB collections represented by Mongoose models:

- `User`
- `Event`
- `Booking`

The model definitions are located in `Backend/src/models/`.

## Models Directory

```text
Backend/
└── src/
    └── models/
        ├── user.model.js
        ├── event.model.js
        └── booking.model.js
```

### Model responsibilities

| Model | Responsibility |
|---|---|
| `user.model.js` | Stores user identity, email, password hash, and role |
| `event.model.js` | Stores event information, schedule, pricing, seat inventory, and archive status |
| `booking.model.js` | Stores the user-event relationship, ticket quantity, booking amount, date, and status |

### 1. User Model — `user.model.js`

| Field | Type | Rules / Purpose |
|---|---|---|
| `_id` | ObjectId | MongoDB document identifier |
| `name` | String | Required, trimmed, minimum 2 characters |
| `email` | String | Required, unique, lowercase, trimmed, email format |
| `password` | String | Required, minimum 8 characters, excluded from query results by default (`select: false`) |
| `role` | String | `user` or `admin`; defaults to `user` |
| `createdAt` | Date | Added by Mongoose timestamps |
| `updatedAt` | Date | Added by Mongoose timestamps |

### 2. Event Model — `event.model.js`

| Field | Type | Rules / Purpose |
|---|---|---|
| `_id` | ObjectId | MongoDB document identifier |
| `eventCode` | String | Required, unique, uppercase, trimmed |
| `title` | String | Required, trimmed, minimum 3 characters |
| `description` | String | Required, trimmed |
| `category` | String | Required, trimmed, lowercase |
| `venue` | String | Required, trimmed |
| `location` | String | Required, trimmed |
| `startsAt` | Date | Required event start time |
| `endsAt` | Date | Required event end time |
| `price` | Number | Required, minimum 0 |
| `totalSeats` | Number | Required, positive integer |
| `availableSeats` | Number | Required, integer, minimum 0 |
| `isArchived` | Boolean | Defaults to `false` |
| `createdAt` | Date | Added by Mongoose timestamps |
| `updatedAt` | Date | Added by Mongoose timestamps |

**Event indexes defined in the schema:**

- `startsAt`
- `category` + `startsAt`
- Text index on `title` and `description`

### 3. Booking Model — `booking.model.js`

| Field | Type | Rules / Purpose |
|---|---|---|
| `_id` | ObjectId | MongoDB document identifier |
| `user` | ObjectId | Required reference to `User`; indexed |
| `event` | ObjectId | Required reference to `Event`; indexed |
| `ticketCount` | Number | Required positive integer |
| `totalPrice` | Number | Required, minimum 0 |
| `bookingDate` | Date | Defaults to the current date/time |
| `status` | String | `confirmed` or `cancelled`; defaults to `confirmed` |
| `createdAt` | Date | Added by Mongoose timestamps |
| `updatedAt` | Date | Added by Mongoose timestamps |

**Booking indexes defined in the schema:**

- `user` + `bookingDate` (descending)
- `event` + `status`

---

## Entity Relationship Diagram

A user can make multiple bookings, and an event can be associated with multiple bookings. Each booking references exactly one user and one event.

```mermaid
erDiagram
    USER ||--o{ BOOKING : makes
    EVENT ||--o{ BOOKING : has

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role
        date createdAt
        date updatedAt
    }

    EVENT {
        ObjectId _id PK
        string eventCode UK
        string title
        string description
        string category
        string venue
        string location
        date startsAt
        date endsAt
        number price
        number totalSeats
        number availableSeats
        boolean isArchived
        date createdAt
        date updatedAt
    }

    BOOKING {
        ObjectId _id PK
        ObjectId user FK
        ObjectId event FK
        number ticketCount
        number totalPrice
        date bookingDate
        string status
        date createdAt
        date updatedAt
    }
```

### Relationship view

```mermaid
flowchart LR
    U["USER<br/>One user"]
    B["BOOKING<br/>Reservation record"]
    E["EVENT<br/>One event"]

    U -->|"1 to many"| B
    E -->|"1 to many"| B
```

The `Booking` model is the linking entity between users and events. Its `user` and `event` fields are MongoDB ObjectId references using Mongoose `ref` values.

## Booking and Seat-Inventory Flow

Booking creation and cancellation are implemented in `Backend/src/services/booking.service.js`.

```mermaid
flowchart TD
    A["User submits event and ticket quantity"]
    B["Validate event and booking eligibility"]
    C{"Event exists, is active, upcoming,<br/>and has enough seats?"}
    D["Start MongoDB transaction"]
    E["Atomically decrement availableSeats"]
    F["Create confirmed Booking"]
    G["Commit transaction"]
    H["Return booking confirmation"]
    X["Reject request"]

    A --> B --> C
    C -->|No| X
    C -->|Yes| D --> E --> F --> G --> H
```

### Cancellation flow

```mermaid
flowchart TD
    A["User requests cancellation"]
    B["Find booking belonging to user"]
    C{"Booking confirmed<br/>and event has not started?"}
    D["Start / continue transaction"]
    E["Mark booking cancelled"]
    F["Restore ticketCount to availableSeats"]
    G["Commit transaction"]
    H["Return cancellation confirmation"]
    X["Reject cancellation"]

    A --> B --> C
    C -->|No| X
    C -->|Yes| D --> E --> F --> G --> H
```

The service uses MongoDB transactions and conditional updates to protect seat inventory against competing booking and cancellation requests. MongoDB must therefore run on a deployment that supports transactions, such as a replica set or MongoDB Atlas.

---

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB running locally as a replica set, or a MongoDB Atlas deployment that supports transactions
- Git

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd PULSE
```

### 2. Configure and run the backend

```bash
cd Backend
npm install
```

Create a `.env` file in `Backend/` using `.env.example` as a starting point.

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb://127.0.0.1:27017/booking_system

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d

CLIENT_URL=http://localhost:5173
```

The backend requires `MONGODB_URI` and `JWT_SECRET`. `PORT`, `NODE_ENV`, `JWT_EXPIRES_IN`, and `CLIENT_URL` have defaults in the backend environment configuration.

Start the development server:

```bash
npm run dev
```

The API will normally be available at:

```text
http://localhost:5000
```

### 3. Seed the database

The seed script creates an initial admin account and inserts three sample events if they do not already exist.

The seed script additionally requires these variables in `Backend/.env`:

```env
ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=use_a_strong_password
```

Run:

```bash
npm run seed
```

The script checks whether the admin and sample events already exist before inserting them. Keep the admin password private and do not commit it.

### 4. Configure and run the frontend

Open a second terminal:

```bash
cd Frontend
npm install
```

Create `Frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start Vite:

```bash
npm run dev
```

The frontend is normally available at:

```text
http://localhost:5173
```

### Frontend scripts

Run these commands from `Frontend/`:

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run lint` | Runs ESLint |
| `npm run build` | Creates the production build in `dist/` |
| `npm run preview` | Serves the production build locally |

### Backend scripts

Run these commands from `Backend/`:

| Command | Description |
|---|---|
| `npm run dev` | Starts the server with Nodemon |
| `npm start` | Starts the server with Node.js |
| `npm run seed` | Seeds the admin account and sample events |
| `npm test` | Runs the Vitest suite |
| `npm run test:watch` | Runs Vitest in watch mode |
| `npm run test:coverage` | Runs Vitest with coverage |

---

## Environment Variables

### Backend

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs |
| `NODE_ENV` | No | Defaults to `development` |
| `PORT` | No | Defaults to `5000` |
| `JWT_EXPIRES_IN` | No | Defaults to `1d` |
| `CLIENT_URL` | No | Defaults to `http://localhost:5173` |
| `ADMIN_NAME` | For seeding | Initial admin's name |
| `ADMIN_EMAIL` | For seeding | Initial admin's email |
| `ADMIN_PASSWORD` | For seeding | Initial admin's password |

`ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are read by `scripts/seed.js`; they are not part of the required variables in the runtime environment configuration.

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL used by the Axios API client |

Vite exposes `VITE_` variables in the browser bundle. Do not put database credentials, JWT signing secrets, or other private credentials in frontend environment variables.

---

## API Reference

The backend mounts its API routes under `/api`.

### Base URLs

Local:

```text
http://localhost:5000/api
```

Production backend:

```text
https://bookingsystem-production-7bb9359b.up.railway.app/api
```

### Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Returns API health status |

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a user |
| POST | `/auth/login` | Public | Log in |
| GET | `/auth/me` | Authenticated | Return the current user |

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/events` | Public | List and filter events |
| GET | `/events/search` | Public | Search and filter events |
| GET | `/events/:id` | Public | Get event details |
| POST | `/events` | Admin | Create an event |
| PUT | `/events/:id` | Admin | Update an event |
| DELETE | `/events/:id` | Admin | Delete or archive an event |
| POST | `/events/:id/add-seats` | Admin | Increase event seat capacity |
| POST | `/events/:id/book` | Authenticated | Book tickets for an event |

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Authenticated | Create a booking |
| GET | `/bookings/my` | Authenticated | Get the current user's bookings |
| GET | `/bookings/me` | Authenticated | Alias for the current user's bookings |
| PATCH | `/bookings/:id/cancel` | Authenticated | Cancel a booking |
| POST | `/bookings/:id/cancel` | Authenticated | Cancellation alias |

### Event search parameters

Both `GET /events` and `GET /events/search` use the event-listing validator.

| Parameter | Description |
|---|---|
| `search` | Searches title, description, venue, and location |
| `category` | Filters by category |
| `startDate` | Earliest event start date |
| `endDate` | Latest event start date |
| `minPrice` | Minimum ticket price |
| `maxPrice` | Maximum ticket price |
| `page` | Page number; defaults to `1` |
| `limit` | Page size; defaults to `10`, maximum `100` |
| `sort` | `date`, `-date`, `price`, or `-price` |

Example:

```http
GET /api/events/search?category=music&minPrice=500&maxPrice=2000&page=1&limit=10&sort=price
```

### Booking request formats

The booking controller supports two booking routes.

**Create booking using the bookings resource:**

```http
POST /api/bookings
Content-Type: application/json
Authorization: Bearer <JWT>
```

```json
{
  "eventId": "EVENT_OBJECT_ID",
  "ticketCount": 2
}
```

**Book directly through an event:**

```http
POST /api/events/EVENT_OBJECT_ID/book
Content-Type: application/json
Authorization: Bearer <JWT>
```

```json
{
  "tickets": 2
}
```

Protected requests use the following header:

```http
Authorization: Bearer <JWT>
```

---

## Authentication and Authorization

PULSE uses JWT authentication.

- Registration creates a user account.
- Login returns authentication data, including a JWT.
- The frontend stores the token in browser `localStorage` under the key `pulse_token`.
- The Axios request interceptor attaches the token as a Bearer token when present.
- The backend authentication middleware verifies protected requests.
- Admin-only event operations additionally pass through the admin authorization middleware.
- The backend remains responsible for enforcing access control; frontend route guards are a user-interface layer, not a security boundary.

### Role access

| Role | Access |
|---|---|
| Public visitor | Public event discovery, event details, registration, and login |
| Authenticated user | Personal dashboard, booking, booking history, and eligible cancellation |
| Admin | User capabilities plus event administration |

---

## Validation and Business Rules

### User accounts

- Names are required and trimmed.
- Email addresses are required, normalized to lowercase, and unique.
- Passwords must contain at least eight characters.
- Password fields are excluded from ordinary Mongoose query results by default.
- Roles are restricted to `user` and `admin`.

### Events

- Event codes are unique and normalized to uppercase.
- Categories are normalized to lowercase.
- Event start and end dates are required.
- Event end time must be later than start time.
- New events must start in the future.
- Ticket price cannot be negative.
- Total seat count must be a positive integer.
- Available seat count cannot be negative.
- Public event listings exclude archived events and events that have already started.

### Bookings

- A booking requires a valid event ID and a positive integer ticket count.
- A booking cannot be made for an archived, missing, or already-started event.
- Requested tickets cannot exceed available seats.
- The backend calculates and stores `totalPrice`.
- Booking creation and seat deduction occur in a MongoDB transaction.
- A conditional inventory update prevents overbooking when multiple booking requests compete for the remaining seats.
- Users can retrieve their own bookings.
- A user can cancel only their own confirmed booking, and only before the event starts.
- Cancellation marks the booking as `cancelled` and restores its ticket count to the event's available seats.
- Cancellation and seat restoration occur in a MongoDB transaction.

### Event deletion and archival

When an administrator deletes an event:

- If the event has booking history, it is archived (`isArchived: true`) so historical booking references remain meaningful.
- If the event has no booking history, it is permanently deleted.

---

## Testing

### Backend automated tests

The backend uses Vitest and Supertest. The uploaded backend project includes these test files:

**Integration tests**

- `auth.login.test.js`
- `auth.middleware.test.js`
- `auth.register.test.js`
- `booking.test.js`
- `event.test.js`
- `frontend-contract.test.js`
- `health.test.js`

**Unit tests**

- `database.test.js`
- `user.model.test.js`

Run the suite from `Backend/`:

```bash
npm test
```

Other test commands:

```bash
npm run test:watch
npm run test:coverage
```

### Frontend checks

Run from `Frontend/`:

```bash
npm run lint
npm run build
```

The frontend lint and production build were run successfully during the project verification process.

### Manual verification checklist

- [ ] Registration and login work.
- [ ] Session restoration works after refreshing the page.
- [ ] Unauthenticated visitors cannot access protected user pages.
- [ ] Non-admin users cannot access admin functionality.
- [ ] Event listing, search, filtering, sorting, and pagination work.
- [ ] Event detail pages load the selected event.
- [ ] Booking creates a confirmed reservation and reduces available seats.
- [ ] The user dashboard displays the user's bookings.
- [ ] Eligible cancellation changes booking status and restores seats.
- [ ] Admin event creation and editing work.
- [ ] Admin seat additions update event inventory.
- [ ] Event deletion and archival behave according to booking history.
- [ ] The application works at mobile, tablet, and desktop widths.

Only mark manual checks as complete after personally verifying them in the deployed or local application.

---

## Deployment

The current deployment arrangement uses separate hosting for the frontend and backend.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Railway |
| Database | MongoDB |

### Frontend — Vercel

The Vite frontend uses:

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` |

Configure this environment variable in the Vercel project:

```env
VITE_API_BASE_URL=https://bookingsystem-production-7bb9359b.up.railway.app/api
```

The root-level `Frontend/vercel.json` contains a rewrite to `index.html` so React Router routes can be loaded directly and refreshed.

### Backend — Railway

The backend production base URL is:

```text
https://bookingsystem-production-7bb9359b.up.railway.app/
```

The frontend uses the `/api` prefix for API requests.

Configure backend secrets and environment variables in Railway, not in the frontend. Set `CLIENT_URL` to the deployed frontend origin so the backend's CORS configuration allows the production frontend.

### Database — MongoDB

The backend connects to MongoDB using `MONGODB_URI`. Use a MongoDB deployment that supports transactions because booking and cancellation operations use MongoDB sessions and transactions.

---

## AI Usage

AI tools were used as development assistants during parts of the project. They supported technical exploration and implementation, while the application code was integrated and checked within the project.

### Areas where AI assistance was used

- Discussing application architecture and REST API design.
- Troubleshooting development, lint, and production-build errors.
- Exploring authentication, authorization, and route-protection approaches.
- Improving component organization and frontend implementation.
- Refining interface layout, responsive behavior, and user experience.
- Reviewing booking, cancellation, and seat-inventory workflows.
- Preparing and improving project documentation.

AI suggestions were reviewed and adapted to the existing codebase. Generated suggestions were not treated as a substitute for understanding, integration, or testing.

### Development verification

The frontend was checked using ESLint and a Vite production build. The backend repository also contains unit and integration tests using Vitest and Supertest.

If the project submission requires original AI conversation records, include the actual exported conversations in a clearly named folder and reference that folder here. Do not fabricate conversation transcripts or claim that exports are included when they are not.

---

## Future Improvements

Possible future enhancements include:

- Payment gateway integration.
- QR-code ticket generation and verification.
- Email booking confirmations and reminders.
- Event reviews and ratings.
- Personalized event recommendations.
- More detailed administrator analytics.
- Automated end-to-end frontend tests.

---

## License

This project was developed as an event ticket-booking application.

---
## Live Links

Frontend : https://booking-system-umber-iota.vercel.app/
Backend : https://bookingsystem-production-7bb9359b.up.railway.app/api

---

For Backend Health Check: https://bookingsystem-production-7bb9359b.up.railway.app/api/health

---

<p align="center">
  <strong>PULSE</strong><br>
  Discover your next experience.
</p>
