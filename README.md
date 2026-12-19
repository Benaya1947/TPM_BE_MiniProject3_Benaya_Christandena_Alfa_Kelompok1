# GearTrack API — Mini Project 3

RESTful API for managing equipment inventory, built with Node.js, Express.js, MySQL, and Prisma ORM. This project extends GearTrack Mini Project 2 with JWT authentication, user ownership, image uploads, and welcome email notifications.

## Features

### 1. Authentication & Authorization

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Token expiration validation.
- Authentication middleware for protected routes.
- Rate limiting for registration and login endpoints.
- User ownership validation: users can only manage their own items.

### 2. Item Management

- Create, read, update, and delete equipment items.
- Associate each item with a category.
- Associate each item with its owner.
- Prevent unauthorized access to items belonging to other users.

### 3. Image Upload

- Upload item images using Multer.
- Supported formats: JPG, JPEG, PNG, and WebP.
- Maximum file size: 5 MB.
- Store uploaded images locally in `uploads/items/`.
- Save image paths in the database.
- Delete old images when an image is replaced.
- Clean up newly uploaded files when database operations fail.

### 4. Email Notification

- Send a welcome email after successful registration.
- Use Nodemailer with Mailtrap Email Sandbox.
- Registration remains successful even when email delivery fails.

## Tech Stack

| Technology         | Purpose                        |
| ------------------ | ------------------------------ |
| Node.js            | JavaScript runtime             |
| Express.js         | Backend framework              |
| MySQL              | Relational database            |
| Prisma ORM         | Database access and migrations |
| bcrypt             | Password hashing               |
| JSON Web Token     | Authentication                 |
| express-rate-limit | Rate limiting                  |
| Multer             | Image upload handling          |
| Nodemailer         | Email delivery                 |
| Mailtrap           | Email testing                  |

## Project Structure

```text
TPM_BE_MiniProject3_Benaya_Christandena_Alfa_Kelompok1/
├── client/
│   ├── css/
│   │   └── style.css
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js
│   │   ├── ui/
│   │   │   └── render.js
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   └── app.js
│   └── index.html
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.js
├── src/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   └── utils/
├── uploads/
│   └── .gitkeep
├── app.js
├── server.js
├── prisma.config.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
├── postman_collection.json
└── README.md
```

## Database Relationships

The database contains three main entities:

- **User:** Stores registered users.
- **Category:** Stores equipment categories.
- **Item:** Stores equipment inventory information.

Relationships:

- User (1) → (N) Item
- Category (1) → (N) Item

Each item belongs to one user and one category. A user can own multiple items.

## Installation & Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- MySQL or XAMPP
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/Benaya1947/TPM_BE_MiniProject3_Benaya_Christandena_Alfa_Kelompok1
cd TPM_BE_MiniProject3_Benaya_Christandena_Alfa_Kelompok1
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` and rename the copy to `.env`.

Configure the following variables:

```env
DATABASE_URL="mysql://root:@localhost:3306/geartrack_week3_db"

DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=root
DATABASE_PASSWORD=
DATABASE_NAME=geartrack_week3_db

PORT=3000

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your_mailtrap_username
MAILTRAP_PASS=your_mailtrap_password
MAIL_FROM="GearTrack <hello@example.com>"
```

Replace the placeholder values with your local database credentials, a secure JWT secret, and your Mailtrap SMTP credentials.

### 4. Create the Database

Create a MySQL database named:

```sql
CREATE DATABASE geartrack_week3_db;
```

### 5. Run Database Migrations

```bash
npx prisma migrate dev
npx prisma generate
```

### 6. Seed the Database

```bash
npx prisma db seed
```

The seeder creates:

- 1 demo user.
- 5 equipment categories.
- 20 sample equipment items belonging to the demo user.

**Demo Account:**

| Field    | Value              |
| -------- | ------------------ |
| Email    | demo@geartrack.com |
| Password | Password123!       |

### 7. Start the Development Server

```bash
npm run dev
```

The API will run at:

```text
http://localhost:3000
```

Health check:

```http
GET /api/health
```

## API Endpoints

Base URL:

```text
http://localhost:3000/api
```

### Authentication

| Method | Endpoint         | Description             |
| ------ | ---------------- | ----------------------- |
| POST   | `/auth/register` | Register a new user     |
| POST   | `/auth/login`    | Login and receive a JWT |

### Items

All item endpoints require a valid JWT.

| Method | Endpoint     | Description                         |
| ------ | ------------ | ----------------------------------- |
| GET    | `/items`     | Retrieve authenticated user's items |
| GET    | `/items/:id` | Retrieve an item by ID              |
| POST   | `/items`     | Create a new item                   |
| PUT    | `/items/:id` | Update an existing item             |
| DELETE | `/items/:id` | Delete an item                      |

### Categories

| Method | Endpoint          | Description               |
| ------ | ----------------- | ------------------------- |
| GET    | `/categories`     | Retrieve categories       |
| GET    | `/categories/:id` | Retrieve a category by ID |
| POST   | `/categories`     | Create a category         |
| PUT    | `/categories/:id` | Update a category         |
| DELETE | `/categories/:id` | Delete a category         |

## Authentication Usage

After a successful login, the API returns a JWT.

Include the token in the Authorization header when accessing protected endpoints:

```http
Authorization: Bearer <your_jwt_token>
```

The authentication middleware validates the token and identifies the authenticated user.

Users can only access, update, and delete items belonging to their own account. Unauthorized ownership access returns:

```http
403 Forbidden
```

Requests without a valid token return:

```http
401 Unauthorized
```

## Image Upload

Item images are uploaded using `multipart/form-data`.

Use the following field names:

| Field      | Type |
| ---------- | ---- |
| name       | Text |
| quantity   | Text |
| condition  | Text |
| location   | Text |
| categoryId | Text |
| image      | File |

Upload restrictions:

- JPG/JPEG, PNG, and WebP formats only.
- Maximum file size: 5 MB.

Uploaded files are stored locally in `uploads/items/`. The `uploads/` directory is excluded from Git tracking to avoid committing uploaded files.

## Rate Limiting

Authentication endpoints use `express-rate-limit`.

Configuration:

- Time window: 15 minutes.
- Maximum requests: 5 per client within the configured window.
- Exceeded requests receive `429 Too Many Requests`.

The login and registration endpoints share the same rate limiter.

## Email Notification

Nodemailer is integrated with Mailtrap Email Sandbox to send welcome emails after successful registration.

Email delivery failure does not affect user registration. The registration response includes an `emailSent` field indicating whether the welcome email was sent successfully.

## API Testing

A Postman Collection is included in:

```text
postman_collection.json
```

Import this file into Postman to test the API.

The collection covers:

- User registration and login.
- Duplicate email validation.
- Invalid login credentials.
- JWT authentication.
- Missing, invalid, and expired tokens.
- Item CRUD operations.
- User ownership authorization.
- Image upload, update, and deletion.
- Image format and file size validation.
- Rate limiting.

## Notes

- Never commit the `.env` file or expose JWT and SMTP credentials.
- Uploaded image files are excluded from version control.
- Configure your own MySQL database and Mailtrap Sandbox credentials before running the application.
