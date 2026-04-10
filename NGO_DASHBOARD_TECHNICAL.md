# NGO Dashboard - Technical Documentation

## Architecture Overview

```
Frontend (React)
├── src/pages/NGODashboard.jsx
│   ├── State Management
│   │   ├── ngoData (from localStorage)
│   │   ├── transactions (fetched)
│   │   ├── spendingReports (fetched)
│   │   └── formData (upload form)
│   ├── Components
│   │   ├── Header with logout
│   │   ├── Summary Cards
│   │   ├── Donations Table
│   │   ├── Spending Reports Table
│   │   └── Upload Modal
│   └── API Calls
│       ├── GET /api/transactions
│       ├── GET /api/ngo/spending-reports/:ngoId
│       └── POST /api/ngo/spending-report

Backend (Node.js + Express)
├── controllers/ngoController.js
│   ├── uploadSpendingReport (POST handler)
│   ├── getSpendingReportsByNGO (GET filter)
│   ├── getAllSpendingReports (GET all - admin)
│   ├── updateReportStatus (PUT - admin)
│   └── deleteSpendingReport (DELETE)
├── models/SpendingReport.js (MongoDB Schema)
└── routes/ngo.js (Express Router with multer)
└── server.js (Route registration)
```

## Component: NGODashboard

### Props
None - Component reads logged-in NGO from localStorage

### State Variables
| State | Type | Purpose |
|-------|------|---------|
| `ngoData` | Object | Current logged-in NGO details |
| `transactions` | Array | All donations received by NGO |
| `spendingReports` | Array | All spending reports uploaded |
| `loading` | Boolean | Loading state for initial data fetch |
| `error` | String | Error messages |
| `showUploadModal` | Boolean | Modal visibility toggle |
| `uploadLoading` | Boolean | File upload in progress |
| `uploadSuccess` | String | Success message after upload |
| `formData` | Object | Spending report form fields |

### Form Fields Structure (formData)
```javascript
{
  title: String,           // Report title
  description: String,     // Detailed description
  amount: String/Number,   // Amount spent
  category: String,        // Expense category
  date: String,           // Date in YYYY-MM-DD format
  file: File              // Document file object
}
```

### Key Functions

#### `useEffect` - Data Loading
- Checks if NGO is logged in (localStorage.user)
- Fetches all transactions and filters by NGO
- Fetches spending reports for NGO
- Redirects to login if not authenticated

#### `handleInputChange()`
- Updates form fields as user types
- Standard controlled input handling

#### `handleFileChange()`
- Processes file selection
- Stores File object in formData

#### `handleUploadSubmit()`
- Validates required fields
- Creates FormData with multipart/form-data
- Posts to /api/ngo/spending-report
- Updates spendingReports state on success
- Shows success/error messages

#### `handleLogout()`
- Removes user from localStorage
- Navigates to home page

### Calculated Values
```javascript
// Total donations
const totalDonated = transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);

// Total spending
const totalSpent = spendingReports.reduce((sum, report) => sum + (report.amount || 0), 0);

// Available balance
const remainingBalance = totalDonated - totalSpent;
```

## Backend: Controller Functions

### 1. uploadSpendingReport()
```javascript
Endpoint: POST /api/ngo/spending-report
Middleware: multer.single('document')
Input: {
  ngoId: String (required),
  ngoName: String (required),
  title: String (required),
  description: String,
  amount: Number (required),
  category: String (required),
  date: Date,
  file: File (optional)
}
Process:
  1. Validate required fields
  2. Extract filename if file uploaded
  3. Create SpendingReport document
  4. Save to MongoDB
  5. Return complete report object
Output: SpendingReport document (JSON)
Error: 400 if required fields missing
```

### 2. getSpendingReportsByNGO()
```javascript
Endpoint: GET /api/ngo/spending-reports/:ngoId
Input: ngoId (URL parameter)
Process:
  1. Validate ngoId provided
  2. Query MongoDB for reports with matching ngoId
  3. Sort by date descending (newest first)
Output: Array of SpendingReport documents
Error: 400 if ngoId not provided
```

### 3. getAllSpendingReports()
```javascript
Endpoint: GET /api/ngo/spending-reports?status=Pending
Input: Optional status query parameter
Process:
  1. Build query object (filter by status if provided)
  2. Query all reports matching criteria
  3. Sort by createdAt descending
Output: Array of SpendingReport documents
Note: For admin panel - shows all NGO reports
```

