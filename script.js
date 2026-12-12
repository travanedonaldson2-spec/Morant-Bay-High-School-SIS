
/* =========================================
   MORANT BAY HIGH SCHOOL SIS
   Complete JavaScript
   ========================================= */

const STORAGE = {
  users: "mbhsUsers",
  registrations: "mbhsRegistrations",
  recovery: "mbhsRecoveryRequests",
  current: "mbhsCurrentUser"
};

/* =========================================
   USER ROLES AND PAGE PERMISSIONS
   ========================================= */

const roles = {
  Student: [
    "Dashboard",
    "My Grades",
    "Attendance",
    "My Schedule",
    "Assignments",
    "Announcements",
    "My Profile"
  ],

  Teacher: [
    "Dashboard",
    "My Classes",
    "Class Rosters",
    "Gradebook",
    "Attendance",
    "Assignments",
    "Announcements"
  ],

  "Department Head": [
    "Dashboard",
    "Department Overview",
    "Department Staff",
    "Department Classes",
    "Department Reports",
    "Announcements"
  ],

  Guidance: [
    "Dashboard",
    "Assigned Students",
    "Appointments",
    "Guidance Reports",
    "Announcements",
    "My Profile"
  ],

  Registrar: [
    "Dashboard",
    "Enrollment",
    "Student Directory",
    "Student Records",
    "Transcripts",
    "Attendance Records"
  ],

  Administration: [
    "Dashboard",
    "Student Management",
    "Staff Management",
    "Departments",
    "Pending Registrations",
    "Account Recovery",
    "Reports",
    "Settings"
  ]
};

/* =========================================
   DEMONSTRATION ACCOUNTS
   ========================================= */

const demoUsers = [
  {
    username: "student01",
    password: "MBHSdemo1",
    name: "Demo Student",
    role: "Student",
    studentId: "MBHS1001",
    grade: "Grade 10"
  },
  {
    username: "teacher01",
    password: "MBHSdemo1",
    name: "Demo Teacher",
    role: "Teacher"
  },
  {
    username: "head01",
    password: "MBHSdemo1",
    name: "Demo Department Head",
    role: "Department Head"
  },
  {
    username: "guidance01",
    password: "MBHSdemo1",
    name: "Demo Guidance Officer",
    role: "Guidance"
  },
  {
    username: "registrar01",
    password: "MBHSdemo1",
    name: "Demo Registrar",
    role: "Registrar"
  },
  {
    username: "admin01",
    password: "MBHSdemo1",
    name: "Demo Administrator",
    role: "Administration"
  }
];

/* =========================================
   STORAGE FUNCTIONS
   ========================================= */

function getData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getUsers() {
  let users = getData(STORAGE.users);

  if (!users.length) {
    users = demoUsers.map(user => ({
      ...user,
      active: true,
      isDemo: true
    }));

    saveData(STORAGE.users, users);
  }

  return users;
}

/* =========================================
   GENERAL FUNCTIONS
   ========================================= */

function setMessage(id, message, isError = false) {
  const element = document.getElementById(id);

  if (!element) return;

  element.textContent = message;
  element.style.color = isError ? "#b42318" : "#176b45";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function showAuthPage(page) {
  document.getElementById("authScreen").classList.toggle(
    "hidden", page !== "login"
  );

  document.getElementById("registerScreen").classList.toggle(
    "hidden", page !== "register"
  );

  document.getElementById("recoveryScreen").classList.toggle(
    "hidden", page !== "recovery"
  );

  document.getElementById("appScreen").classList.add("hidden");
}

function assignRandomGrade() {
  const grades = [
    "Grade 10",
    "Grade 11",
    "Grade 12"
  ];

  return grades[Math.floor(Math.random() * grades.length)];
}

function createStudentId() {
  return "MBHS" + Math.floor(
    100000 + Math.random() * 900000
  );
}

/* =========================================
   PASSWORD FUNCTIONS
   Demonstration only - not production auth
   ========================================= */

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);

  const hash = await crypto.subtle.digest(
    "SHA-256",
    bytes
  );

  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function verifyPassword(user, password) {
  if (user.isDemo) {
    return user.password === password;
  }

  return user.passwordHash === await hashPassword(password);
}

