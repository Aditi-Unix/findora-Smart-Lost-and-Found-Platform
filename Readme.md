# 🔎 FindOra — AI-Powered Lost & Found Backend System

FindOra is an **AI-powered Lost & Found backend system** built using Node.js, Express.js, and MongoDB. It enables users to report lost or found items, upload item images, search existing reports, discover potential matches, and verify ownership through a secure claim workflow.

Unlike a traditional Lost & Found CRUD application, FindOra uses a **hybrid matching engine** that combines rule-based comparison with **Gemini-powered semantic analysis** to determine how likely two reported items are to represent the same physical object.

The backend is designed around RESTful APIs, JWT authentication, authorization, cloud-based image storage, AI integration, and a multi-user claim verification workflow.

---

## ✨ Key Features

### 🔐 Authentication & Authorization

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected API routes
- User-specific authorization
- Only the reporter of an item can modify or delete their report
- Only the item reporter can approve or reject ownership claims

---

### 📦 Lost & Found Item Management

Users can create reports for both lost and found items.

Each report can contain:

- Item title
- Description
- Category
- Lost/Found type
- Location
- Date
- Item image
- Report status
- Reporter information

The backend provides complete CRUD functionality for managing item reports.

---

### 🖼️ Cloud-Based Image Upload

FindOra supports image uploads using **Multer and Cloudinary**.

Images received by the Express server are temporarily processed using Multer and uploaded directly to Cloudinary.

Instead of storing image files inside the backend server, only the generated Cloudinary URL is stored in MongoDB.

This makes the application more suitable for cloud deployment and avoids dependence on local server storage.

Flow:

```text
User Image
    ↓
Multer
    ↓
Express Backend
    ↓
Cloudinary
    ↓
Secure Image URL
    ↓
MongoDB
```

---

## 🤖 AI-Powered Matching Engine

One of the main features of FindOra is its intelligent lost-and-found matching system.

Instead of relying only on exact text matches, FindOra uses a combination of:

1. **Rule-Based Matching**
2. **Gemini AI Semantic Matching**

This enables the system to identify potential matches even when users describe the same item differently.

---

### ⚙️ Rule-Based Matching

The rule-based matching service compares structured information from lost and found reports.

Factors such as the following can contribute to the score:

- Item category
- Location
- Date
- Title and keywords
- Other matching metadata

The result is converted into a numerical similarity score.

Example:

```json
{
  "ruleScore": 100
}
```

---

### 🧠 Gemini Semantic Matching

FindOra integrates the **Google Gemini API** to analyse the semantic similarity between item descriptions.

For example, one user may report:

```text
Lost a black Samsung phone with a transparent cover.
```

while another reports:

```text
Found a dark Samsung mobile with a clear case near the canteen.
```

Traditional keyword matching may not fully understand that these reports describe very similar items.

Gemini analyses the meaning and context of both descriptions and generates:

- Semantic similarity score
- Short reasoning/explanation

Example:

```json
{
  "semanticScore": 98,
  "reason": "Both reports describe a black Samsung phone with a transparent cover at a similar location."
}
```

---

## 📊 Hybrid Match Scoring

FindOra combines the deterministic rule-based score with the AI semantic score.

The final matching strategy uses:

```text
60% Rule-Based Score
+
40% AI Semantic Score
```

For example:

```text
Rule Score = 100
AI Score   = 98

Final Match Score ≈ 99
```

A complete matching response may look like:

```json
{
  "ruleScore": 100,
  "aiScore": 98,
  "matchScore": 99,
  "confidence": "high",
  "aiReason": "The category, colour, description and location strongly indicate that both reports refer to the same item."
}
```

This hybrid approach allows FindOra to combine predictable backend logic with AI-based contextual understanding.

---

## 🎯 Match Confidence

Based on the final matching score, FindOra assigns a confidence level to potential matches.

Example:

```text
High Score     → High Confidence
Medium Score   → Medium Confidence
Low Score      → Low Confidence
```

This allows clients using the API to prioritise the strongest potential matches.

---

## 🔍 Search & Filtering

FindOra provides APIs for searching and filtering item reports.

Users can filter reports based on fields such as:

- Lost / Found type
- Category
- Location
- Status
- Search keywords

Example:

```http
GET /api/items?type=lost&category=Electronics
```

Search example:

```http
GET /api/items?search=Samsung
```

This makes it easier to discover relevant lost or found reports before using the AI matching system.

