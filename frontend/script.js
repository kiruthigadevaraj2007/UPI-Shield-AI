const scanBtn = document.getElementById("scanBtn");
const result = document.getElementById("result");
const historyList = document.getElementById("historyList");

function safeText(value) {
    const element = document.createElement("span");
    element.textContent = value ?? "";
    return element.innerHTML;
}
// DYNAMIC CONTENT TRANSLATIONS

function getCurrentLanguage() {
    return document.getElementById("languageSelect")?.value || "en";
}

function translateText(english, tamil) {
    return getCurrentLanguage() === "ta" ? tamil : english;
}

function translateStatus(status) {
    const translations = {
        "LOW RISK": "குறைந்த ஆபத்து",
        "SUSPICIOUS": "சந்தேகத்திற்குரியது",
        "HIGH RISK": "அதிக ஆபத்து"
    };

    return getCurrentLanguage() === "ta"
        ? (translations[status] || status)
        : status;
}
// DETECTION REASON TRANSLATIONS

function translateReason(reason) {

    if (getCurrentLanguage() !== "ta") {
        return reason;
    }

    const translations = {

        "UPI ID missing":
            "UPI ஐடி இல்லை",

        "Invalid UPI ID format":
            "தவறான UPI ஐடி வடிவம்",

        "Unusual UPI ID pattern":
            "சந்தேகத்திற்குரிய UPI ஐடி அமைப்பு",

        "Invalid QR amount":
            "தவறான QR தொகை",

        "Unusually high QR amount":
            "வழக்கத்திற்கு மாறாக அதிக QR தொகை",

        "QR amount has unusual decimal precision":
            "QR தொகையில் வழக்கத்திற்கு மாறான தசம எண்கள் உள்ளன",

        "QR amount not specified":
            "QR தொகை குறிப்பிடப்படவில்லை",

        "QR amount does not match expected amount":
            "QR தொகை எதிர்பார்க்கப்பட்ட தொகையுடன் பொருந்தவில்லை",

        "Unusual or unsupported UPI QR format":
            "சந்தேகத்திற்குரிய அல்லது ஆதரிக்கப்படாத UPI QR வடிவம்",

        "Duplicate payment parameters detected":
            "மீண்டும் வரும் கட்டண விவரங்கள் கண்டறியப்பட்டன",

        "UPI ID parameter mismatch":
            "UPI ஐடி விவரங்கள் பொருந்தவில்லை",

        "QR amount parameter mismatch":
            "QR தொகை விவரங்கள் பொருந்தவில்லை",

        "Invalid amount parameter in QR":
            "QR-ல் தவறான தொகை விவரம் உள்ளது",

        "QR found in previous scan history":
            "இந்த QR ஏற்கனவே ஸ்கேன் வரலாற்றில் உள்ளது"

    };

    return translations[reason] || reason;
}
// VOICE ALERTS
// BILINGUAL VOICE ALERTS
function speakRiskAlert(status) {

    if (!("speechSynthesis" in window)) {
        console.log("Voice alerts not supported");
        return;
    }

    window.speechSynthesis.cancel();

    const selectedLanguage =
        document.getElementById("languageSelect")?.value || "en";

    let message = "";
    let voiceLanguage = "en-IN";

    if (selectedLanguage === "ta") {

        voiceLanguage = "ta-IN";

        if (status === "LOW RISK") {
            message = "இந்த QR குறியீட்டில் குறைந்த ஆபத்து உள்ளது. பணம் செலுத்துவதற்கு முன் விவரங்களை சரிபார்க்கவும்.";
        }
        else if (status === "SUSPICIOUS") {
            message = "எச்சரிக்கை! சந்தேகத்திற்குரிய QR குறியீடு கண்டறியப்பட்டுள்ளது. பணம் செலுத்துவதற்கு முன் சரிபார்க்கவும்.";
        }
        else if (status === "HIGH RISK") {
            message = "அபாய எச்சரிக்கை! இந்த QR குறியீடு அதிக ஆபத்தானது. பணம் செலுத்த வேண்டாம்.";
        }

    } else {

        voiceLanguage = "en-IN";

        if (status === "LOW RISK") {
            message = "Low risk QR code. Please verify the details before payment.";
        }
        else if (status === "SUSPICIOUS") {
            message = "Warning! Suspicious QR code detected. Verify before making payment.";
        }
        else if (status === "HIGH RISK") {
            message = "Alert! High risk QR code detected. Do not proceed with payment.";
        }

    }

    if (message !== "") {

        const speech = new SpeechSynthesisUtterance(message);

        speech.lang = voiceLanguage;
        speech.rate = 0.85;
        speech.pitch = 1;

        window.speechSynthesis.speak(speech);
    }
}

