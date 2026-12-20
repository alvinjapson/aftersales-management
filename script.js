
/* =========================================
   API CONNECTION
========================================= */

const API_URL = "https://aftersales-management.alvinjapson.workers.dev";

let sessionToken = "";


/* =========================================
   SERVER COMMUNICATION
========================================= */

async function callServer(action, payload = {}) {

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      action,
      ...payload
    })
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.error || "Server request failed. Please try again."
    );
  }

  return result.data;
}


/* =========================================
   LOGIN
========================================= */

async function signIn(e) {

  e.preventDefault();

  const btn = document.getElementById("loginBtn");
  const msg = document.getElementById("loginMsg");

  msg.textContent = "";
  btn.disabled = true;
  msg.textContent = "Signing in...";

  try {

    const result = await callServer("login", {
      username: document.getElementById("username").value.trim(),
      password: document.getElementById("password").value
    });

    sessionToken = result.token;

    document.getElementById("loginPanel").classList.add("hidden");
    document.getElementById("appPanel").classList.remove("hidden");
    document.getElementById("logout").classList.remove("hidden");
    document.getElementById("password").value = "";
    document.getElementById("query").focus();

    msg.textContent = "";

  } catch (error) {

    msg.textContent = error.message;

  } finally {

    btn.disabled = false;

  }
}


/* =========================================
   LOGOUT
========================================= */

async function signOut() {

  try {

    if (sessionToken) {
      await callServer("logout", {
        token: sessionToken
      });
    }

  } catch (error) {

    console.warn("Logout request did not complete:", error);

  }

  sessionToken = "";

  document.getElementById("appPanel").classList.add("hidden");
  document.getElementById("logout").classList.add("hidden");
  document.getElementById("loginPanel").classList.remove("hidden");
  document.getElementById("results").innerHTML = "";
  document.getElementById("query").value = "";

  closeModal();

}


/* =========================================
   RMA SEARCH
========================================= */

async function runSearch(e) {

  e.preventDefault();

  const query = document.getElementById("query").value.trim();
  const btn = document.getElementById("searchBtn");
  const status = document.getElementById("status");
  const box = document.getElementById("results");

  btn.disabled = true;
  box.innerHTML = "";
  closeModal();

  status.textContent = "Searching RMA records...";

  try {

    const rows = await callServer("searchRma", {
      token: sessionToken,
      query: query
    });

    status.textContent = rows.length
      ? rows.length + " matching RMA record(s) found."
      : "No matching RMA records found.";

    if (!rows.length) {

      const empty = document.createElement("div");

      empty.className = "empty";

      empty.textContent =
        "No records matched your search. Please check the RMA number or serial number.";

      box.appendChild(empty);

      return;

    }

    rows.forEach(record => {

      const card = document.createElement("button");

      card.type = "button";
      card.className = "result";

      const rmaNumber = record["RMA Number"] || "RMA record";
      const model = record["Model"] || record["Product Model"] || "";

      const serials = String(record["Serial Number"] || "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean);

      card.innerHTML = `
        <span class="pill">RMA RECORD</span>
        <h3></h3>
        <div class="result-info">
          <strong>MODEL</strong>
          <div class="modelValue"></div>
        </div>
        <div class="result-info">
          <strong>SERIAL NUMBERS</strong>
          <div class="serialValue"></div>
        </div>
        <div class="result-footer">
          <span class="unitValue"></span>
          <span>View Details →</span>
        </div>
      `;

      card.querySelector("h3").textContent = rmaNumber;

      card.querySelector(".modelValue").textContent =
        model || "Not available";

      card.querySelector(".serialValue").textContent =
        serials.join(", ") || "Not available";

      card.querySelector(".unitValue").textContent =
        serials.length + " Unit(s)";

      card.addEventListener("click", () => showRecord(record));

      box.appendChild(card);

    });

  } catch (error) {

    status.textContent = error.message;

    if (error.message.toLowerCase().includes("session")) {
      signOut();
    }

  } finally {

    btn.disabled = false;

  }

}


/* =========================================
   VIEW RMA DETAILS
========================================= */

function showRecord(record) {

  document.getElementById("modalTitle").textContent =
    record["RMA Number"] || "RMA Record";

  const details = document.getElementById("details");

  details.innerHTML = "";

  const fields = [
    {
      label: "Company Name",
      value: record["Company Name"]
    },
    {
      label: "Model",
      value: record["Model"] || record["Product Model"]
    },
    {
      label: "RMA Number",
      value: record["RMA Number"]
    },
    {
      label: "Serial Number",
      value: record["Serial Number"]
    }
  ];

  fields.forEach(field => {

    if (!field.value) return;

    const item = document.createElement("div");

    item.className = "detail";

    const label = document.createElement("b");
    const value = document.createElement("span");

    label.textContent = field.label;
    value.textContent = field.value;

    item.append(label, value);

    details.appendChild(item);

  });

  const area = document.getElementById("downloadArea");

  area.innerHTML = "";

  const url =
    record["Download URL"] ||
    record["Google Drive Link"] ||
    record["Drive Image URL"];

  if (url) {

    const link = document.createElement("a");

    link.className = "download";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "↓  Download RMA Document";

    area.appendChild(link);

  } else {

    const note = document.createElement("p");

    note.className = "muted";

    note.textContent =
      "No Google Drive document link is recorded for this RMA.";

    area.appendChild(note);

  }

  document.getElementById("modal").classList.remove("hidden");

}


/* =========================================
   CLOSE MODAL
========================================= */

function closeModal() {

  document.getElementById("modal").classList.add("hidden");

}


/* =========================================
   INITIALIZE WEBSITE
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  document.getElementById("loginForm")
    .addEventListener("submit", signIn);

  document.getElementById("searchForm")
    .addEventListener("submit", runSearch);

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
      closeModal();
    }

  });

});
