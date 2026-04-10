# NGO Dashboard - Quick Start & Testing Guide

## Setup Instructions

### 1. Backend Setup
No additional dependencies needed - all imports are already in your `package.json`.

Ensure `multer` is installed in backend:
```bash
cd backend
npm install multer   # Only if not already installed
```

Create uploads folder (if it doesn't exist):
```bash
mkdir -p uploads
```

### 2. Start Backend Server
```bash
cd backend
npm start
# or node server.js
```
Server should run at `http://localhost:5000`

### 3. Start Frontend
```bash
# In the root directory
npm run dev
```

## Testing the NGO Dashboard

### Step 1: NGO Login
1. Navigate to `http://localhost:3000/ngo/login`
2. Use existing NGO credentials (or create a new one at `/ngo/register`)
3. Example credentials (if seed data exists):
   - Email: `ngo@example.com`
   - Password: `password123`

### Step 2: Dashboard Access
- After login, you'll be redirected to `/ngo/dashboard`
- You should see:
  - NGO name in header
  - Three summary cards (Total Donations, Total Spending, Available Balance)
  - Donations table (if any donations exist)
  - Spending Reports table (empty initially)

### Step 3: Upload Spending Report
1. Click "Upload Spending Report" button
2. Fill in the form:
   - **Title**: e.g., "Medical Supplies Purchase"
   - **Category**: Select from dropdown (e.g., "Healthcare")
   - **Amount**: e.g., 5000
   - **Date**: Optional (defaults to today)
   - **Description**: e.g., "Purchased first aid kits and medical equipment"
   - **Document**: Optional file upload (PDF/Image)
3. Click "Submit Report"
4. Success message appears, and report shows in table

### Step 4: Verify Data
- Check that spending report appears in the table
- Verify "Total Spending Reported" card updates
- Check that "Available Balance" decreases by the spent amount
- Download document link works if file was uploaded

## API Endpoints Reference

### Spending Report Endpoints
```
POST   /api/ngo/spending-report
       Upload spending report with file
       Body: FormData { ngoId, ngoName, title, description, amount, category, date, document }
       Returns: Complete spending report object

GET    /api/ngo/spending-reports/:ngoId
       Get all spending reports for a specific NGO
       Returns: Array of spending reports

GET    /api/ngo/spending-reports?status=Pending
       Get all reports filtered by status (Admin)
       Returns: Array of spending reports

PUT    /api/ngo/spending-reports/:id
       Update report status (Admin)
       Body: { status: 'Verified'|'Rejected', adminNotes: '' }
       Returns: Updated report

DELETE /api/ngo/spending-reports/:id
       Delete a spending report
       Returns: Success message
```

## Troubleshooting

### Issue: "Cannot POST /api/ngo/spending-report"
**Solution**: Make sure backend server is running and NGO routes are imported in server.js

### Issue: File not uploading
**Solution**: 
- Check file size (max 5MB)
- Verify file type (PDF, JPEG, PNG, Word)
- Check that `uploads` folder exists and is writable

### Issue: Donations not showing
**Solution**:
- Make sure transactions exist in database matching NGO ID
- Check that NGO ID matches exactly in both objects

### Issue: Redirect not working after login
**Solution**:
- Clear browser localStorage
- Verify App.jsx has the `/ngo/dashboard` route
- Check browser console for errors

## Database Queries for Testing

Using MongoDB/Compass:

### Create test NGO
```javascript
db.ngos.insertOne({
  name: "Test NGO",
  email: "test@ngo.com",
  password: "$2a$10$...", // bcrypt hash
  phone: "9876543210",
  address: "123 Street",
  mission: "Help people",
  category: "Education",
  verified: true,
  createdAt: new Date()
})
```

### Create test transaction
```javascript
db.transactions.insertOne({
  donorId: "donor1",
  donorEmail: "donor@example.com",
  donorName: "John Doe",
  ngoId: "ngo1",
  ngoName: "Test NGO",
  amount: 10000,
  description: "Donation",
  txHash: "0x123abc",
  status: "Success",
  paymentMethod: "UPI",
  createdAt: new Date()
})
```

## Features Implemented

✅ NGO Dashboard page after login
✅ Display total donations received
✅ Show individual donations in table
✅ Upload spending reports
✅ Track spending by category
✅ File attachment support
✅ Available balance calculation
✅ Responsive design
✅ Success/error notifications
✅ Modal form for report upload
✅ Logout functionality

## Next Steps / Enhancements

1. **Admin Panel**: Add admin dashboard to verify/reject spending reports
2. **Email Notifications**: Send email when report is verified
3. **Report Templates**: Pre-filled templates for different expense types
4. **Analytics**: Show spending trends, pie charts by category
5. **JWT Auth**: Add proper authentication middleware
6. **Impact Reports**: Generate impact reports combining donations and spending
7. **Blockchain**: Record verified spending on blockchain
8. **Bulk Upload**: Allow multiple reports in one upload