// DASHBOARD
async function loadDashboard() {

    try {

        const response = await fetch("/dashboard");
        const data = await response.json();

        if (!response.ok) {
            throw new Error("Dashboard loading failed");
        }

        document.getElementById("totalScans").textContent =
            data.total_scans;

        document.getElementById("lowRisk").textContent =
            data.low_risk;

        document.getElementById("suspicious").textContent =
            data.suspicious;

        document.getElementById("highRisk").textContent =
            data.high_risk;
        document.getElementById("totalMessageScans").textContent =
            data.total_message_scans;

        document.getElementById("messageLowRisk").textContent =
            data.message_low_risk;

        document.getElementById("messageSuspicious").textContent =
            data.message_suspicious;

        document.getElementById("messageHighRisk").textContent =
            data.message_high_risk;    

        const total = data.total_scans || 0;
        const isTamil = getCurrentLanguage() === "ta";

        const risks = [
            {
                name: isTamil ? "குறைந்த ஆபத்து" : "Low Risk",
                count: data.low_risk || 0,
                className: "risk-low"
            },
            {
                name: isTamil ? "சந்தேகத்திற்குரியது" : "Suspicious",
                count: data.suspicious || 0,
                className: "risk-suspicious"
            },
            {
                name: isTamil ? "அதிக ஆபத்து" : "High Risk",
                count: data.high_risk || 0,
                className: "risk-high"
            }
        ];

        let chartHTML = "";

        risks.forEach(risk => {

            const percentage = total > 0
                ? (risk.count / total) * 100
                : 0;

            chartHTML += `
                <div class="risk-row">

                    <div class="risk-label">
                        <span>${risk.name}</span>
                        <span>${risk.count} (${percentage.toFixed(1)}%)</span>
                    </div>

                    <div class="risk-track">
                        <div
                            class="risk-fill ${risk.className}"
                            style="width: ${percentage}%">
                        </div>
                    </div>

                </div>
            `;

        });

        document.getElementById("riskChart").innerHTML =
            chartHTML;

    } catch (error) {

        console.error("Dashboard Error:", error);

    }
}


// HISTORY
// HISTORY DATA
let allHistoryRecords = [];

async function loadHistory() {

    try {

        const response = await fetch("/history");
        const data = await response.json();

        if (!response.ok) {
            throw new Error("History loading failed");
        }

        allHistoryRecords = data;

        renderHistory();

    } catch (error) {

        historyList.innerHTML =
            "Unable to load history: " +
            safeText(error.message);

    }
}


