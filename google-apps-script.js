// Google Apps Script for Laughing Buddha Restaurant & Guest House Booking System
// Instructions:
// 1. Open your Google Sheet
// 2. Go to Extensions > Apps Script
// 3. Delete any existing code and paste this entire script
// 4. Click Deploy > New Deployment
// 5. Select "Web app" as deployment type
// 6. Set "Execute as" to "Me"
// 7. Set "Who has access" to "Anyone"
// 8. Click Deploy and copy the Web App URL
// 9. Update the URL in src/components/BookingForm.tsx (replace 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE')

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    const data = JSON.parse(e.postData.contents);

    const name = data.name;
    const phone = data.phone;
    const email = data.email || '';
    const roomType = data.roomType;
    const checkIn = data.checkIn;
    const checkOut = data.checkOut;

    if (!name || !phone || !roomType || !checkIn || !checkOut) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Missing required fields'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    if (checkOutDate <= checkInDate) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Check-out date must be after check-in date'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const isDoubleBooked = checkForDoubleBooking(sheet, roomType, checkInDate, checkOutDate);

    if (isDoubleBooked) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Sorry, this room type is already booked for the selected dates. Please choose different dates or contact us at +91 9482767374'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const timestamp = new Date();

    sheet.appendRow([
      timestamp,
      name,
      phone,
      roomType,
      checkIn,
      checkOut,
      email
    ]);

    sendConfirmationEmail(email, name, roomType, checkIn, checkOut);

    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: 'Booking confirmed! We will contact you shortly.'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Error processing booking: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function checkForDoubleBooking(sheet, roomType, newCheckIn, newCheckOut) {
  const data = sheet.getDataRange().getValues();

  const acRoomLimit = 2;
  const nonAcRoomLimit = 5;

  const isAcRoom = roomType.includes('AC Room');
  const roomLimit = isAcRoom ? acRoomLimit : nonAcRoomLimit;

  let overlappingBookings = 0;

  for (let i = 1; i < data.length; i++) {
    const existingRoomType = data[i][3];
    const existingCheckIn = new Date(data[i][4]);
    const existingCheckOut = new Date(data[i][5]);

    const sameRoomType = (isAcRoom && existingRoomType.includes('AC Room')) ||
                         (!isAcRoom && existingRoomType.includes('Non-AC'));

    if (!sameRoomType) continue;

    const hasOverlap = (newCheckIn < existingCheckOut && newCheckOut > existingCheckIn);

    if (hasOverlap) {
      overlappingBookings++;
    }
  }

  return overlappingBookings >= roomLimit;
}

function sendConfirmationEmail(email, name, roomType, checkIn, checkOut) {
  if (!email) return;

  try {
    const subject = 'Booking Confirmation - Laughing Buddha Restaurant Hampi & Guest House';
    const body = `Dear ${name},

Thank you for choosing Laughing Buddha Restaurant Hampi & Guest House!

Your booking details:
- Room Type: ${roomType}
- Check-in: ${checkIn}
- Check-out: ${checkOut}

We will contact you shortly to confirm your reservation and provide additional details.

If you have any questions, please contact us:
Phone: +91 94827 67374
Email: deepsan2011.dk@gmail.com

Address: Main Road, Basapur, Karnataka 583234

We look forward to welcoming you!

Best regards,
Laughing Buddha Team`;

    MailApp.sendEmail(email, subject, body);
  } catch (error) {
    Logger.log('Email sending failed: ' + error.toString());
  }
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'Laughing Buddha Booking System is running'
  })).setMimeType(ContentService.MimeType.JSON);
}
