
/* =========================================
   API CONNECTION
========================================= */

const API_URL = "https://aftersales-management.alvinjapson.workers.dev";

let sessionToken = "";
let currentUsername = "";
let currentRole = "";
let sparePartsAccess = "Not Allowed";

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
     currentUsername = result.username;
     currentRole = result.role;
     sparePartsAccess = result.sparePartsAccess;

     const userAccessTab = document.getElementById("userAccessTab");
     
      if (currentRole === "Administrator") {
        userAccessTab.classList.remove("hidden");
      } else {
        userAccessTab.classList.add("hidden");
      }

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
   currentUsername = "";
   currentRole = "";
   sparePartsAccess = "Not Allowed";
   
   document.getElementById("userAccessTab").classList.add("hidden");
   
   showSection("rmaSection");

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

/* =========================================
   SPARE PARTS MANAGEMENT
========================================= */

let sparePartsData = [];
let selectedStockPart = null;


/* =========================================
   NAVIGATION
========================================= */

function showSection(sectionId) {

  const sections = [
    "rmaSection",
    "sparePartsSection",
    "userAccessSection"
  ];

  const tabs = [
    "rmaTab",
    "sparePartsTab",
    "userAccessTab"
  ];

  sections.forEach(id => {
    document.getElementById(id).classList.add("hidden");
  });

  tabs.forEach(id => {
    document.getElementById(id).classList.remove("active");
  });

  document.getElementById(sectionId).classList.remove("hidden");

  const tabMap = {
    rmaSection: "rmaTab",
    sparePartsSection: "sparePartsTab",
    userAccessSection: "userAccessTab"
  };

  document.getElementById(tabMap[sectionId]).classList.add("active");

  if (sectionId === "sparePartsSection") {
    loadSpareParts();
  }

  if (sectionId === "userAccessSection") {
    loadUsers();
  }

}

/* =========================================
   LOAD SPARE PARTS
========================================= */

async function loadSpareParts() {

  const status = document.getElementById("sparePartsStatus");
  const table = document.getElementById("sparePartsTable");
  const btn = document.getElementById("refreshPartsBtn");

  status.textContent = "Loading spare parts inventory...";
  btn.disabled = true;

  try {

    const query = document.getElementById("partSearch").value.trim();
    const category = document.getElementById("categoryFilter").value;

    sparePartsData = await callServer("getSpareParts", {
      token: sessionToken,
      query: query,
      category: category
    });

    updateInventorySummary(sparePartsData);
    renderSpareParts(sparePartsData);

    status.textContent =
      sparePartsData.length + " spare part record(s) found.";

  } catch (error) {

    status.textContent = error.message;

    table.innerHTML =
      '<tr><td colspan="7" class="empty">Unable to load inventory.</td></tr>';

    if (error.message.toLowerCase().includes("session")) {
      signOut();
    }

  } finally {

    btn.disabled = false;

  }

}


/* =========================================
   INVENTORY SUMMARY
========================================= */

function updateInventorySummary(parts) {

  const totalHytera = parts.reduce(
    (sum, part) => sum + Number(part.hyteraQuantity || 0), 0
  );

  const totalTCI = parts.reduce(
    (sum, part) => sum + Number(part.tciQuantity || 0), 0
  );

  const lowStockItems = parts.filter(part => {

    const minimum = Number(part.minimumStock || 0);
    const total = Number(part.totalQuantity || 0);

    return minimum > 0 && total <= minimum;

  }).length;

  document.getElementById("totalParts").textContent = parts.length;

  document.getElementById("hyteraStock").textContent = totalHytera;

  document.getElementById("tciStock").textContent = totalTCI;

  document.getElementById("lowStock").textContent = lowStockItems;

}


/* =========================================
   DISPLAY INVENTORY TABLE
========================================= */