// DISPLAY FILTERED HISTORY
function renderHistory() {

    const searchInput =
        document.getElementById("historySearch");

    const statusInput =
        document.getElementById("statusFilter");

    const isTamil = getCurrentLanguage() === "ta";

    const searchText =
        searchInput.value.trim().toLowerCase();

    const selectedStatus =
        statusInput.value;

    const filteredRecords = allHistoryRecords.filter(record => {

        const upi = (record.upi_id || "").toLowerCase();

        const matchesSearch =
            upi.includes(searchText);

        const matchesStatus =
            selectedStatus === "ALL" ||
            record.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });

    if (filteredRecords.length === 0) {

        historyList.innerHTML = isTamil
            ? "பொருந்தக்கூடிய ஸ்கேன் பதிவுகள் எதுவும் இல்லை."
            : "No matching scan records found.";

        return;
    }

    let table = `
        <table class="history-table">
            <thead>
                <tr>
                    <th>${isTamil ? "UPI ஐடி" : "UPI ID"}</th>
                    <th>${isTamil ? "தொகை" : "Amount"}</th>
                    <th>${isTamil ? "ஆபத்து மதிப்பெண்" : "Risk Score"}</th>
                    <th>${isTamil ? "நிலை" : "Status"}</th>
                    <th>${isTamil ? "ஸ்கேன் தேதி மற்றும் நேரம்" : "Scan Date & Time"}</th>
                </tr>
            </thead>
            <tbody>
    `;

    filteredRecords.forEach(record => {

        let statusText = record.status || "";

        if (isTamil) {
            statusText = translateStatus(record.status);
        }

        table += `
            <tr>
                <td>${safeText(record.upi_id || (isTamil ? "கண்டறியப்படவில்லை" : "Not found"))}</td>

                <td>
                    ${
                        record.amount !== null
                        ? "₹" + safeText(record.amount)
                        : (isTamil ? "குறிப்பிடப்படவில்லை" : "Not specified")
                    }
                </td>

                <td>${safeText(record.risk_score)}/100</td>

                <td>${safeText(statusText)}</td>

                <td>${safeText(record.scanned_at)}</td>
            </tr>
        `;

    });

    table += `
            </tbody>
        </table>
    `;

    historyList.innerHTML = table;
}


// SEARCH AND FILTER EVENTS
document.getElementById("historySearch")
    .addEventListener("input", renderHistory);

document.getElementById("statusFilter")
    .addEventListener("change", renderHistory);


// QR SCANNER
if (scanBtn) {
scanBtn.addEventListener("click", async function () {

    const isTamil = getCurrentLanguage() === "ta";

    const amountInput =
        document.getElementById("expectedAmount");

    const fileInput =
        document.getElementById("qrFile");

    const expectedAmount =
        amountInput.value.trim();

    const qrFile = fileInput.files[0];

    if (!qrFile) {

        result.innerHTML = isTamil
            ? "<h3>தயவுசெய்து QR படத்தை பதிவேற்றவும்.</h3>"
            : "<h3>Please upload a QR image.</h3>";

        return;
    }

    if (
        expectedAmount !== "" &&
        (!Number.isFinite(Number(expectedAmount)) ||
         Number(expectedAmount) <= 0)
    ) {

        result.innerHTML = isTamil
            ? "<h3>சரியான எதிர்பார்க்கப்படும் தொகையை உள்ளிடவும்.</h3>"
            : "<h3>Enter a valid expected amount.</h3>";

        return;
    }

    const formData = new FormData();

    formData.append("qr_image", qrFile);

    if (expectedAmount !== "") {
        formData.append("expected_amount", expectedAmount);
    }

    result.innerHTML = isTamil
        ? "<h3>QR குறியீடு ஸ்கேன் செய்யப்படுகிறது...</h3>"
        : "<h3>Scanning QR Code...</h3>";

    scanBtn.disabled = true;

    try {

        const response = await fetch("/scan", {
            method: "POST",
            body: formData
        });

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error(
                "Invalid server response. HTTP " + response.status
            );
        }

        if (!response.ok) {
            throw new Error(data.error || "Scan failed");
        }

        const fraud = data.fraud_result;

        if (!fraud) {
            throw new Error("Fraud result not received.");
        }

        let reasons = "";

        if (fraud.reasons && fraud.reasons.length > 0) {

            reasons = fraud.reasons
                .map(reason => `<li>${safeText(translateReason(reason))}</li>`)
                .join("");

        } else {

            reasons = isTamil
                ? "<li>சந்தேகத்திற்குரிய செயல்பாடுகள் கண்டறியப்படவில்லை.</li>"
                : "<li>No suspicious patterns detected.</li>";

        }

        const statusText = translateStatus(fraud.status);

        result.innerHTML = `

            <h2>${isTamil
                ? "UPI Shield AI - ஸ்கேன் முடிவு"
                : "UPI Shield AI - Scan Result"}</h2>

            <p>
                <b>${isTamil ? "UPI ஐடி:" : "UPI ID:"}</b>
                ${safeText(data.upi_id || (isTamil ? "கண்டறியப்படவில்லை" : "Not found"))}
            </p>

            <p>
                <b>${isTamil ? "QR தொகை:" : "QR Amount:"}</b>
                ${
                    data.qr_amount !== null &&
                    data.qr_amount !== undefined
                    ? "₹" + safeText(data.qr_amount)
                    : (isTamil ? "குறிப்பிடப்படவில்லை" : "Not specified")
                }
            </p>

            <p>
                <b>${isTamil ? "எதிர்பார்க்கப்படும் தொகை:" : "Expected Amount:"}</b>
                ${
                    data.expected_amount !== null &&
                    data.expected_amount !== undefined
                    ? "₹" + safeText(data.expected_amount)
                    : (isTamil ? "உள்ளிடப்படவில்லை" : "Not entered")
                }
            </p>

            <h3>
                ${isTamil ? "ஆபத்து மதிப்பெண்:" : "Risk Score:"}
                ${safeText(fraud.risk_score)}/100
            </h3>

            <h2>${safeText(statusText)}</h2>

            <h3>${isTamil ? "கண்டறியப்பட்ட காரணங்கள்" : "Detection Reasons"}</h3>

            <ul>${reasons}</ul>

            <p><small>
                ${isTamil
                    ? "இது ஒரு மாதிரி ஆபத்து மதிப்பீடு மட்டுமே. உண்மையான மோசடி என்பதை உறுதிப்படுத்தாது."
                    : "This is a prototype risk assessment, not confirmation of actual fraud."}
            </small></p>

        `;

        speakRiskAlert(fraud.status);

        await loadDashboard();
        await loadHistory();

    } catch (error) {

        result.innerHTML = `
            <h3>${isTamil ? "ஸ்கேன் பிழை" : "Scan Error"}</h3>
            <p>${safeText(error.message)}</p>
        `;

        console.error("QR Scan Error:", error);

    } finally {

        scanBtn.disabled = false;

    }

});

}