### 4. updateReportStatus()
```javascript
Endpoint: PUT /api/ngo/spending-reports/:id
Input: {
  status: 'Pending' | 'Verified' | 'Rejected',
  adminNotes: String
}
Process:
  1. Validate status is valid enum
  2. Find and update report
  3. Update status and adminNotes fields
Output: Updated SpendingReport document
Error: 404 if report not found, 400 if invalid status
```

### 5. deleteSpendingReport()
```javascript
Endpoint: DELETE /api/ngo/spending-reports/:id
Process:
  1. Find report by ID
  2. Delete associated file if exists
  3. Delete report from database
Output: Success message
Error: 404 if report not found
```

## Database Schema: SpendingReport

```javascript
{
  _id: ObjectId,
  ngoId: String (indexed for fast queries),
  ngoName: String,
  title: String (required),
  description: String,
  amount: Number (required),  // In INR
  category: String (enum),    // One of 7 predefined categories
  date: Date (required),
  documentUrl: String,        // Path like '/uploads/report-123.pdf'
  status: String (enum),      // 'Pending', 'Verified', 'Rejected'
  adminNotes: String,
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

## File Upload Configuration

### Multer Storage
```javascript
storage = multer.diskStorage({
  destination: 'uploads/',
  filename: 'report-{timestamp}-{random}.{ext}'
})
```

### Allowed File Types
```javascript
const allowedMimes = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/jpg',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]
```

**Restrictions:**
- Max file size: 5MB
- Stored at: `backend/uploads/`
- Served at: `http://localhost:5000/uploads/{filename}`

## Data Flow Diagram

```
NGO Login → localStorage.user stored
                    ↓
NGODashboard loaded → Checks localStorage
                    ↓
                    ├→ Fetch /api/transactions (all)
                    |   Filter by ngoId/ngoName
                    |   ↓ setTransactions
                    |
                    └→ Fetch /api/ngo/spending-reports/:ngoId
                        ↓ setSpendingReports

User fills form → handleUploadSubmit
                    ↓
                POST /api/ngo/spending-report (FormData)
                    ↓
                multer processes file upload
                    ↓
                ngoController saves to DB
                    ↓
                Response sent to frontend
                    ↓
                Update spendingReports state
                    ↓
                Clear form & show success message
                    ↓
                Table refreshes automatically
```

## Integration Points

### With NGOLogin
- NGODashboard depends on `localStorage.user` being set
- NGOLogin must store full NGO object including `_id`

### With Transaction System
- Queries `/api/transactions` (existing endpoint)
- Filters results by NGO ID/Name

### With File System
- Uses `express.static()` to serve uploads
- Multer handles storage configuration

## Security Considerations

### Current (Development)
- No authentication middleware
- File uploads not validated beyond MIME type
- No rate limiting on uploads

### Recommended for Production
1. Add JWT verification middleware:
```javascript
router.use((req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  // Verify token and set req.user
});
```

2. Restrict NGO to own reports:
```javascript
export const getSpendingReportsByNGO = asyncHandler(async (req, res) => {
  const { ngoId } = req.params;
  if (req.user.id !== ngoId) throw new Error('Unauthorized');
  // ...
});
```

3. Validate file uploads:
```javascript
// Scan for malware
// Check actual file content vs MIME type
// Implement rate limiting
```

## Performance Optimizations

### Current
- All transactions fetched and filtered client-side
- No pagination on reports

### Recommended
1. **Backend filtering**: Filter by ngoId on server:
```javascript
const ngoTransactions = await Transaction.find({ ngoId });
```

2. **Pagination**: Implement pagination for large datasets:
```javascript
const skip = (page - 1) * limit;
const reports = await SpendingReport
  .find({ ngoId })
  .skip(skip)
  .limit(limit);
```

3. **Indexing**: Add MongoDB index on ngoId:
```javascript
spendingReportSchema.index({ ngoId: 1 });
```

4. **Caching**: Cache frequently accessed reports

## Testing Strategy

### Unit Tests (Backend)
```javascript
describe('ngoController', () => {
  describe('uploadSpendingReport', () => {
    test('should create new report with valid data');
    test('should reject without required fields');
    test('should handle file upload');
  });
});
```

### Integration Tests (Frontend)
```javascript
describe('NGODashboard', () => {
  test('should fetch and display donations');
  test('should open upload modal');
  test('should submit report successfully');
  test('should show updated balance');
});
```

### E2E Tests
1. Login as NGO
2. View dashboard
3. Upload spending report
4. Verify in table
5. Check balance updated
6. Download document
7. Logout