function renderSpareParts(parts) {

  const table = document.getElementById("sparePartsTable");

  table.innerHTML = "";

  if (!parts.length) {

    table.innerHTML =
      '<tr><td colspan="7" class="empty">No spare parts found.</td></tr>';

    return;

  }

  parts.forEach(part => {

    const row = document.createElement("tr");

    const total = Number(part.totalQuantity || 0);
    const minimum = Number(part.minimumStock || 0);

    const stockClass =
      minimum > 0 && total <= minimum
        ? "stock-low"
        : "stock-ok";

    row.innerHTML = `
      <td class="part-number"></td>
      <td class="part-description"></td>
      <td class="hytera-quantity"></td>
      <td class="tci-quantity"></td>
      <td class="${stockClass}">${total}</td>
      <td class="part-category"></td>
      <td>
        ${
          sparePartsAccess === "Allowed" || currentRole === "Administrator"
            ? '<button class="stock-action" type="button">Manage</button>'
            : '<span class="muted">View Only</span>'
        }
      </td>
    `;

    row.querySelector(".part-number").textContent =
      part.partNumber || "";

    row.querySelector(".part-description").textContent =
      part.description || "";

    row.querySelector(".hytera-quantity").textContent =
      Number(part.hyteraQuantity || 0);

    row.querySelector(".tci-quantity").textContent =
      Number(part.tciQuantity || 0);

    row.querySelector(".part-category").textContent =
      part.category || "Uncategorized";

    const manageButton = row.querySelector(".stock-action");

      if (manageButton) {
        manageButton.addEventListener("click", () => {
          openStockModal(part);
        });
      }

    table.appendChild(row);

  });

}


/* =========================================
   OPEN STOCK TRANSACTION
========================================= */

function openStockModal(part) {

  selectedStockPart = part;

  document.getElementById("stockForm").reset();

  document.getElementById("stockPartNumber").value =
    part.partNumber;

  document.getElementById("stockPartDisplay").value =
    part.partNumber + " - " + part.description;

  document.getElementById("stockMessage").textContent = "";

  document.getElementById("stockModal").classList.remove("hidden");

}


/* =========================================
   CLOSE STOCK MODAL
========================================= */

function closeStockModal() {

  document.getElementById("stockModal").classList.add("hidden");

  selectedStockPart = null;

}


/* =========================================
   SAVE STOCK TRANSACTION
========================================= */

async function saveStockMovement(e) {

  e.preventDefault();

  if (!selectedStockPart) {
    return;
  }

  const btn = document.getElementById("saveStockBtn");
  const message = document.getElementById("stockMessage");

  btn.disabled = true;
  message.textContent = "Saving stock transaction...";

  const movement = {

    partNumber: selectedStockPart.partNumber,

    location: document.getElementById("stockLocation").value,

    movementType: document.getElementById("stockMovementType").value,

    quantity: Number(document.getElementById("stockQuantity").value),

    reference: document.getElementById("stockReference").value.trim(),

    issuedTo: document.getElementById("stockPerson").value.trim(),

    performedBy: document.getElementById("username").value.trim(),

    remarks: document.getElementById("stockRemarks").value.trim()

  };

  try {

    const result = await callServer("recordStockMovement", {
      token: sessionToken,
      movement: movement
    });

    message.textContent =
      "Transaction saved successfully. Updated quantity: " +
      result.newQuantity;

    await loadSpareParts();

    setTimeout(() => {
      closeStockModal();
    }, 1000);

  } catch (error) {

    message.textContent = error.message;

  } finally {

    btn.disabled = false;

  }

}


/* =========================================
   INVENTORY SEARCH AND FILTER
========================================= */

function filterSpareParts() {

  const query = document.getElementById("partSearch")
    .value.trim().toLowerCase();

  const category = document.getElementById("categoryFilter").value;

  const filtered = sparePartsData.filter(part => {

    const matchesQuery =
      String(part.partNumber || "").toLowerCase().includes(query) ||
      String(part.description || "").toLowerCase().includes(query);

    const matchesCategory =
      !category || part.category === category;

    return matchesQuery && matchesCategory;

  });

  updateInventorySummary(filtered);
  renderSpareParts(filtered);

  document.getElementById("sparePartsStatus").textContent =
    filtered.length + " matching spare part record(s).";

}

