🚚 Courier & Parcel Management System – Backend

A scalable RESTful backend API for a Courier & Parcel Management System built with Node.js, Express, MongoDB, and Socket.IO.
This backend handles authentication, role-based access control, parcel management, real-time tracking, reporting, and admin operations.

🔗 Live API (Optional)
https://courierpro-backend.onrender.com


(Replace with your hosted backend URL)

📂 Project Structure
backend/
│
├── controller/
│   ├── authController.js
│   ├── adminController.js
│   ├── agentController.js
│   ├── parcelController.js
│   └── customerController.js
│
├── middleware/
│   ├── authMiddleware.js       # JWT verification
│   └── roleMiddleware.js       # Role-based access control
│
├── model/
│   ├── userSchema.js
│   └── parcelSchema.js
│
├── route/
│   ├── api/
│   │   ├── auth.js
│   │   ├── admin.js
│   │   ├── agent.js
│   │   └── customer.js
│   └── index.js
│
├── config/
│   └── dbConnection.js
│
├── utils/
│   ├── generateToken.js
│   └── helpers.js
│
├── index.js                   # Server + Socket.IO entry
├── package.json
└── README.md

🧑‍💻 Roles & Permissions
👑 Admin

View all users

Assign delivery agents

View all parcels

Dashboard analytics

Export reports (CSV / PDF)

Manage user roles

🚚 Delivery Agent

View assigned parcels

Update parcel status

Send live location updates

Real-time socket events

👤 Customer

Register & Login

Book parcels

View booking history

Track parcel status & live location

⚙️ Tech Stack

Node.js

Express.js

MongoDB + Mongoose

JWT Authentication

Socket.IO (real-time updates)

bcryptjs (password hashing)

dotenv (environment config)

cors

📦 Installed NPM Packages
npm install express mongoose dotenv cors
npm install jsonwebtoken bcryptjs
npm install socket.io
npm install csv-writer pdfkit

🔐 Environment Variables

Create a .env file in the backend root:

PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/courierDB
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173


⚠️ Never commit .env to GitHub

▶️ How to Run Locally
1️⃣ Clone Repository
git clone https://github.com/your-username/courier-backend.git
cd courier-backend

2️⃣ Install Dependencies
npm install

3️⃣ Start Server
npm run dev


Server runs on:

http://localhost:3000

🔐 Authentication Flow

User registers / logs in

JWT token generated

Token sent in Authorization header:

Authorization: Bearer <token>


Middleware validates token

Role middleware restricts access

🔄 Real-Time Communication (Socket.IO)
Events Used
Event Name	Description
join-room	Join role-based room
parcel-status-updated	Status update
parcel-location-updated	Live location
new-job-assigned	Agent assigned

Rooms:

admin
agent_<agentId>
customer_<customerId>

📦 Parcel Status Lifecycle
pending → assigned → picked_up → in_transit → delivered / failed

📊 Reporting & Analytics

Total parcels

Delivered vs pending

Total delivery amount

Export reports:

CSV

PDF

📬 API Endpoints (Summary)
Auth
POST   /api/v1/auth/register
POST   /api/v1/auth/login

Customer
POST   /api/v1/customer/create-parcel
GET    /api/v1/customer/my-parcels

Agent
GET    /api/v1/agent/my-jobs
PUT    /api/v1/agent/update-status
POST   /api/v1/agent/update-location

Admin
GET    /api/v1/admin/parcels
GET    /api/v1/admin/users
PUT    /api/v1/admin/assign-agent
GET    /api/v1/admin/dashboard-stats
GET    /api/v1/admin/export/csv
GET    /api/v1/admin/export/pdf

🧪 API Testing

Full Postman Collection provided

Includes:

Auth flows

Role-based requests

Socket testing

🚀 Deployment

Backend can be hosted on:

Render

Railway

DigitalOcean

Ensure:

Environment variables configured

CORS allows frontend domain