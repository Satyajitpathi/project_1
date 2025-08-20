let expenses = JSON.parse(localStorage.getItem("expenses")) || {};

// 🆕 Helper function for date formatting (daily)
function formatDate(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

// 🆕 Helper function for month-year formatting (monthly summary)
function formatMonthYear(monthStr) {
  const [year, month] = monthStr.split("-");
  return `${month}/${year}`;
}

function addExpense() {
  const date = document.getElementById("dateInput").value;
  const category = document.getElementById("categoryInput").value;
  const amount = parseFloat(document.getElementById("amountInput").value);

  if (!date || !category || isNaN(amount) || amount <= 0) {
    alert("⚠️ Please enter valid expense details.");
    return;
  }

  // Always make sure expenses[date] is an array
  if (!Array.isArray(expenses[date])) {
    expenses[date] = [];
  }

  expenses[date].push({ category, amount });
  localStorage.setItem("expenses", JSON.stringify(expenses));

  const confirmation = document.getElementById("confirmation");
  confirmation.textContent = "✅ Expense Added!";
  confirmation.style.color = "green";

  // 🕒 Auto hide after 2.5 seconds
  setTimeout(() => {
    confirmation.textContent = "";
  }, 2500);

  // Reset input fields
  document.getElementById("dateInput").value = "";
  document.getElementById("categoryInput").selectedIndex = 0;
  document.getElementById("amountInput").value = "";
}

// Show sections
function showSection(sectionId) {
  document.querySelectorAll("section").forEach(sec => sec.classList.remove("active"));
  document.getElementById(sectionId).classList.add("active");

  if (sectionId === "details") {
    renderExpenses();
    renderSummary();
  }
}

// Render daily expenses (chronological order)
function renderExpenses() {
  const dailyExpensesDiv = document.getElementById("dailyExpenses");
  dailyExpensesDiv.innerHTML = "";

  // ✅ Sort dates before rendering
  const sortedDates = Object.keys(expenses).sort((a, b) => new Date(a) - new Date(b));

  for (const date of sortedDates) {
    const dailyExpenses = expenses[date];
    if (!Array.isArray(dailyExpenses)) continue;

    let dayDiv = document.createElement("div");
    dayDiv.className = "expense-day";

    let total = dailyExpenses.reduce((sum, e) => sum + e.amount, 0);

    dayDiv.innerHTML = `
      <h3>${formatDate(date)} - Total: ₹${total.toFixed(2)}</h3>
      <ul>
        ${dailyExpenses.map(
          (e, i) => `
            <li>
              ${e.category}: ₹${e.amount.toFixed(2)}
              <button class="delete-btn" onclick="deleteExpense('${date}', ${i})">🗑️</button>
            </li>`
        ).join("")}
      </ul>
    `;

    dailyExpensesDiv.appendChild(dayDiv);
  }
}

// Delete expense
function deleteExpense(date, index) {
  if (!Array.isArray(expenses[date])) return;

  expenses[date].splice(index, 1);
  if (expenses[date].length === 0) {
    delete expenses[date];
  }
  localStorage.setItem("expenses", JSON.stringify(expenses));
  renderExpenses();
  renderSummary();
}

// Monthly & Yearly Summary (sorted)
function renderSummary() {
  let monthTotals = {};
  let yearTotals = {};

  for (const [date, dailyExpenses] of Object.entries(expenses)) {
    if (!Array.isArray(dailyExpenses)) continue;

    const d = new Date(date);
    if (isNaN(d)) continue;

    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const year = d.getFullYear();

    let total = dailyExpenses.reduce((sum, e) => sum + e.amount, 0);

    monthTotals[month] = (monthTotals[month] || 0) + total;
    yearTotals[year] = (yearTotals[year] || 0) + total;
  }

  // ✅ Sort months chronologically
  document.getElementById("monthlyExpenses").innerHTML =
    Object.entries(monthTotals)
      .sort(([a], [b]) => new Date(a + "-01") - new Date(b + "-01"))
      .map(([m, t]) => `<p>${formatMonthYear(m)}: ₹${t.toFixed(2)}</p>`)
      .join("");

  // ✅ Sort years chronologically
  document.getElementById("yearlyExpenses").innerHTML =
    Object.entries(yearTotals)
      .sort(([a], [b]) => a - b)
      .map(([y, t]) => `<p>${y}: ₹${t.toFixed(2)}</p>`)
      .join("");
}
