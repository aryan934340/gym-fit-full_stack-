# ⚡ AuraFit Backend API

Complete Node.js + Express + MongoDB backend for the AuraFit Elite Fitness Ecosystem.

---

## 📁 Folder Structure

```
AuraFit-Backend/
├── server.js                  ← Entry point
├── package.json
├── .env.example               ← Copy to .env and fill values
├── .gitignore
│
├── config/
│   └── db.js                  ← MongoDB connection
│
├── models/
│   ├── User.js                ← User profile, preferences, streak, soreness
│   ├── WorkoutLog.js          ← Exercise sets, form scores, calories
│   ├── NutritionLog.js        ← Daily food entries, macro totals
│   ├── Product.js             ← Equipment, accessories, supplements
│   ├── Order.js               ← Cart checkout, order status
│   └── Recovery.js            ← HRV, sleep, readiness, soreness map
│
├── controllers/
│   ├── authController.js      ← Register, login, JWT
│   ├── userController.js      ← Dashboard, profile, progress
│   ├── workoutController.js   ← Exercise data, logging, history
│   ├── nutritionController.js ← Food logging, diet mode, protein gap
│   ├── productController.js   ← Store CRUD
│   ├── orderController.js     ← Place & track orders
│   └── recoveryController.js  ← Recovery score, biometrics
│
├── routes/
│   ├── auth.js
│   ├── user.js
│   ├── workout.js
│   ├── nutrition.js
│   ├── product.js
│   ├── order.js
│   └── recovery.js
│
├── middleware/
│   ├── auth.js                ← JWT protect + adminOnly
│   └── validate.js            ← Input validation rules
│
├── utils/
│   ├── exercisesData.js       ← All exercise data (gym/home/park × 4 categories)
│   ├── seed.js                ← Seeds products + admin user to DB
│   └── api.js                 ← ⚠️ Copy this file into AuraFit/js/ (frontend connector)
│
└── uploads/                   ← Profile image uploads (auto-created)
```

---

## 🚀 Setup (Step by Step)

### 1. Install MongoDB
- Download from https://www.mongodb.com/try/download/community
- Or use **MongoDB Atlas** (free cloud): https://www.mongodb.com/atlas

### 2. Install Dependencies
```bash
cd AuraFit-Backend
npm install
```

### 3. Create `.env` File
```bash
cp .env.example .env
```
Then open `.env` and set:
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/aurafit
JWT_SECRET=any_long_random_string_here
JWT_EXPIRE=7d
CLIENT_URL=http://127.0.0.1:5500
```

### 4. Seed the Database
```bash
npm run seed
```
This adds all 18 products and creates an admin account:
- **Email:** admin@aurafit.com
- **Password:** Admin@1234

### 5. Start the Server
```bash
# Development (auto-restart on save)
npm run dev

# Production
npm start
```

Server runs at: **http://localhost:5000**

---

## 🔌 Connect Frontend

1. Copy `utils/api.js` → `AuraFit/js/api.js`
2. Add this line to your `index.html` **before** `renderer.js`:
```html
<script src="js/api.js"></script>
```
3. That's it! The frontend will automatically load backend data when a user is logged in.

---

## 📡 API Reference

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET  | `/api/auth/me` | Get current user (Protected) |
| POST | `/api/auth/logout` | Logout |

### User
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/user/dashboard` | Home screen data |
| PUT | `/api/user/profile` | Update profile & preferences |
| PUT | `/api/user/soreness` | Update soreness map |
| GET | `/api/user/progress` | Journal / transformation data |

### Workouts
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/workouts/exercises/:location/:category` | Get exercises + warmups |
| GET    | `/api/workouts/smart-swap/:exercise/:location` | Get Smart Swap alternative |
| POST   | `/api/workouts` | Log a workout session |
| GET    | `/api/workouts/history` | Workout history (paginated) |
| DELETE | `/api/workouts/:id` | Delete a log |

### Nutrition
| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/api/nutrition/today` | Today's log + protein gap |
| POST | `/api/nutrition/log` | Add food entry |
| DELETE | `/api/nutrition/entry/:index` | Remove food entry |
| GET  | `/api/nutrition/history` | Past logs |
| PUT  | `/api/nutrition/diet-mode` | Switch veg/nonveg/hybrid |
| PUT  | `/api/nutrition/water` | Log water intake |

### Store
| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/api/products` | All products (filter by `?category=` `?dietMode=`) |
| GET  | `/api/products/:id` | Single product |
| POST | `/api/products` | Create product (Admin) |
| PUT  | `/api/products/:id` | Update product (Admin) |
| DELETE | `/api/products/:id` | Delete product (Admin) |

### Orders
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/orders` | Place order |
| GET  | `/api/orders/my` | My orders |
| GET  | `/api/orders/:id` | Single order |
| PUT  | `/api/orders/:id/cancel` | Cancel order |
| GET  | `/api/orders` | All orders (Admin) |
| PUT  | `/api/orders/:id/status` | Update status (Admin) |

### Recovery
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/recovery/today` | Today's recovery + recommendation |
| PUT | `/api/recovery/biometrics` | Log HRV, sleep, HR |
| GET | `/api/recovery/history` | Recovery history |

---

## 🔐 Authentication

All protected routes require:
```
Authorization: Bearer <token>
```

---

## 🌐 Health Check
```
GET http://localhost:5000/api/health
```

---

## ⚙️ Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (jsonwebtoken) + bcryptjs
- **Validation:** express-validator
- **Security:** helmet, cors, express-rate-limit
- **Dev:** nodemon, morgan