// LOAD DATA WHEN PAGE OPENS
loadDashboard();
loadHistory();
// DOWNLOAD SCAN HISTORY AS CSV
const exportBtn = document.getElementById("exportBtn");

if (exportBtn) {

    exportBtn.addEventListener("click", async function () {

        const isTamil = getCurrentLanguage() === "ta";

        try {

            const response = await fetch("/history");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    isTamil
                        ? "அறிக்கையை பதிவிறக்கம் செய்ய முடியவில்லை"
                        : "Unable to download report"
                );
            }

            if (data.length === 0) {

                alert(
                    isTamil
                        ? "ஸ்கேன் பதிவுகள் எதுவும் இல்லை!"
                        : "No scan records available!"
                );

                return;
            }

            let csv = isTamil
                ? "UPI ஐடி,தொகை,ஆபத்து மதிப்பெண்,நிலை,ஸ்கேன் தேதி மற்றும் நேரம்\n"
                : "UPI ID,Amount,Risk Score,Status,Scan Date & Time\n";

            data.forEach(record => {

                const row = [
                    record.upi_id || (
                        isTamil ? "கண்டறியப்படவில்லை" : "Not found"
                    ),

                    record.amount ?? (
                        isTamil ? "குறிப்பிடப்படவில்லை" : "Not specified"
                    ),

                    record.risk_score,

                    translateStatus(record.status),

                    record.scanned_at
                ];

                const formattedRow = row.map(value => {

                    return '"' +
                        String(value).replace(/"/g, '""') +
                        '"';

                });

                csv += formattedRow.join(",") + "\n";

            });

            const blob = new Blob(
                ["\uFEFF" + csv],
                { type: "text/csv;charset=utf-8;" }
            );

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;
            link.download = isTamil
                ? "UPI_Shield_Scan_Report_Tamil.csv"
                : "UPI_Shield_Scan_Report_English.csv";

            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            URL.revokeObjectURL(url);

        } catch (error) {

            alert(error.message);

        }

    });

}
// TAMIL AND ENGLISH LANGUAGE SWITCH

