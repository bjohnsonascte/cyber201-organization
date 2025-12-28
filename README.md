# Instructor Dashboard

A modern, dark-themed instructor dashboard built with Next.js 14, TypeScript, and Tailwind CSS. Features include class management, schedule planning, resource management, and task tracking.

## Features

- **Multi-User Support**: Each user has their own isolated dashboard with data persistence
- **Google Workspace Authentication**: Secure login with @ascte.org domain restriction
- **Class Management**: Add, edit, and manage students with first name, last name, and email
- **Monthly Calendar**: Full-month editable calendar for scheduling classes and events
- **Resource Vault**: Manage Google Drive documents, spreadsheets, and presentations
- **Task Management**: Create and track tasks with priorities, status, and tags
- **Broadcast System**: Send resources to entire classes via email

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Zustand (State Management)
- NextAuth (Authentication)
- Lucide React (Icons)

## Data Persistence

The application uses **localStorage** for client-side data persistence. Each user's data is stored separately using their email address as the key:

- User data is saved automatically when changes are made
- Data is loaded automatically when a user logs in
- Each user sees only their own classes, resources, and schedule items

**Note**: For production use, consider migrating to a database (PostgreSQL, MongoDB, etc.) for better data management and backup capabilities.

## Getting Started

### Prerequisites

- Node.js 20+ 
- npm or yarn
- Google OAuth credentials (for authentication)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd cy201app
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Docker Deployment

The application is ready for Docker deployment. Follow these steps:

### Build and Run with Docker Compose

1. Ensure your `.env.local` file is configured (or use environment variables)

2. Build and start the containers:
```bash
docker-compose up --build
```

The application will be available at `http://localhost:3000`

### Using Docker Directly

1. Build the Docker image:
```bash
docker build -t instructor-dashboard .
```

2. Run the container:
```bash
docker run -p 3000:3000 \
  -e NEXTAUTH_URL=http://localhost:3000 \
  -e NEXTAUTH_SECRET=your-secret \
  -e GOOGLE_CLIENT_ID=your-client-id \
  -e GOOGLE_CLIENT_SECRET=your-client-secret \
  instructor-dashboard
```

### Docker Configuration

- **Dockerfile**: Multi-stage build for optimized production images
- **docker-compose.yml**: Includes environment variable configuration
- **.dockerignore**: Excludes unnecessary files from the build context

## Project Structure

```
cy201app/
├── app/
│   ├── dashboard/          # Dashboard pages
│   │   ├── page.tsx        # Main dashboard
│   │   ├── schedule/       # Calendar/schedule page
│   │   ├── resources/      # Resources page
│   │   ├── classes/        # Class management page
│   │   └── runbook/        # Tasks page
│   ├── api/auth/           # NextAuth API routes
│   ├── login/              # Login page
│   └── layout.tsx          # Root layout
├── components/
│   └── dashboard/          # Dashboard components
│       ├── CommandRail.tsx      # Sidebar navigation
│       ├── ClassManager.tsx     # Class selector
│       ├── MonthlyCalendar.tsx  # Calendar component
│       ├── ResourceVault.tsx    # Resource management
│       └── OpsSchedule.tsx      # Weekly schedule widget
├── lib/
│   └── store.ts            # Zustand store (state management)
└── public/                 # Static assets
```

## User Guide

### Adding Students

1. Select a class from the dropdown in the header
2. Click the settings icon next to the class selector
3. Click "Add Student"
4. Fill in First Name, Last Name, and Email
5. Click "Add"

### Managing Schedule

1. Navigate to the Schedule page
2. Click the "+" button on any day to add an event
3. Fill in event title, time, and status
4. Click any event to edit or delete it

### Adding Resources

1. Go to the Resources page
2. Click "Add Resource"
3. Paste a Google Drive URL (documents, spreadsheets, or presentations)
4. The resource will be auto-detected and added to your vault

### Broadcasting Resources

1. Select an active class from the dropdown
2. Go to Resources
3. Hover over a resource card
4. Click "Broadcast" to send it to all students in the class via email

## Development

### Disabling Authentication (Development)

During development, you can skip authentication by:
1. Going to `/login`
2. Clicking "Skip Login (Development)"

**Note**: Remove this feature before deploying to production.

## Future Enhancements

- [ ] Database integration (replace localStorage)
- [ ] Google Drive API integration (real file fetching)
- [ ] Export/Import functionality
- [ ] Multi-class resource sharing
- [ ] Student attendance tracking
- [ ] Grade book integration

## License

[Your License Here]

## Support

For issues or questions, please open an issue on GitHub.