---

## 🤝 Ownership Claim System

When a user finds an item that they believe belongs to them, they can submit an ownership claim.

A claim contains:

- Item ID
- Claiming user
- Message
- Ownership proof
- Claim status

New claims start with:

```text
pending
```

The item reporter can then verify the provided information and either:

```text
pending → approved
```

or:

```text
pending → rejected
```

---

## ✅ Automatic Item Resolution

When an ownership claim is approved, FindOra automatically marks the associated item as:

```text
resolved
```

Example workflow:

```text
Found Item Reported
        ↓
Potential Owner Finds Item
        ↓
Ownership Claim Submitted
        ↓
Claim Status = Pending
        ↓
Reporter Reviews Proof
        ↓
     Approve
        ↓
Claim = Approved
        ↓
Item = Resolved
```

This provides a complete lifecycle instead of stopping at simple item discovery.

---

## 🔄 Complete Application Workflow

```text
User Registration
        ↓
User Login
        ↓
JWT Authentication
        ↓
Report Lost / Found Item
        ↓
Upload Image to Cloudinary
        ↓
Store Report in MongoDB
        ↓
Search / Filter Items
        ↓
Rule-Based Matching
        ↓
Gemini Semantic Analysis
        ↓
Hybrid Match Score
        ↓
Confidence Level
        ↓
Potential Match Found
        ↓
Ownership Claim
        ↓
Approve / Reject
        ↓
Item Resolved
```

---

## 🛠️ Tech Stack

### Backend

- Node.js
- Express.js
- JavaScript

### Database

- MongoDB
- Mongoose

### Authentication & Security

- JSON Web Tokens (JWT)
- bcrypt

### Artificial Intelligence

- Google Gemini API
- `@google/genai`

### Image Management

- Cloudinary
- Multer

### Development & Testing

- Postman
- Nodemon
- Git
- GitHub

---

## 🌐 API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get authenticated user profile |

### Items

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/items` | Report lost/found item |
| GET | `/api/items` | Get/search/filter items |
| GET | `/api/items/:id` | Get individual item |
| PATCH | `/api/items/:id` | Update item |
| DELETE | `/api/items/:id` | Delete item |

### AI Matching

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/matches/:itemId` | Find potential AI-powered matches |

### Claims

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/claims` | Submit ownership claim |
| PATCH | `/api/claims/:id/status` | Approve or reject claim |

---

## 🔐 Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

GEMINI_API_KEY=your_gemini_api_key

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Never expose or commit real credentials.

---

## 🚀 Installation & Setup

Clone the repository:

```bash
git clone: https://github.com/Aditi-Unix/findora-Smart-Lost-and-Found-Platform
```

Move into the project directory:

```bash
cd FindOra-AI-Lost-Found-Backend
```

Install dependencies:

```bash
npm install
```

Create the `.env` file and configure the required environment variables.

Start the development server:

```bash
npm run dev
```

The API will run locally at:

```text
http://localhost:5000
```

---

## 🧪 Testing

The REST APIs were tested using Postman.

Recommended end-to-end testing flow:

```text
Register User A
→ Login User A
→ Report Lost Item
→ Upload Image

Register User B
→ Login User B
→ Report Found Item
→ Upload Image

Run AI Matching
→ Check Rule Score
→ Check AI Score
→ Check Final Match Score
→ Check Confidence

Submit Claim
→ Verify Claim
→ Approve / Reject
→ Confirm Item Resolution
```

---

## 🔒 Security Considerations

FindOra includes several backend security practices:

- Passwords are hashed before storage
- JWT tokens protect private routes
- Ownership checks prevent unauthorised item modification
- Claim approval is restricted to the item reporter
- API credentials are stored using environment variables
- `.env` is excluded from Git
- Image files are validated before Cloudinary upload

---

## 🌍 Deployment

The backend is designed to be deployed on Render with MongoDB Atlas as the database and Cloudinary for persistent image storage.

After deployment, the production API URL can be added here:

Live API: 

---

## 🔮 Future Improvements

Possible future enhancements include:

- Email notifications for strong matches
- Real-time notifications
- Image-based AI matching
- Multiple image uploads
- Claim proof image uploads
- Pagination
- Rate limiting
- Swagger/OpenAPI documentation
- Automated API tests
- Admin dashboard
- Redis caching
- Location-based matching

---

## 👩‍💻 Author

**Aditi Rathi**

Backend Developer

