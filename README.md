# Laptop Management System

A full-stack laptop management system with a React frontend and Express backend, implementing a complete MVP for tracking laptop borrowing and returns.

## 🎯 Features

### Must Have (Sprint 1-2) ✅
- ✅ User authentication (login/logout with JWT)
- ✅ View available laptops with specifications
- ✅ Borrow laptop request workflow
- ✅ Return laptop process
- ✅ Admin approval/rejection workflow
- ✅ Dashboard showing laptop status and statistics

### Should Have (Sprint 3) ✅
- ✅ User profile management
- ✅ Borrowing history
- ✅ Search and filter laptops
- ✅ Overdue notifications

## 🏗️ Project Structure

- `frontend/` - React + Vite + TypeScript frontend
- `backend/` - Express + TypeScript + SQLite backend

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

The backend server will start on `http://localhost:3000`

**Default Admin Credentials:**
- Username: `admin`
- Password: `admin123`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

## 👥 User Roles

### Admin
- Full system access
- Manage laptop inventory (CRUD)
- Approve/reject borrow requests
- View all users and statistics
- Process returns

### Staff
- Assist with operations
- Approve/reject borrow requests
- Process returns
- View inventory
- Personal borrowing

### Borrower
- Browse available laptops
- Submit borrow requests
- View request status
- Return borrowed laptops
- View personal borrowing history

## 📡 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Register new borrower
- `GET /api/auth/me` - Get current user profile

### Laptop Endpoints
- `GET /api/laptops` - List all laptops (with filters)
- `GET /api/laptops/available` - List available laptops
- `GET /api/laptops/:id` - Get laptop details
- `POST /api/laptops` - Add new laptop (admin only)
- `PUT /api/laptops/:id` - Update laptop (admin only)
- `DELETE /api/laptops/:id` - Delete laptop (admin only)

### Borrow Request Endpoints
- `GET /api/borrow-requests` - List requests (role-based)
- `GET /api/borrow-requests/active` - Active borrowings
- `GET /api/borrow-requests/overdue` - Overdue returns
- `GET /api/borrow-requests/history` - Borrowing history
- `POST /api/borrow-requests` - Create borrow request
- `PUT /api/borrow-requests/:id/approve` - Approve request
- `PUT /api/borrow-requests/:id/reject` - Reject request
- `PUT /api/borrow-requests/:id/return` - Return laptop

### User Endpoints
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users` - List all users (admin only)
- `POST /api/users` - Create user (admin only)
- `DELETE /api/users/:id` - Deactivate user (admin only)

### Dashboard Endpoints
- `GET /api/dashboard/stats` - System statistics
- `GET /api/dashboard/activity` - Recent activity

## 🗄️ Database Schema

### Users Table
- id, username, password, role, email, name, createdAt, active

### Laptops Table
- id, model, brand, serialNumber, specifications, status, createdAt

### Borrow Requests Table
- id, userId, laptopId, status, requestDate, approvalDate, expectedReturnDate, actualReturnDate, purpose, notes, rejectionReason

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express
- **Language:** TypeScript
- **Database:** SQLite
- **Authentication:** JWT + bcrypt
- **CORS:** Enabled for development

### Frontend
- **Framework:** React 19
- **Build Tool:** Vite
- **Language:** TypeScript
- **Routing:** React Router v6
- **HTTP Client:** Axios
- **Styling:** Inline styles (MVP approach)

## 📝 Development Scripts

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm run start` - Run compiled JavaScript

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## 🔒 Security Features

- Password hashing with bcrypt (10 rounds)
- JWT token-based authentication
- Protected API routes with role-based access control
- SQL injection prevention with parameterized queries
- CORS configuration for secure cross-origin requests

## 📦 Environment Configuration

### Backend
Create a `.env` file in the backend directory:
```env
PORT=3000
JWT_SECRET=your-secret-key-change-in-production
```

### Frontend
Create a `.env` file in the frontend directory:
```env
VITE_API_URL=http://localhost:3000/api
```

## 🚦 API Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

## 📱 User Workflows

### Borrower Workflow
1. Login/Register
2. Browse available laptops
3. Submit borrow request with expected return date
4. Wait for approval
5. Return laptop when done

### Admin Workflow
1. Login with admin credentials
2. Add/manage laptop inventory
3. Review pending borrow requests
4. Approve or reject requests
5. Process laptop returns
6. Monitor overdue items

## 🐛 Known Limitations (MVP)

- No email notifications (planned for Sprint 4)
- No mobile app (Won't Have for MVP)
- No automated late fees (Won't Have for MVP)
- Basic inline styling (can be enhanced with CSS framework)
- SQLite database (suitable for MVP, can migrate to PostgreSQL for production)

## 🔮 Future Enhancements (Sprint 4+)

- Email notifications for approvals and overdue items
- Advanced reporting and analytics
- Maintenance scheduling
- QR code scanning for quick checkout
- Export data to CSV/PDF
- Mobile responsive improvements
- Dark mode support

## 📄 License

This project is for educational and demonstration purposes.

## 👨‍💻 Contributing

This is an MVP implementation. For production use, consider:
- Adding comprehensive test coverage
- Implementing proper error logging
- Setting up production database (PostgreSQL/MySQL)
- Adding rate limiting and security headers
- Implementing email service integration
- Adding CI/CD pipeline