const languageSelect = document.getElementById("languageSelect");

function changeLanguage(language) {

    document.documentElement.lang = language;

    // Change all static website text
    document.querySelectorAll("[data-en][data-ta]").forEach(element => {

        element.textContent =
            language === "ta"
            ? element.dataset.ta
            : element.dataset.en;

    });

    // Change input placeholders
    document.querySelectorAll("[data-placeholder-en][data-placeholder-ta]")
        .forEach(element => {

            element.placeholder =
                language === "ta"
                ? element.dataset.placeholderTa
                : element.dataset.placeholderEn;

        });

    // Change dropdown options
    document.querySelectorAll("#statusFilter option").forEach(option => {

        option.textContent =
            language === "ta"
            ? option.dataset.ta
            : option.dataset.en;

    });

    // Update scan result default message
    const result = document.getElementById("result");

    if (!result.innerHTML.trim()) {
        result.textContent =
            language === "ta"
            ? "ஸ்கேன் முடிவு இங்கே காண்பிக்கப்படும்."
            : "Scan result will appear here.";
    }
// Update Message Scanner result language
if (typeof window.latestMessageAnalysis !== "undefined" &&
    window.latestMessageAnalysis) {

    displayMessageAnalysis(window.latestMessageAnalysis, language);

}
}

// Language selection event
if (languageSelect) {

    languageSelect.addEventListener("change", function () {

        changeLanguage(this.value);

    });

    changeLanguage(languageSelect.value);

}
// =====================================
// LIVE CAMERA QR SCANNER
// =====================================

const cameraPreview = document.getElementById("cameraPreview");
const cameraCanvas = document.getElementById("cameraCanvas");
const startCameraBtn = document.getElementById("startCameraBtn");
const stopCameraBtn = document.getElementById("stopCameraBtn");
const cameraStatus = document.getElementById("cameraStatus");

let cameraStream = null;
let cameraInterval = null;
let cameraBusy = false;

async function startLiveCamera() {

    if (typeof jsQR === "undefined") {
        cameraStatus.textContent =
            "QR scanner library could not load. Check internet connection.";
        return;
    }

    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: "environment" }
            },
            audio: false
        });

        cameraPreview.srcObject = cameraStream;
        await cameraPreview.play();

        startCameraBtn.disabled = true;
        stopCameraBtn.disabled = false;

        cameraStatus.textContent =
            "Camera started. Show a UPI QR code.";

        cameraInterval = setInterval(() => {

            if (
                cameraBusy ||
                !cameraPreview.videoWidth ||
                cameraPreview.readyState < 2
            ) {
                return;
            }

            cameraCanvas.width = cameraPreview.videoWidth;
            cameraCanvas.height = cameraPreview.videoHeight;

            const context = cameraCanvas.getContext("2d");

            context.drawImage(
                cameraPreview,
                0,
                0,
                cameraCanvas.width,
                cameraCanvas.height
            );

            const imageData = context.getImageData(
                0,
                0,
                cameraCanvas.width,
                cameraCanvas.height
            );

            const code = jsQR(
                imageData.data,
                imageData.width,
                imageData.height
            );

            if (code && code.data) {
                cameraBusy = true;
                processLiveQR();
            }

        }, 250);

    } catch (error) {

        console.error("Camera error:", error);

        cameraStatus.textContent =
            "Unable to access camera. Allow camera permission and try again.";
    }
}