/* =========================================
   LOGIN
   ========================================= */

document.getElementById("loginForm").addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    const username = document.getElementById(
      "loginUsername"
    ).value.trim().toLowerCase();

    const password = document.getElementById(
      "loginPassword"
    ).value;

    const user = getUsers().find(item =>
      item.username.toLowerCase() === username
    );

    if (
      !user ||
      !user.active ||
      !(await verifyPassword(user, password))
    ) {
      setMessage(
        "loginMessage",
        "Incorrect username or password, or account not approved.",
        true
      );

      return;
    }

    localStorage.setItem(
      STORAGE.current,
      JSON.stringify({ username: user.username })
    );

    openApplication(user);
  }
);

/* =========================================
   STUDENT REGISTRATION
   ========================================= */

document.getElementById("registerForm").addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    const firstName = document.getElementById(
      "regFirstName"
    ).value.trim();

    const lastName = document.getElementById(
      "regLastName"
    ).value.trim();

    const username = document.getElementById(
      "regUsername"
    ).value.trim().toLowerCase();

    const password = document.getElementById(
      "regPassword"
    ).value;

    if (password.length < 8) {
      setMessage(
        "registerMessage",
        "Password must contain at least 8 characters.",
        true
      );

      return;
    }

    const users = getUsers();
    const registrations = getData(STORAGE.registrations);

    const usernameExists =
      users.some(user =>
        user.username.toLowerCase() === username
      ) ||
      registrations.some(item =>
        item.username.toLowerCase() === username
      );

    if (usernameExists) {
      setMessage(
        "registerMessage",
        "That username is already being used.",
        true
      );

      return;
    }

    const registration = {
      id: crypto.randomUUID(),
      firstName,
      lastName,
      username,
      passwordHash: await hashPassword(password),
      studentId: createStudentId(),
      grade: assignRandomGrade(),
      status: "Pending Approval",
      submittedAt: new Date().toISOString()
    };

    registrations.push(registration);

    saveData(STORAGE.registrations, registrations);

    document.getElementById("registerForm").reset();

    setMessage(
      "registerMessage",
      "Registration submitted! Your Student ID is " +
      registration.studentId +
      ". Your account must be approved by an administrator."
    );
  }
);

/* =========================================
   ACCOUNT RECOVERY REQUEST
   ========================================= */

document.getElementById("recoveryForm").addEventListener(
  "submit",
  event => {
    event.preventDefault();

    const username = document.getElementById(
      "recoveryUsername"
    ).value.trim().toLowerCase();

    const studentId = document.getElementById(
      "recoveryStudentId"
    ).value.trim();

    const reason = document.getElementById(
      "recoveryReason"
    ).value;

    const users = getUsers();
    const registrations = getData(STORAGE.registrations);

    const user = users.find(item =>
      item.username.toLowerCase() === username &&
      item.studentId === studentId &&
      item.role === "Student"
    );

    const registration = registrations.find(item =>
      item.username.toLowerCase() === username &&
      item.studentId === studentId
    );

    if (!user && !registration) {
      setMessage(
        "recoveryMessage",
        "We could not match those details. Contact the school office.",
        true
      );

      return;
    }

    const requests = getData(STORAGE.recovery);

    const alreadyPending = requests.some(request =>
      request.username === username &&
      request.status === "Pending"
    );

    if (alreadyPending) {
      setMessage(
        "recoveryMessage",
        "A recovery request is already awaiting review."
      );

      return;
    }

    requests.push({
      id: crypto.randomUUID(),
      username,
      studentId,
      reason,
      status: "Pending",
      submittedAt: new Date().toISOString()
    });

    saveData(STORAGE.recovery, requests);

    document.getElementById("recoveryForm").reset();

    setMessage(
      "recoveryMessage",
      "Your request was submitted. Contact the school office to verify your identity."
    );
  }
);

/* =========================================
   ADMINISTRATOR RECOVERY APPROVAL
   ========================================= */

function createResetCode() {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  const random = new Uint8Array(10);

  crypto.getRandomValues(random);

  return Array.from(random, value =>
    characters[value % characters.length]
  ).join("");
}

