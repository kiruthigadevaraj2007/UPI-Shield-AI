🔐 UPI Shield AI – UPI QR Fraud Detection System

📌 Project Overview

UPI Shield AI is a web-based application designed to analyze UPI QR codes and identify potential payment risks.        

The system scans uploaded QR code images, extracts UPI payment details, checks suspicious patterns, and classifies the risk level to help users make safer payment decisions.

It also includes a message scam detection feature to identify potentially fraudulent SMS and WhatsApp messages.

🎯 Objectives

- Detect potentially suspicious UPI QR codes.
- Verify QR payment amounts against the expected amount.
- Identify invalid UPI ID formats and suspicious patterns.
- Detect potentially fraudulent messages.
- Maintain QR and message scan history.
- Display scan statistics through a security dashboard.

✨ Key Features

- QR Code Scanner: Upload and analyze UPI QR code images.
- Live Camera Scanner: Scan QR codes using the device camera.
- Amount Verification: Compare QR amount with the expected amount.
- Risk Detection: Classify QR codes as Low Risk, Suspicious, or High Risk.
- Message Scam Detection: Analyze suspicious SMS and WhatsApp messages.
- Voice Input: Enter messages using voice recognition.
- Voice Assistant: Listen to message scan results.
- Tamil and English Support: Switch between languages.
- Security Dashboard: View total scans and risk distribution.
- Scan History: Store and view previous scan details.
- Search and Filter: Find scan records.
- CSV Report: Download scan history.
- Emergency Fraud Assistance: Access cybercrime helpline information and safety steps.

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

```text
project structure:
UPI-Shield-AI/
│
├── backend/
│   ├── app.py
│   ├── database.py
│   ├── fraud_checker.py
│   ├── message_checker.py
│   └── qr_detector.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── database/
│   └── fraud_history.db
│
├── screenshots/
│   ├── 01-home-page.png
│   ├── 02-message-scanner.png
│   ├── 03-dashboard.png
│   ├── 04-qr-scanner.png
│   ├── 05-qr-history.png
│   ├── 06-scan-pdf.png
│   └── 07-emergency-helpline.png
│
├── Dockerfile
├── render.yaml
├── requirements.txt
├── .gitignore
└── README.md
```

Folder Description

- backend/ – Contains Python backend and fraud detection modules.
- frontend/ – Contains HTML, CSS and JavaScript files.
- database/ – Stores QR and message scan history.
- screenshots/ – Contains application screenshots.
- Dockerfile – Application container configuration.
- render.yaml – Render deployment configuration.
- requirements.txt – Python dependencies.
- README.md – Project documentation.

⚙️ Working Process

1. Upload a UPI QR code image or scan using the camera.
2. Extract payment information from the QR code.
3. Analyze the UPI ID and payment amount.
4. Compare the amount with the expected amount, if provided.
5. Calculate a risk score using predefined rules.
6. Display the risk classification.
7. Store scan information in the database.

For message scanning, users can enter or speak a message. The system analyzes suspicious words, links, and fraud-related patterns and displays a risk assessment.

🚦 Risk Classification

- Low Risk: No suspicious patterns detected by the current checks.
- Suspicious: Some potentially unusual patterns are identified.
- High Risk: Multiple or serious risk indicators are detected.

📸 Project Screenshots

1. Home Page
![Home Page](screenshots/01-home-page.png)

2. Message Scam Scanner
![Message Scanner](screenshots/02-message-scanner.png)

3. Security Dashboard
![Dashboard](screenshots/03-dashboard.png)

4. QR Code Scanner
![QR Scanner](screenshots/04-qr-scanner.png)

5. QR Scan History
![QR History](screenshots/05-qr-history.png)

6. Scan PDF
![Scan PDF](screenshots/06-scan-pdf.png)

7. Emergency Fraud Assistance
![Emergency Helpline](screenshots/07-emergency-helpline.png)

🚀 Live Demo

"Open UPI Shield AI" (https://upi-shield-ai.onrender.com)

💻 How to Run Locally

1. Clone the repository:

git clone https://github.com/kiruthigadevaraj2007/UPI-Shield-AI.git

2. Open the project folder:

cd UPI-Shield-AI

3. Install dependencies:

pip install -r requirements.txt

4. Run the application:

python backend/app.py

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
