# 🧠 Mental Journal

A personal journaling web application that allows users to write, manage, and reflect on their daily thoughts and experiences. Built to provide a simple and private space for self-reflection and personal growth.

## 📸 Screenshots

<!-- Add your project screenshots here -->

| Home Page | Journal Dashboard |
|:---:|:---:|
| ![Home Page](./screenshots/home.png) | ![Dashboard](./screenshots/dashboard.png) |
| *Home Page Screenshot* | *Dashboard Screenshot* |

## ✨ Features

- Create and save personal journal entries.
- View and manage previous entries.
- Secure user authentication.
- User-specific journal data.
- Responsive user interface.
- MongoDB database integration.

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- CSS / Tailwind CSS

**Backend**
- Node.js
- Express.js
- REST APIs

**Database**
- MongoDB
- Mongoose

## 📁 Project Structure

```text
mental-journal/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd mental-journal
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 🔐 Environment Variables

Make sure to configure your environment variables before running the application.

Never commit your `.env` file or expose database credentials and secret keys.

## 🚀 Future Improvements

- Mood tracking and analytics.
- Calendar-based journal history.
- Search and filter journal entries.
- Rich text editor.
- Daily journaling reminders.

## 👨‍💻 Author

**Saumya Singh**

- GitHub: [Saumya-Singh7](https://github.com/Saumya-Singh7)
- LinkedIn: [Add your LinkedIn profile](www.linkedin.com/in/saumya-singh72)

---

⭐ If you find this project interesting, consider giving it a star!