function approveRecovery(requestId) {
  const requests = getData(STORAGE.recovery);
  const users = getUsers();

  const request = requests.find(
    item => item.id === requestId
  );

  if (!request || request.status !== "Pending") {
    return;
  }

  const user = users.find(item =>
    item.username.toLowerCase() === request.username.toLowerCase() &&
    item.studentId === request.studentId &&
    item.role === "Student"
  );

  if (!user || !user.active) {
    alert("Student account could not be found or is inactive.");
    return;
  }

  const code = createResetCode();

  request.status = "Approved";
  request.approvedAt = new Date().toISOString();
  request.resetCode = code;
  request.resetCodeUsed = false;

  saveData(STORAGE.recovery, requests);

  alert(
    "Recovery approved.\n\n" +
    "One-time reset code:\n" +
    code +
    "\n\nAfter verifying the student's identity, provide this code directly to the student."
  );

  renderPage("Account Recovery");
}

function rejectRecovery(requestId) {
  const requests = getData(STORAGE.recovery);

  const request = requests.find(
    item => item.id === requestId
  );

  if (!request) return;

  request.status = "Rejected";
  request.reviewedAt = new Date().toISOString();
  request.resetCode = null;

  saveData(STORAGE.recovery, requests);

  renderPage("Account Recovery");
}

/* =========================================
   RESET PASSWORD
   ========================================= */

document.getElementById("resetForm").addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    const username = document.getElementById(
      "resetUsername"
    ).value.trim().toLowerCase();

    const code = document.getElementById(
      "resetCode"
    ).value.trim().toUpperCase();

    const newPassword = document.getElementById(
      "newPassword"
    ).value;

    if (newPassword.length < 8) {
      setMessage(
        "resetMessage",
        "Your new password must contain at least 8 characters.",
        true
      );

      return;
    }

    const requests = getData(STORAGE.recovery);
    const users = getUsers();

    const request = requests.find(item =>
      item.username.toLowerCase() === username &&
      item.status === "Approved" &&
      item.resetCode === code &&
      item.resetCodeUsed === false
    );

    if (!request) {
      setMessage(
        "resetMessage",
        "Invalid or already-used reset code.",
        true
      );

      return;
    }

    const user = users.find(item =>
      item.username.toLowerCase() === username &&
      item.studentId === request.studentId &&
      item.role === "Student"
    );

    if (!user) {
      setMessage(
        "resetMessage",
        "Student account could not be found.",
        true
      );

      return;
    }

    user.passwordHash = await hashPassword(newPassword);

    user.isDemo = false;

    delete user.password;

    request.resetCodeUsed = true;
    request.status = "Completed";
    request.completedAt = new Date().toISOString();

    saveData(STORAGE.users, users);
    saveData(STORAGE.recovery, requests);

    document.getElementById("resetForm").reset();

    setMessage(
      "resetMessage",
      "Password successfully changed. You can now sign in."
    );
  }
);

/* =========================================
   OPEN APPLICATION
   ========================================= */