async function processLiveQR() {

    cameraStatus.textContent = "QR detected. Checking for fraud...";

    const scale = Math.min(1, 640 / cameraPreview.videoWidth);

    cameraCanvas.width = Math.floor(cameraPreview.videoWidth * scale);
    cameraCanvas.height = Math.floor(cameraPreview.videoHeight * scale);

    const context = cameraCanvas.getContext("2d");

    context.drawImage(
        cameraPreview,
        0,
        0,
        cameraCanvas.width,
        cameraCanvas.height
    );

    cameraCanvas.toBlob(async (blob) => {

        if (!blob) {
            cameraStatus.textContent = "Unable to capture QR image.";
            cameraBusy = false;
            return;
        }

        const formData = new FormData();

        const qrFile = new File(
            [blob],
            "live-camera-qr.jpg",
            { type: "image/jpeg" }
        );

        formData.append("qr_image", qrFile);

        const expectedAmount =
            document.getElementById("expectedAmount").value.trim();

        if (expectedAmount) {
            formData.append("expected_amount", expectedAmount);
        }

        try {

            const response = await fetch("/scan", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            const resultBox = document.getElementById("result");

            if (!response.ok) {
                resultBox.textContent =
                    data.error || "QR scanning failed.";
                    console.log("LIVE QR ERROR:", data);

                cameraStatus.textContent = "Scan failed.";
                return;
                
            }

            const fraud = data.fraud_result;

            resultBox.innerHTML = `
                <h3>Live Camera Scan Result</h3>
                <p><strong>QR Amount:</strong> ₹${safeText(data.qr_amount ?? "Not available")}</p>
                <p><strong>Expected Amount:</strong> ₹${safeText(data.expected_amount ?? "Not entered")}</p>
                <p><strong>Risk Score:</strong> ${safeText(fraud.risk_score)}</p>
                <p><strong>Status:</strong> ${safeText(fraud.status)}</p>
                <p><strong>Reason:</strong> ${safeText(
                    Array.isArray(fraud.reasons)
                        ? fraud.reasons.join(", ")
                        : fraud.reason || "No additional reason"
                )}</p>
            `;

            cameraStatus.textContent = "QR scan completed successfully.";

            if (typeof speakRiskAlert === "function") {
                speakRiskAlert(fraud.status);
            }

            if (typeof loadDashboard === "function") {
                await loadDashboard();
            }

            if (typeof loadHistory === "function") {
                await loadHistory();
            }

        } catch (error) {
            console.error("Live scan error:", error);
            cameraStatus.textContent =
                "Something went wrong while checking the QR.";
        } finally {
            stopLiveCamera();
            cameraBusy = false;
        }

    }, "image/png");
}


function stopLiveCamera() {

    if (cameraInterval) {
        clearInterval(cameraInterval);
        cameraInterval = null;
    }

    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    if (cameraPreview) {
        cameraPreview.srcObject = null;
    }

    startCameraBtn.disabled = false;
    stopCameraBtn.disabled = true;
}


startCameraBtn.addEventListener("click", startLiveCamera);
stopCameraBtn.addEventListener("click", stopLiveCamera);
// =====================================
// MESSAGE SCAM DETECTION
// =====================================

window.latestMessageAnalysis = null;

// Existing JavaScript code starts here...

// =====================================
// LANGUAGE SWITCHING
// =====================================

function changeLanguage(language) {

    document.documentElement.lang = language;

    // Change all static website text
    document.querySelectorAll("[data-en][data-ta]").forEach(element => {
        element.textContent =
            language === "ta"
            ? element.dataset.ta
            : element.dataset.en;
    });

    // Change input placeholders
    document.querySelectorAll(
        "[data-placeholder-en][data-placeholder-ta]"
    ).forEach(element => {
        element.placeholder =
            language === "ta"
            ? element.dataset.placeholderTa
            : element.dataset.placeholderEn;
    });

    // Change dropdown options
    document.querySelectorAll("#statusFilter option").forEach(option => {
        option.textContent =
            language === "ta"
            ? option.dataset.ta
            : option.dataset.en;
    });

    // QR result default message
    const result = document.getElementById("result");

    if (result && !result.innerHTML.trim()) {
        result.textContent =
            language === "ta"
            ? "ஸ்கேன் முடிவு இங்கே காண்பிக்கப்படும்."
            : "Scan result will appear here.";
    }

    // Update previous message analysis
    if (window.latestMessageAnalysis) {
        displayMessageAnalysis(window.latestMessageAnalysis, language);
    }

    // Update message button
    const messageScanBtn =
        document.getElementById("messageScanBtn");

    if (messageScanBtn && !messageScanBtn.disabled) {
        messageScanBtn.textContent =
            language === "ta"
            ? "செய்தியை ஆய்வு செய்யவும்"
            : "Analyse Message";
    }
}

// =====================================
// DISPLAY MESSAGE ANALYSIS
// =====================================

function displayMessageAnalysis(analysis, language = "en") {

    const messageResult =
        document.getElementById("messageResult");

    const tamil = language === "ta";

    const translations = {

        title: tamil ? "செய்தி ஆய்வு முடிவு" : "Message Analysis Result",
        risk: tamil ? "ஆபத்து மதிப்பெண்" : "Risk Score",
        indicators: tamil ? "கண்டறியப்பட்ட அறிகுறிகள்" : "Detected Indicators",
        advice: tamil ? "பாதுகாப்பு ஆலோசனை" : "Safety Advice",

        speak: tamil ? "🔊 முடிவைக் கேட்கவும்" : "🔊 Read Result",
        stop: tamil ? "⏹ குரலை நிறுத்தவும்" : "⏹ Stop Voice",

        status: {
            "HIGH RISK": tamil ? "அதிக ஆபத்து" : "HIGH RISK",
            "SUSPICIOUS": tamil ? "சந்தேகத்திற்குரியது" : "SUSPICIOUS",
            "LOW RISK": tamil ? "குறைந்த ஆபத்து" : "LOW RISK"
        },

        reasons: {
            "Urgent or threatening language detected":
                "அவசரமான அல்லது மிரட்டும் வார்த்தைகள் கண்டறியப்பட்டன",
            "Sensitive information request detected":
                "ரகசிய தகவல்களைக் கேட்கும் கோரிக்கை கண்டறியப்பட்டது",
            "Unexpected reward or cashback offer detected":
                "எதிர்பாராத பரிசு அல்லது கேஷ்பேக் சலுகை கண்டறியப்பட்டது",
            "Message contains a link that needs verification":
                "சரிபார்க்க வேண்டிய இணைய இணைப்பு உள்ளது",
            "Unusual website domain detected":
                "சந்தேகத்திற்குரிய இணையதள முகவரி கண்டறியப்பட்டது",
            "No known suspicious message indicators detected":
                "அறியப்பட்ட சந்தேகத்திற்குரிய அறிகுறிகள் எதுவும் இல்லை"
        },

        advice: {
            "HIGH RISK":
                "இணைப்புகளைத் திறக்க வேண்டாம். OTP, UPI PIN அல்லது கடவுச்சொல்லைப் பகிர வேண்டாம். அதிகாரப்பூர்வ வங்கி செயலியில் சரிபார்க்கவும்.",
            "SUSPICIOUS":
                "கவனமாக இருங்கள். செயல்படுவதற்கு முன் அனுப்புநரையும் செய்தியையும் சரிபார்க்கவும்.",
            "LOW RISK":
                "அறியப்பட்ட மோசடி அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை. இருப்பினும் எதிர்பாராத பணக் கோரிக்கைகளைச் சரிபார்க்கவும்."
        }
    };

    const safeText = value => {
        const element = document.createElement("div");
        element.textContent = String(value);
        return element.innerHTML;
    };

    const reasons = analysis.reasons.map(reason => {
        return `<li>${safeText(
            tamil ? (translations.reasons[reason] || reason) : reason
        )}</li>`;
    }).join("");

    const status =
        translations.status[analysis.status] || analysis.status;

    const advice = tamil
        ? translations.advice[analysis.status]
        : analysis.advice;

    messageResult.innerHTML = `
        <h3>${translations.title}</h3>
        <h2>${safeText(status)}</h2>

        <p>
            <strong>${translations.risk}:</strong>
            ${safeText(analysis.risk_score)} / 100
        </p>

        <h4>${translations.indicators}</h4>
        <ul>${reasons}</ul>

        <h4>${translations.advice}</h4>
        <p>${safeText(advice)}</p>

        <button type="button" id="readResultBtn">
            ${translations.speak}
        </button>

        <button type="button" id="stopVoiceBtn">
            ${translations.stop}
        </button>
    `;

    document.getElementById("readResultBtn").onclick = function () {

        if (!("speechSynthesis" in window)) {
            alert("Voice output is not supported in this browser.");
            return;
        }

        window.speechSynthesis.cancel();

        const spokenReasons = analysis.reasons.map(reason =>
            tamil ? (translations.reasons[reason] || reason) : reason
        ).join(". ");

        const speechText = tamil
            ? `செய்தி ஆய்வு முடிவு. ${status}. ஆபத்து மதிப்பெண் ${analysis.risk_score} out of 100. கண்டறியப்பட்ட அறிகுறிகள். ${spokenReasons}. பாதுகாப்பு ஆலோசனை. ${advice}`
            : `Message analysis result. ${status}. Risk score ${analysis.risk_score} out of 100. Detected indicators. ${spokenReasons}. Safety advice. ${advice}`;

        const utterance = new SpeechSynthesisUtterance(speechText);

        utterance.lang = tamil ? "ta-IN" : "en-IN";
        utterance.rate = 0.9;

        window.speechSynthesis.speak(utterance);
    };

    document.getElementById("stopVoiceBtn").onclick = function () {
        window.speechSynthesis.cancel();
    };
}

// =====================================
// MESSAGE SCAN BUTTON
// =====================================

const messageInput =
    document.getElementById("messageInput");

const messageScanBtn =
    document.getElementById("messageScanBtn");

const messageResult =
    document.getElementById("messageResult");

if (messageScanBtn) {

    messageScanBtn.addEventListener("click", async function () {

        const message = messageInput.value.trim();

        if (!message) {
            messageResult.textContent =
                document.documentElement.lang === "ta"
                ? "தயவுசெய்து ஒரு செய்தியை உள்ளிடவும்."
                : "Please enter a message to analyse.";

            return;
        }

        messageScanBtn.disabled = true;
        messageScanBtn.textContent = "Analysing...";

        messageResult.textContent =
            "Analysing your message...";

        try {

            const response = await fetch("/scan-message", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Analysis failed"
                );
            }

            window.latestMessageAnalysis = data.analysis;

            const language =
                document.documentElement.lang || "en";

            displayMessageAnalysis(
                window.latestMessageAnalysis,
                language
            );

        } catch (error) {

            messageResult.textContent =
                "Error: " + error.message;

        } finally {

            messageScanBtn.disabled = false;

            messageScanBtn.textContent =
                document.documentElement.lang === "ta"
                ? "செய்தியை ஆய்வு செய்யவும்"
                : "Analyse Message";
        }

    });

}
// =====================================
// VOICE INPUT FOR MESSAGE SCANNER
// =====================================

const voiceInputBtn = document.getElementById("voiceInputBtn");
const voiceMessageInput = document.getElementById("messageInput");
const voiceStatus = document.getElementById("voiceStatus");
const voiceLanguage = document.getElementById("voiceLanguage");

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (voiceInputBtn && SpeechRecognition) {

    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;

    voiceInputBtn.addEventListener("click", function () {

        recognition.lang = voiceLanguage.value;

        voiceStatus.textContent = "Listening... Speak now.";
        voiceInputBtn.disabled = true;

        try {
            recognition.start();
        } catch (error) {
            voiceStatus.textContent = "Please try clicking again.";
            voiceInputBtn.disabled = false;
        }

    });

    recognition.onresult = function (event) {

        const spokenText = event.results[0][0].transcript;

        voiceMessageInput.value = spokenText;

        voiceStatus.textContent = "Voice converted to text successfully!";

    };

    recognition.onerror = function (event) {

        voiceStatus.textContent = "Microphone error: " + event.error;

    };

    recognition.onend = function () {

        voiceInputBtn.disabled = false;

    };

} else if (voiceInputBtn) {

    voiceStatus.textContent =
        "Voice recognition is not supported. Please use Google Chrome.";

}