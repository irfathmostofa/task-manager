# Task & Category Management App

A task management application with a Laravel REST API backend and a React frontend. Users register, log in, and manage tasks grouped by category. The app supports filtering, inline status changes, pagination, and field-level validation feedback.

Built as a submission for the Junior Full-Stack Developer (React & Laravel) assessment.

## Tech stack

- **Backend:** Laravel 11, MySQL, Laravel Sanctum (token authentication)
- **Frontend:** React 18, Vite, AG Grid (React)
- **Styling:** Custom CSS with design tokens (no CSS framework)
- **API testing:** Postman collection

## Repository structure

```
task-manager/
├── backend/                 # Laravel API
├── frontend/                # React + Vite app
├── postman/
│   └── task-manager.postman_collection.json
└── README.md
```

## Features

- Register, log in, log out, and token-protected routes (Laravel Sanctum)
- Categories and tasks with a one-to-many relationship
- Task list in AG Grid with title, description preview, category, due date, and status
- Filter tasks by status and by category
- Pagination (10, 25, or 50 rows per page) and a continuous row number column
- Create and edit tasks in a modal form; the category dropdown loads from the API
- Change a task's status inline from the grid
- Delete a task after confirmation
- Loading indicators, empty states, and error messages with retry
- Field-level validation errors (422) shown beneath each input

## Prerequisites

- PHP 8.2 or newer, with the `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `curl`, and `zip` extensions
- Composer 2
- MySQL 8 (or MariaDB 10.6+)
- Node.js 18 or newer and npm

On Windows, [Laragon](https://laragon.org) (Full) provides PHP, MySQL, and Composer in one install. XAMPP also works if its PHP is 8.2 or newer.

## Backend setup

From the repository root:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Create the database in MySQL:

```sql
CREATE DATABASE task_manager;
```

Edit `backend/.env` and set your database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=task_manager
DB_USERNAME=root
DB_PASSWORD=
```

Run the migrations, seed sample data, and start the server:

```bash
php artisan migrate --seed
php artisan serve
```

The API is now available at `http://localhost:8000/api`.

The seeder creates four categories (Work, Personal, Urgent, Health) and five sample tasks, so the app has data to test right away.

## Frontend setup

In a second terminal, from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). The frontend reads the API address from `VITE_API_URL` in `frontend/.env`. The default is `http://localhost:8000/api`.

## API endpoints

Protected routes need the header `Authorization: Bearer <token>`. Send `Accept: application/json` on every request.

| Method | Endpoint | Auth | Description | Success | Errors |
|---|---|---|---|---|---|
| POST | `/api/register` | No | Create an account and return a token | 201 | 422 |
| POST | `/api/login` | No | Log in and return a token | 200 | 422 |
| POST | `/api/logout` | Yes | Revoke the current token | 200 | 401 |
| GET | `/api/user` | Yes | Return the current user | 200 | 401 |
| GET | `/api/categories` | No | List all categories | 200 | |
| GET | `/api/tasks` | Yes | List tasks with their category. Optional filters: `status`, `category_id` | 200 | 401, 422 |
| POST | `/api/tasks` | Yes | Create a task | 201 | 401, 422 |
| PUT | `/api/tasks/{id}` | Yes | Update a task (partial updates allowed) | 200 | 401, 404, 422 |
| DELETE | `/api/tasks/{id}` | Yes | Delete a task | 200 | 401, 404 |

**Task fields:** `category_id` (must exist), `title` (required, max 255), `description` (optional), `status` (`pending`, `in_progress`, or `completed`), `due_date` (optional date).

Validation failures return `422` with an `errors` object keyed by field name.

## Testing

### Postman

1. Open Postman and choose **Import**.
2. Select `postman/task-manager.postman_collection.json`.
3. Run **Auth → Login**. The token is saved to the collection variable automatically.
4. Run the other requests in any order. The collection includes examples of validation errors (422) and a missing task (404).

### Manual check in the browser

1. Register a new account.
2. Confirm the seeded tasks appear with categories and due dates.
3. Filter by status and category.
4. Create a task, then try submitting with an empty title to see the field errors.
5. Edit a task, change a status inline, and delete a task.
6. Log out and log back in.

## Design decisions

- **Form Requests for validation:** `StoreTaskRequest`, `UpdateTaskRequest`, `RegisterRequest`, and `LoginRequest` keep validation out of the controllers. Update rules use `sometimes`, so a request can change one field.
- **Status values in one place:** `Task::STATUSES` is the single source for valid statuses, used by both the validation rules and the filter.
- **Optional filters:** `when()` applies each filter only if the query parameter is present.
- **Consistent responses:** Resources are wrapped in a `data` key. Errors use Laravel's standard JSON format, so the frontend parses 422 and 404 the same way.
- **Token storage:** The token is stored in localStorage and sent as a Bearer header. A 401 response clears the session and returns the user to the login screen.
- **Pagination in the grid:** The API returns the full list for the current filters, and AG Grid paginates it on the client. This keeps the backend simple for the assessment size. For large datasets, the next step is server-side pagination with Laravel's `paginate()`.
- **Row numbers:** The `#` column counts rows across all pages, not just the current one.

## Known limitations and next steps

- Pagination runs in the browser. Server-side pagination would scale better.
- Tests: the project has no automated PHPUnit or frontend tests yet. Testing is done with Postman and manual checks.
- Authorization: a user can currently see all tasks, not only their own. Adding a `user_id` to tasks and scoping queries to the logged-in user is the next step for a multi-user app.
- Categories are read-only in the API. Creating, editing, and deleting categories would need their own endpoints and UI.

## Author

- Name: Irfath
- GitHub: https://github.com/YOUR_USERNAME/task-manager
