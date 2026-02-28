# Laughing Buddha Booking System - Setup Instructions

## Google Sheets Setup

### Step 1: Create Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Name it "Laughing Buddha Bookings"
4. In the first row (header row), add these column names exactly:
   - A1: `Timestamp`
   - B1: `Name`
   - C1: `Phone number`
   - D1: `Room type`
   - E1: `Check - in date`
   - F1: `Check - Out date`
   - G1: `Email Address`

### Step 2: Add Apps Script

1. In your Google Sheet, click **Extensions** > **Apps Script**
2. Delete any existing code in the script editor
3. Copy the entire contents of `google-apps-script.js` from this project
4. Paste it into the Apps Script editor
5. Click the **Save** icon (or Ctrl+S / Cmd+S)
6. Name your project "Laughing Buddha Booking System"

### Step 3: Deploy as Web App

1. Click **Deploy** > **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Select **Web app**
4. Fill in the deployment settings:
   - **Description**: "Booking System v1"
   - **Execute as**: Me (your email)
   - **Who has access**: Anyone
5. Click **Deploy**
6. You may need to authorize the script:
   - Click **Authorize access**
   - Choose your Google account
   - Click **Advanced** (if you see a warning)
   - Click "Go to [project name] (unsafe)"
   - Click **Allow**
7. Copy the **Web app URL** (it looks like: `https://script.google.com/macros/s/...../exec`)

### Step 4: Update Website Code

1. Open `src/components/BookingForm.tsx`
2. Find this line (around line 30):
   ```typescript
   const response = await fetch('YOUR_GOOGLE_APPS_SCRIPT_URL_HERE', {
   ```
3. Replace `'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE'` with your Web app URL from Step 3
4. Save the file

## How the System Works

### Booking Process
1. Customer fills out the booking form on your website
2. Form data is sent to Google Apps Script
3. Script checks for double bookings
4. If available, booking is saved to Google Sheet
5. Confirmation email is sent to customer (if email provided)
6. Customer receives success message

### Double Booking Prevention
The system prevents double bookings by:
- Tracking room availability (2 AC rooms, 5 Non-AC rooms)
- Checking for date overlaps with existing bookings
- Counting how many rooms of the same type are already booked for overlapping dates
- Rejecting new bookings if all rooms of that type are occupied

### Example Scenarios

**Scenario 1: No Double Booking**
- You have 2 AC rooms
- Booking 1: AC Room, Jan 1-5
- Booking 2: AC Room, Jan 6-10
- ✅ Both bookings accepted (different dates)

**Scenario 2: Double Booking Allowed**
- You have 2 AC rooms
- Booking 1: AC Room, Jan 1-5
- Booking 2: AC Room, Jan 3-7
- ✅ Both bookings accepted (only 2 rooms booked)

**Scenario 3: Double Booking Prevented**
- You have 2 AC rooms
- Booking 1: AC Room, Jan 1-5
- Booking 2: AC Room, Jan 3-7
- Booking 3: AC Room, Jan 4-6
- ❌ Third booking rejected (all 2 AC rooms already booked for those dates)

## Testing Your Setup

1. Visit your website
2. Click "Book Now"
3. Fill in test booking details
4. Submit the form
5. Check your Google Sheet - you should see the new booking
6. Try booking the same room type for overlapping dates (after using up available rooms)
7. You should get a "room already booked" message

## Troubleshooting

### Form submission fails
- Make sure you updated the Web App URL in BookingForm.tsx
- Check that the Apps Script is deployed as "Anyone" can access
- Verify the Google Sheet has the correct header row

### No email confirmation sent
- Check that the customer provided an email address
- Verify your Google account can send emails
- Check the Apps Script logs: Extensions > Apps Script > Executions

### Double booking not working
- Verify room types match exactly: "AC Room (₹1500-2000)" or "Non-AC Room (₹1200-1500)"
- Check date format is consistent
- Review the checkForDoubleBooking function logic

## Contact Information Update

To change the email address in the future:
1. Update `src/components/Contact.tsx`
2. Update `src/components/Footer.tsx`
3. Update the `google-apps-script.js` file (in the sendConfirmationEmail function)
4. Redeploy the Apps Script

## Security Notes

- The Apps Script runs under your Google account
- Only you can see the actual script code
- The web app URL is public but doesn't expose sensitive data
- Customer data is stored in your Google Sheet (accessible only to you)
- Consider setting up Google Sheet sharing permissions for staff members who need access