function openApplication(user) {
  document.getElementById("authScreen").classList.add("hidden");
  document.getElementById("registerScreen").classList.add("hidden");
  document.getElementById("recoveryScreen").classList.add("hidden");
  document.getElementById("appScreen").classList.remove("hidden");

  const initials = user.name
    .split(" ")
    .map(part => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  document.getElementById("sidebarName").textContent = user.name;
  document.getElementById("sidebarRole").textContent = user.role;
  document.getElementById("userInitials").textContent = initials;
  document.getElementById("topRole").textContent = user.role;

  const nav = document.getElementById("sideNav");

  nav.innerHTML = "";

  roles[user.role].forEach(page => {
    const button = document.createElement("button");

    button.className = "nav-btn";
    button.textContent = page;

    button.addEventListener("click", () => {
      renderPage(page);
    });

    nav.appendChild(button);
  });

  renderPage("Dashboard");
}

/* =========================================
   LOGOUT
   ========================================= */

function logout() {
  localStorage.removeItem(STORAGE.current);

  showAuthPage("login");
}

/* =========================================
   PAGE NAVIGATION
   ========================================= */

function renderPage(page) {
  const current = JSON.parse(
    localStorage.getItem(STORAGE.current) || "null"
  );

  if (!current) {
    logout();
    return;
  }

  const user = getUsers().find(
    item => item.username === current.username
  );

  if (!user || !roles[user.role]) {
    logout();
    return;
  }

  if (!roles[user.role].includes(page)) {
    page = "Dashboard";
  }

  document.getElementById("pageTitle").textContent = page;

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.textContent === page
    );
  });

  const content = document.getElementById("pageContent");

  /* Dashboard */

  if (page === "Dashboard") {
    content.innerHTML = dashboardHTML(user);
    return;
  }

  /* Administrator: Student Management */

  if (
    page === "Student Management" &&
    user.role === "Administration"
  ) {
    content.innerHTML = studentManagementHTML();
    return;
  }

  /* Administrator: Pending Registrations */

  if (
    page === "Pending Registrations" &&
    user.role === "Administration"
  ) {
    content.innerHTML = registrationHTML();
    return;
  }

  /* Administrator: Account Recovery */

  if (
    page === "Account Recovery" &&
    user.role === "Administration"
  ) {
    content.innerHTML = recoveryHTML();
    return;
  }

  /* Other pages */

  content.innerHTML = `
    <div class="content-card">
      <h2>${escapeHTML(page)}</h2>
      <p class="muted">
        This section is ready for the ${escapeHTML(user.role)}
        portal. Its features can be connected to Firebase next.
      </p>
    </div>
  `;
}

/* =========================================
   DASHBOARD
   ========================================= */

function dashboardHTML(user) {
  let details = "";

  if (user.role === "Student") {
    details = `
      <div class="stat-card">
        <small>Student ID</small>
        <h2>${escapeHTML(user.studentId || "Not assigned")}</h2>
      </div>

      <div class="stat-card">
        <small>Grade Level</small>
        <h2>${escapeHTML(user.grade || "Pending")}</h2>
      </div>

      <div class="stat-card">
        <small>Account</small>
        <h2>Active</h2>
      </div>
    `;
  } else {
    details = `
      <div class="stat-card">
        <small>Portal</small>
        <h2>${escapeHTML(user.role)}</h2>
      </div>

      <div class="stat-card">
        <small>Account</small>
        <h2>Active</h2>
      </div>

      <div class="stat-card">
        <small>School</small>
        <h2>MBHS</h2>
      </div>
    `;
  }

  return `
    <div class="welcome-card">
      <h2>Welcome, ${escapeHTML(user.name)}.</h2>
      <p>
        Welcome to the Morant Bay High School Information System.
      </p>
    </div>

    <div class="card-grid">
      ${details}
    </div>

    <div class="content-card">
      <h2>Your Portal</h2>
      <p class="muted">
        Use the navigation menu to access the sections
        available to your account.
      </p>
    </div>
  `;
}

/* =========================================
   ADMINISTRATOR: STUDENT MANAGEMENT
   ========================================= */

