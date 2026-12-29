🔐 UPI Shield AI – UPI QR Fraud Detection System

📌 Project Overview

UPI Shield AI is a web-based application designed to analyze UPI QR codes and identify potential payment risks.

The system scans uploaded QR code images, extracts UPI payment details, checks suspicious patterns, and classifies the risk level to help users make safer payment decisions.

🎯 Objectives

- Detect potentially suspicious UPI QR codes.
- Verify QR code payment amounts against the expected amount.
- Identify invalid UPI ID formats and suspicious patterns.
- Maintain QR scan history.
- Display scan statistics through a security dashboard.

✨ Key Features

- QR Code Scanner: Upload and analyze UPI QR code images.
- Amount Verification: Compare QR amount with the expected amount.
- Risk Detection: Classify QR codes as Low Risk, Suspicious, or High Risk.
- Security Dashboard: View total scans and risk distribution.
- Scan History: Store and view previous scan details.
- Search and Filter: Find scan records by UPI ID and risk status.
- CSV Report: Download scan history as a CSV file.

🛠️ Technologies Used

Technology| Purpose
HTML| Web page structure
CSS| User interface design
JavaScript| Frontend functionality
Python| Backend programming
Flask| Web framework
SQLite| Database
OpenCV| Image processing
pyzbar| QR code decoding
Docker| Deployment configuration
Render| Cloud hosting

⚙️ Working Process

1. Upload a UPI QR code image.
2. Extract payment information from the QR code.
3. Analyze UPI ID and payment amount.
4. Compare the amount with the expected amount, if provided.
5. Calculate a risk score using predefined rules.
6. Display the risk classification.
7. Store scan information in the database.

🚦 Risk Classification

- Low Risk: No suspicious patterns detected by the current checks.
- Suspicious: Some potentially unusual patterns are identified.
- High Risk: Multiple or serious risk indicators are detected.

📸 Project Screenshots

Home Page

"Home Page" (screenshots/01-home-page.png)

Security Dashboard

"Dashboard" (screenshots/02-dashboard.png)

QR Scanner

"QR Scanner" (screenshots/03-qr-scanner.png)

Scan History

"Scan History" (screenshots/04-scan-history.png)

CSV Report

"CSV Report" (screenshots/05-csv-report.png)

🚀 Live Demo

"Open UPI Shield AI" (https://upi-shield-alonrender.com)

💻 How to Run Locally

1. Clone the repository:

git clone https://github.com/kiruthigadevaraj2007/UPI-Shield-AI.git

2. Open the project folder:

cd UPI-Shield-AI

3. Install dependencies:

pip install -r requirements.txt

4. Run the application:

python backend/app.py

5. Open your browser:

http://127.0.0.1:5000/

⚠️ Disclaimer

UPI Shield AI is an educational prototype. Its risk classification is based on predefined checks and does not guarantee that a QR code is safe or fraudulent. It does not verify bank account ownership, merchant identity, or payment success. Always verify payment details through your trusted UPI application before making a transaction.

🔮 Future Enhancements

- Machine learning-based fraud detection.
- Advanced suspicious QR pattern analysis.
- Verified merchant information integration.
- Real-time fraud intelligence integration.

👩‍💻 Developer

Kiruthiga D

GitHub: "kiruthigadevaraj2007" (https://github.com/kiruthigadevaraj2007)
