const scanBtn = document.getElementById("scanBtn");
const result = document.getElementById("result");
const historyList = document.getElementById("historyList");

function safeText(value) {
    const element = document.createElement("span");
    element.textContent = value ?? "";
    return element.innerHTML;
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

        const total = data.total_scans || 0;

        const risks = [
            {
                name: "Low Risk",
                count: data.low_risk || 0,
                className: "risk-low"
            },
            {
                name: "Suspicious",
                count: data.suspicious || 0,
                className: "risk-suspicious"
            },
            {
                name: "High Risk",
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

        historyList.innerHTML =
            "No matching scan records found.";

        return;
    }

    let table = `
        <table class="history-table">
            <thead>
                <tr>
                    <th>UPI ID</th>
                    <th>Amount</th>
                    <th>Risk Score</th>
                    <th>Status</th>
                    <th>Scan Date & Time</th>
                </tr>
            </thead>
            <tbody>
    `;

    filteredRecords.forEach(record => {

        table += `
            <tr>
                <td>${safeText(record.upi_id || "Not found")}</td>

                <td>
                    ${
                        record.amount !== null
                        ? "₹" + safeText(record.amount)
                        : "Not specified"
                    }
                </td>

                <td>${safeText(record.risk_score)}/100</td>

                <td>${safeText(record.status)}</td>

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

        const amountInput =
            document.getElementById("expectedAmount");

        const fileInput =
            document.getElementById("qrFile");

        const expectedAmount =
            amountInput.value.trim();

        const qrFile = fileInput.files[0];

        if (!qrFile) {

            result.innerHTML =
                "<h3>Please upload a QR image.</h3>";

            return;
        }

        if (
            expectedAmount !== "" &&
            (!Number.isFinite(Number(expectedAmount)) ||
             Number(expectedAmount) <= 0)
        ) {

            result.innerHTML =
                "<h3>Enter a valid expected amount.</h3>";

            return;
        }

        const formData = new FormData();

        formData.append("qr_image", qrFile);

        if (expectedAmount !== "") {

            formData.append(
                "expected_amount",
                expectedAmount
            );

        }

        result.innerHTML =
            "<h3>Scanning QR Code...</h3>";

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
                    "Invalid server response. HTTP " +
                    response.status
                );

            }

            if (!response.ok) {

                throw new Error(
                    data.error || "Scan failed"
                );

            }

            const fraud = data.fraud_result;

            if (!fraud) {

                throw new Error(
                    "Fraud result not received."
                );

            }

            let reasons = "";

            if (
                fraud.reasons &&
                fraud.reasons.length > 0
            ) {

                reasons = fraud.reasons
                    .map(reason =>
                        `<li>${safeText(reason)}</li>`
                    )
                    .join("");

            } else {

                reasons =
                    "<li>No suspicious patterns detected.</li>";

            }

            result.innerHTML = `

                <h2>UPI Shield AI - Scan Result</h2>

                <p>
                    <b>UPI ID:</b>
                    ${safeText(data.upi_id || "Not found")}
                </p>

                <p>
                    <b>QR Amount:</b>
                    ${
                        data.qr_amount !== null &&
                        data.qr_amount !== undefined
                        ? "₹" + safeText(data.qr_amount)
                        : "Not specified"
                    }
                </p>

                <p>
                    <b>Expected Amount:</b>
                    ${
                        data.expected_amount !== null &&
                        data.expected_amount !== undefined
                        ? "₹" + safeText(data.expected_amount)
                        : "Not entered"
                    }
                </p>

                <h3>
                    Risk Score:
                    ${safeText(fraud.risk_score)}/100
                </h3>

                <h2>${safeText(fraud.status)}</h2>

                <h3>Detection Reasons</h3>

                <ul>${reasons}</ul>

                <p><small>
                    This is a prototype risk assessment,
                    not confirmation of actual fraud.
                </small></p>

            `;
            speakRiskAlert(fraud.status);
            // Update dashboard and history
            await loadDashboard();
            await loadHistory();

        } catch (error) {

            result.innerHTML = `
                <h3>Scan Error</h3>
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

        try {

            const response = await fetch("/history");
            const data = await response.json();

            if (!response.ok) {
                throw new Error("Unable to download report");
            }

            if (data.length === 0) {
                alert("No scan records available!");
                return;
            }

            let csv = "UPI ID,Amount,Risk Score,Status,Scan Date & Time\n";

            data.forEach(record => {

                const row = [
                    record.upi_id || "Not found",
                    record.amount ?? "Not specified",
                    record.risk_score,
                    record.status,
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
            link.download = "UPI_Shield_Scan_Report.csv";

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

}

// Language selection event
if (languageSelect) {

    languageSelect.addEventListener("change", function () {

        changeLanguage(this.value);

    });

    changeLanguage(languageSelect.value);

}