function studentManagementHTML() {
  const students = getUsers().filter(
    user => user.role === "Student"
  );

  if (!students.length) {
    return `
      <div class="empty-state">
        No student records found.
      </div>
    `;
  }

  return `
    <div class="content-card">
      <h2>Student Management</h2>

      <p class="muted">
        View student records, identification numbers,
        usernames, grades, and account status.
      </p>

      <table class="data-table">
        <thead>
          <tr>
            <th>Student Name</th>
            <th>Student ID</th>
            <th>Username</th>
            <th>Grade</th>
            <th>Account Status</th>
          </tr>
        </thead>

        <tbody>
          ${students.map(student => `
            <tr>
              <td>${escapeHTML(student.name)}</td>

              <td>
                <strong>
                  ${escapeHTML(student.studentId || "Not assigned")}
                </strong>
              </td>

              <td>${escapeHTML(student.username)}</td>

              <td>${escapeHTML(student.grade || "Not assigned")}</td>

              <td>
                ${student.active ? "Active" : "Inactive"}
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* =========================================
   ADMINISTRATOR: REGISTRATION LIST
   ========================================= */

function registrationHTML() {
  const registrations = getData(STORAGE.registrations);

  if (!registrations.length) {
    return `
      <div class="empty-state">
        There are no registration requests yet.
      </div>
    `;
  }

  return `
    <div class="content-card">
      <h2>Pending Student Registrations</h2>

      <table class="data-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Student ID</th>
            <th>Username</th>
            <th>Assigned Grade</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          ${registrations.map(item => `
            <tr>
              <td>
                ${escapeHTML(item.firstName)}
                ${escapeHTML(item.lastName)}
              </td>

              <td>
                <strong>${escapeHTML(item.studentId)}</strong>
              </td>

              <td>${escapeHTML(item.username)}</td>

              <td>${escapeHTML(item.grade)}</td>

              <td>${escapeHTML(item.status)}</td>

              <td>
                ${item.status === "Pending Approval"
                  ? `
                    <button class="action-btn"
                      onclick="approveRegistration('${item.id}')">
                      Approve
                    </button>

                    <button class="action-btn danger-btn"
                      onclick="rejectRegistration('${item.id}')">
                      Reject
                    </button>
                  `
                  : "Reviewed"
                }
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* =========================================
   ADMINISTRATOR: ACCOUNT RECOVERY LIST
   ========================================= */

function recoveryHTML() {
  const requests = getData(STORAGE.recovery);

  if (!requests.length) {
    return `
      <div class="empty-state">
        There are no account recovery requests.
      </div>
    `;
  }

  return `
    <div class="content-card">
      <h2>Account Recovery Requests</h2>

      <p class="muted">
        Verify each student's identity using school records
        before approving a request.
      </p>

      <table class="data-table">
        <thead>
          <tr>
            <th>Username</th>
            <th>Student ID</th>
            <th>Reason</th>
            <th>Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          ${requests.map(request => `
            <tr>
              <td>${escapeHTML(request.username)}</td>

              <td>${escapeHTML(request.studentId)}</td>

              <td>${escapeHTML(request.reason)}</td>

              <td>
                ${new Date(request.submittedAt).toLocaleDateString()}
              </td>

              <td>${escapeHTML(request.status)}</td>

              <td>
                ${request.status === "Pending"
                  ? `
                    <button class="action-btn"
                      onclick="approveRecovery('${request.id}')">
                      Approve
                    </button>

                    <button class="action-btn danger-btn"
                      onclick="rejectRecovery('${request.id}')">
                      Reject
                    </button>
                  `
                  : request.status === "Approved"
                    ? "Reset code issued"
                    : request.status === "Completed"
                      ? "Reset completed"
                      : "No action"
                }
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* =========================================
   APPROVE STUDENT REGISTRATION
   ========================================= */

function approveRegistration(id) {
  const registrations = getData(STORAGE.registrations);

  const registration = registrations.find(
    item => item.id === id
  );

  if (
    !registration ||
    registration.status !== "Pending Approval"
  ) {
    return;
  }

  const users = getUsers();

  if (users.some(user =>
    user.username === registration.username
  )) {
    alert("That username already exists.");
    return;
  }

  users.push({
    username: registration.username,
    name: registration.firstName + " " + registration.lastName,
    role: "Student",
    studentId: registration.studentId,
    grade: registration.grade,
    passwordHash: registration.passwordHash,
    active: true,
    isDemo: false
  });

  registration.status = "Approved";
  registration.approvedAt = new Date().toISOString();

  saveData(STORAGE.users, users);
  saveData(STORAGE.registrations, registrations);

  renderPage("Pending Registrations");
}

/* =========================================
   REJECT STUDENT REGISTRATION
   ========================================= */

function rejectRegistration(id) {
  const registrations = getData(STORAGE.registrations);

  const registration = registrations.find(
    item => item.id === id
  );

  if (!registration) return;

  registration.status = "Rejected";

  saveData(STORAGE.registrations, registrations);

  renderPage("Pending Registrations");
}

/* =========================================
   STARTUP
   ========================================= */

getUsers();

const savedSession = JSON.parse(
  localStorage.getItem(STORAGE.current) || "null"
);

if (savedSession) {
  const savedUser = getUsers().find(user =>
    user.username === savedSession.username &&
    user.active
  );

  if (savedUser) {
    openApplication(savedUser);
  } else {
    logout();
  }
} else {
  showAuthPage("login");
}
