// ==================== CẤU HÌNH ====================
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzUFad1YlaEovu6f6592rnV3EwsvaBDeMT3nJJ7IYfFpNBmAJiCMfTd1VN1oB34sew/exec";
 // 🔹 Dán URL Apps Script của bạn vào đây

// ==================== TRANG FORM ====================
if (document.getElementById("registerForm")) {
  document.getElementById("registerForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const major = document.getElementById("major").value.trim();

    if (!name || !major) return alert("Vui lòng nhập đầy đủ thông tin!");

    // Lưu tạm vào localStorage
    localStorage.setItem("playerInfo", JSON.stringify({ name, major }));

    // Chuyển sang trang vòng quay
    window.location.href = "wheel.html";
  });
}

// ==================== TRANG VÒNG QUAY ====================
if (document.getElementById("wheelCanvas")) {
  const canvas = document.getElementById("wheelCanvas");
  const ctx = canvas.getContext("2d");
  const prizes = ["Voucher 100K", "Cốc FPT", "Sổ tay xịn", "Chúc bạn may mắn!", "Áo thun", "Balo mini"];
  const spinBtn = document.getElementById("spinBtn");
  const result = document.getElementById("result");

  let startAngle = 0;
  const arc = (2 * Math.PI) / prizes.length;
  let spinTimeout = null;
  let spinAngleStart = 0;
  let spinTime = 0;
  let spinTimeTotal = 0;

  function drawWheel() {
    ctx.clearRect(0, 0, 300, 300);
    for (let i = 0; i < prizes.length; i++) {
      const angle = startAngle + i * arc;
      ctx.fillStyle = i % 2 === 0 ? "#fcd34d" : "#fb923c";
      ctx.beginPath();
      ctx.moveTo(150, 150);
      ctx.arc(150, 150, 150, angle, angle + arc, false);
      ctx.lineTo(150, 150);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = "#000";
      ctx.translate(
        150 + Math.cos(angle + arc / 2) * 100,
        150 + Math.sin(angle + arc / 2) * 100
      );
      ctx.rotate(angle + arc / 2);
      ctx.font = "14px sans-serif";
      ctx.fillText(prizes[i], -ctx.measureText(prizes[i]).width / 2, 0);
      ctx.restore();
    }
  }

  function rotateWheel() {
    const spinAngle = spinAngleStart * Math.pow((spinTimeTotal - spinTime) / spinTimeTotal, 2);
    startAngle += (spinAngle * Math.PI) / 180;
    drawWheel();
    spinTime += 30;
    if (spinTime >= spinTimeTotal) stopRotateWheel();
    else spinTimeout = setTimeout(rotateWheel, 30);
  }

  function stopRotateWheel() {
    clearTimeout(spinTimeout);
    const degrees = (startAngle * 180) / Math.PI + 90;
    const arcd = (arc * 180) / Math.PI;
    const index = Math.floor((360 - (degrees % 360)) / arcd) % prizes.length;
    const prize = prizes[index];
    result.textContent = `🎉 Chúc mừng bạn nhận được: ${prize}!`;

    // Gửi dữ liệu lên Google Sheet
    const info = JSON.parse(localStorage.getItem("playerInfo"));
    const payload = { ...info, prize };

    fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    .then(() => console.log("✅ Dữ liệu đã gửi thành công:", payload))
    .catch((err) => console.error("❌ Lỗi gửi dữ liệu:", err));
  }

  function spin() {
    spinAngleStart = Math.random() * 10 + 10;
    spinTime = 0;
    spinTimeTotal = Math.random() * 3000 + 4000;
    rotateWheel();
  }

  drawWheel();
  spinBtn.addEventListener("click", spin);
}
