import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ከ Firebase Console -> Project settings -> Your apps ያገኙትን ያስገቡ
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "evisa-app-75dd1.firebaseapp.com",
  projectId: "evisa-app-75dd1",
  storageBucket: "evisa-app-75dd1.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// CAPTCHA ማመንጫ
let currentCaptcha = "";
const captchaCodeEl = document.getElementById("captchaCode");

function generateCaptcha() {
  currentCaptcha = Math.floor(1000 + Math.random() * 9000).toString();
  captchaCodeEl.textContent = currentCaptcha;
}
generateCaptcha();
document.getElementById("refreshCaptcha").addEventListener("click", generateCaptcha);

// ቅጹ ሲላክ (Submit) ከዳታቤዝ መፈለግ
document.getElementById("trackForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const appNo = document.getElementById("appNumber").value.trim();
  const docNo = document.getElementById("docNumber").value.trim();
  const nat = document.getElementById("nationality").value;
  const captchaInput = document.getElementById("captchaInput").value.trim();
  const resultBox = document.getElementById("resultBox");

  if (captchaInput !== currentCaptcha) {
    resultBox.innerHTML = `<p style="color:red;">Text Verification code is incorrect!</p>`;
    generateCaptcha();
    return;
  }

  resultBox.innerHTML = `<p>Searching...</p>`;

  try {
    const q = query(
      collection(db, "applications"),
      where("visaAppNumber", "==", appNo),
      where("travelDocNumber", "==", docNo),
      where("nationality", "==", nat)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      resultBox.innerHTML = `<p style="color:red;">No application found.</p>`;
      return;
    }

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      resultBox.innerHTML = `
        <table>
          <tr>
            <th>Application No.</th>
            <th>Nationality</th>
            <th>Passport No.</th>
            <th>Status</th>
          </tr>
          <tr>
            <td>${data.visaAppNumber}</td>
            <td>${data.nationality}</td>
            <td>${data.travelDocNumber}</td>
            <td class="status-approved">${data.status}</td>
          </tr>
        </table>
      `;
    });
  } catch (error) {
    resultBox.innerHTML = `<p style="color:red;">Error connecting to database: ${error.message}</p>`;
  }
});
