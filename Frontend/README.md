
# PULSE — Event Booking Platform

PULSE is a modern event discovery and ticket-booking platform designed to make finding, exploring, and booking events effortless. It provides an intuitive experience for users while offering administrators tools to manage events and ticket availability.

The frontend is built with React and Vite, featuring a responsive editorial-inspired interface, smooth animations, and integration with a REST API backend.

## Features

### User Experience

- **Event Discovery:** Browse upcoming events across multiple categories, including Music, Technology, Comedy, Sports, Art, and Business.
- **Search & Filtering:** Search events, filter by category, and sort by date or ticket price.
- **Event Details:** Explore event descriptions, schedules, venues, locations, ticket prices, and seat availability.
- **Ticket Booking:** Select ticket quantities and book events with backend integration.
- **User Dashboard:** View booking history, upcoming events, ticket statistics, and booking details.
- **Booking Cancellation:** Cancel eligible upcoming bookings.
- **Authentication:** Register, log in, and maintain authenticated sessions using JWT.

### Admin Dashboard

- View event statistics and manage existing events.
- Create new events with validated details.
- Update event information.
- Add additional seats to existing events.
- Delete or archive events through the backend.
- Search, filter, sort, and paginate event listings.

### UI & Performance

- Responsive layouts for desktop, tablet, and mobile devices.
- Editorial-inspired visual design with a hybrid light and dark aesthetic.
- Smooth animations using Framer Motion.
- Reusable UI components.
- Route-based code splitting using React lazy loading and Suspense.
- Loading, error, and empty states.
- Toast notifications for user feedback.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, JSX |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| API Requests | Axios |
| Server State | TanStack Query |
| Animations | Framer Motion |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Effects | Canvas Confetti |
| Deployment | Vercel |

## Project Structure

```text
Frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   ├── common/
│   │   ├── events/
│   │   ├── layout/
│   │   └── ui/
│   ├── context/
│   ├── lib/
│   ├── pages/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS recommended)
- npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
```

Navigate to the frontend directory:

```bash
cd Frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the frontend root directory:

```env
VITE_API_BASE_URL=https://bookingsystem-production-7bb9359b.up.railway.app/api
```

For local backend development, replace the URL with your local API address.

**Note:** Vite exposes variables prefixed with `VITE_` to the browser. Never store sensitive credentials or private secrets in these variables.

### 4. Start the Development Server

```bash
npm run dev
```

Vite will provide a local development URL, usually:

```text
http://localhost:5173
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates an optimized production build |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint to identify code issues |

## Backend Integration

PULSE communicates with a REST API backend built using Node.js, Express.js, and MongoDB.

**Production API:**

`https://bookingsystem-production-7bb9359b.up.railway.app/api`

The frontend uses Axios for HTTP requests and automatically attaches the stored JWT token to authenticated API requests.

Key API operations include:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Retrieve authenticated user |
| GET | `/events` | Retrieve events |
| GET | `/events/search` | Search and filter events |
| GET | `/events/:id` | Retrieve event details |
| POST | `/bookings` | Create a booking |
| GET | `/bookings/my` | Retrieve user bookings |
| PATCH | `/bookings/:id/cancel` | Cancel a booking |
| POST | `/events` | Create an event (Admin) |
| PUT | `/events/:id` | Update an event (Admin) |
| DELETE | `/events/:id` | Delete or archive an event (Admin) |
| POST | `/events/:id/add-seats` | Add event seats (Admin) |

All protected endpoints require appropriate authentication and authorization.

## Deployment

The frontend is configured for deployment on **Vercel**.

### Deployment Steps

1. Push the frontend project to GitHub.
2. Import the repository into [Vercel](https://vercel.com/).
3. Select **Vite** as the framework preset.
4. Configure the following build settings:

   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

5. Add the environment variable:

   ```env
   VITE_API_BASE_URL=https://bookingsystem-production-7bb9359b.up.railway.app/api
   ```

6. Deploy the project.

The included `vercel.json` handles client-side routing so that refreshing nested application routes works correctly.

## Quality Checks

Before deploying, run:

```bash
npm run lint
npm run build
```

Both commands should complete successfully before publishing a production build.

## License

This project is developed as a software engineering project. All rights reserved unless otherwise specified.