/* =========================================
   CREATE USER ACCOUNT
========================================= */
async function changeAdminPassword(e) {
  e.preventDefault();

  const btn = document.getElementById("changePasswordBtn");
  const message = document.getElementById("changePasswordMessage");

  const currentPassword = document.getElementById("currentAdminPassword").value;
  const newPassword = document.getElementById("newAdminPassword").value;
  const confirmPassword = document.getElementById("confirmAdminPassword").value;

  if (newPassword !== confirmPassword) {
    message.textContent = "New passwords do not match.";
    return;
  }

  btn.disabled = true;
  message.textContent = "Changing password...";

  try {
    const result = await callServer("changePassword", {
      token: sessionToken,
      currentPassword: currentPassword,
      newPassword: newPassword
    });

    message.textContent = result.message;
    document.getElementById("changePasswordForm").reset();

  } catch (error) {
    message.textContent = error.message;

  } finally {
    btn.disabled = false;
  }
}
async function createNewUser(e) {

  e.preventDefault();

  const btn = document.getElementById("createUserBtn");
  const message = document.getElementById("createUserMessage");

  const userData = {
    username: document.getElementById("newUsername").value.trim(),
    password: document.getElementById("newPassword").value,
    role: document.getElementById("newUserRole").value,
    sparePartsAccess: document.getElementById("newUserAccess").value
  };

  btn.disabled = true;
  message.textContent = "Creating user account...";

  try {

    const result = await callServer("createUser", {
      token: sessionToken,
      userData: userData
    });

    message.textContent = result.message;

    document.getElementById("createUserForm").reset();

    await loadUsers();

  } catch (error) {

    message.textContent = error.message;

  } finally {

    btn.disabled = false;

  }

}
/* =========================================
   USER ACCESS MANAGEMENT
========================================= */

async function loadUsers() {

  const table = document.getElementById("usersTable");
  const status = document.getElementById("usersStatus");
  const btn = document.getElementById("refreshUsersBtn");

  status.textContent = "Loading registered users...";
  btn.disabled = true;

  try {

    const users = await callServer("getUsers", {
      token: sessionToken
    });

    table.innerHTML = "";

    if (!users.length) {

      table.innerHTML = `
        <tr>
          <td colspan="5" class="empty">No registered users found.</td>
        </tr>
      `;

      status.textContent = "No registered users found.";
      return;

    }

    users.forEach(user => {

      const row = document.createElement("tr");

      const usernameCell = document.createElement("td");
      const roleCell = document.createElement("td");
      const statusCell = document.createElement("td");
      const accessCell = document.createElement("td");
      const actionCell = document.createElement("td");

      usernameCell.textContent = user.username;
      roleCell.textContent = user.role;
      statusCell.textContent = user.accountStatus;

      const accessSelect = document.createElement("select");
      accessSelect.className = "field";

      ["Allowed", "Not Allowed"].forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        accessSelect.appendChild(option);
      });

      accessSelect.value = user.sparePartsAccess;

      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "btn";
      saveButton.textContent = "Save";

      saveButton.addEventListener("click", () => {
        updateUserAccess(user.username, accessSelect.value);
      });

      accessCell.appendChild(accessSelect);
      actionCell.appendChild(saveButton);

      row.append(
        usernameCell,
        roleCell,
        statusCell,
        accessCell,
        actionCell
      );

      table.appendChild(row);

    });

    status.textContent =
      users.length + " registered user(s) found.";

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
   UPDATE USER SPARE PARTS ACCESS
========================================= */

async function updateUserAccess(username, access) {

  if (!confirm(
    "Change Spare Parts Access for " + username +
    " to " + access + "?"
  )) {
    return;
  }

  const status = document.getElementById("usersStatus");

  status.textContent = "Updating user permission...";

  try {

    const result = await callServer("updateSparePartsAccess", {
      token: sessionToken,
      username: username,
      access: access
    });

    status.textContent = result.message;

    await loadUsers();

  } catch (error) {

    status.textContent = error.message;

    if (error.message.toLowerCase().includes("session")) {
      signOut();
    }

  }

}

/* =========================================
   INITIALIZE SPARE PARTS
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  document.getElementById("stockForm")
    .addEventListener("submit", saveStockMovement);
   
document.getElementById("createUserForm")
  .addEventListener("submit", createNewUser);

document.getElementById("changePasswordForm")
  .addEventListener("submit", changeAdminPassword);
   
  document.getElementById("partSearch")
    .addEventListener("input", filterSpareParts);

  document.getElementById("categoryFilter")
    .addEventListener("change", filterSpareParts);

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
      closeStockModal();
    }

  });

});
