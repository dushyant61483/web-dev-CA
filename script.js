const STORAGE_KEY = "job-application-tracker";
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const nextStatuses = {
    Applied: ["Interview", "Rejected"],
    Interview: ["Offer", "Rejected"],
    Offer: [],
    Rejected: []
};

const statusLabels = {
    Interview: "Move to Interview",
    Offer: "Mark as Offer",
    Rejected: "Mark as Rejected"
};

const companyDomains = new Map([
    ["microsoft", "microsoft.com"],
    ["google", "google.com"],
    ["amazon", "amazon.com"],
    ["apple", "apple.com"],
    ["infosys", "infosys.com"],
    ["tcs", "tcs.com"],
    ["wipro", "wipro.com"],
    ["accenture", "accenture.com"],
    ["flipkart", "flipkart.com"],
    ["swiggy", "swiggy.com"]
]);

const openAddButton = document.querySelector("#open-add-dialog");
const addDialog = document.querySelector("#add-dialog");
const cancelAddButton = document.querySelector("#cancel-add");
const form = document.querySelector("#application-form");
const companyInput = document.querySelector("#company-name");
const roleInput = document.querySelector("#job-role");
const dateInput = document.querySelector("#applied-date");
const formError = document.querySelector("#form-error");

const searchInput = document.querySelector("#company-search");
const statusFilter = document.querySelector("#status-filter");
const archiveFilter = document.querySelector("#show-archived");
const feedback = document.querySelector("#tracker-feedback");
const emptyState = document.querySelector("#empty-state");
const applicationList = document.querySelector("#application-list");
const template = document.querySelector("#application-template");

let applications = loadApplications();

function loadApplications() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");

        if (!Array.isArray(saved)) {
            throw new Error("Expected an array of applications");
        }

        return saved;
    } catch {
        feedback.textContent = "Saved applications could not be loaded.";
        return [];
    }
}

function saveApplications(updatedApplications, message) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedApplications));
    } catch {
        message.textContent = "Could not save changes in this browser.";
        return false;
    }

    applications = updatedApplications;
    return true;
}

function normalize(text) {
    return text.trim().replace(/\s+/g, " ").toLowerCase();
}

function localDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function applicationAge(appliedDate) {
    const today = Date.parse(localDateString());
    const applied = Date.parse(appliedDate);
    const days = (today - applied) / MILLISECONDS_PER_DAY;

    if (days === 0) return "Applied today";
    if (days === 1) return "Applied 1 day ago";

    return `Applied ${days} days ago`;
}

function showCompanyMark(row, company) {
    const initials = row.querySelector(".company-initials");
    const logo = row.querySelector(".company-logo");

    initials.textContent = company
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0])
        .join("")
        .toUpperCase();

    const domain = companyDomains.get(normalize(company));

    if (!domain) return;

    logo.addEventListener("load", () => {
        initials.hidden = true;
        logo.hidden = false;
    }, { once: true });

    logo.addEventListener("error", () => {
        logo.hidden = true;
        initials.hidden = false;
    }, { once: true });

    logo.src = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

function focusApplication(id) {
    const row = Array.from(applicationList.children).find(
        applicationRow => applicationRow.dataset.id === id
    );

    if (row) {
        row.focus();
    } else {
        statusFilter.focus();
    }
}

function updateStatus(application, status) {
    if (application.archived || !nextStatuses[application.status].includes(status)) {
        return;
    }

    const updated = applications.map(item =>
        item.id === application.id ? { ...item, status } : item
    );

    if (!saveApplications(updated, feedback)) return;

    feedback.textContent = `${application.company} application moved to ${status}.`;
    renderApplications();
    focusApplication(application.id);
}

function archiveApplication(application) {
    const updated = applications.map(item =>
        item.id === application.id ? { ...item, archived: true } : item
    );

    if (!saveApplications(updated, feedback)) return;

    feedback.textContent = `${application.company} application archived.`;
    renderApplications();
    archiveFilter.focus();
}

function createApplicationRow(application) {
    const row = template.content.firstElementChild.cloneNode(true);
    row.dataset.id = application.id;
    row.tabIndex = -1;

    row.querySelector(".company-name").textContent = application.company;
    row.querySelector(".job-role").textContent = application.role;
    row.querySelector(".application-age").textContent =
        applicationAge(application.appliedDate);

    const status = row.querySelector(".application-status");
    status.textContent = application.status;
    status.dataset.status = application.status;

    showCompanyMark(row, application.company);

    const actions = row.querySelector(".application-actions");
    const archiveButton = row.querySelector(".archive-button");

    if (application.archived) {
        actions.hidden = true;
        return row;
    }

    archiveButton.addEventListener("click", () => archiveApplication(application));

    for (const nextStatus of nextStatuses[application.status]) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = statusLabels[nextStatus];
        button.addEventListener("click", () => updateStatus(application, nextStatus));
        actions.insertBefore(button, archiveButton);
    }

    return row;
}

function renderApplications() {
    const search = normalize(searchInput.value);
    const status = statusFilter.value;
    const showArchived = archiveFilter.checked;

    const visibleApplications = applications.filter(application =>
        Boolean(application.archived) === showArchived &&
        normalize(application.company).includes(search) &&
        (status === "all" || application.status === status)
    );

    applicationList.replaceChildren(
        ...visibleApplications.map(createApplicationRow)
    );

    emptyState.hidden = visibleApplications.length > 0;

    if (search || status !== "all") {
        emptyState.textContent = "No matches. Try changing your search or status filter.";
    } else if (showArchived) {
        emptyState.textContent = "No archived applications.";
    } else {
        emptyState.textContent =
            "No active applications. Select “Add application” to get started.";
    }
}

function showDuplicate(application) {
    formError.textContent =
        `You already added ${application.role} at ${application.company}. `;

    const openExistingButton = document.createElement("button");
    openExistingButton.type = "button";
    openExistingButton.textContent = "View existing application";

    openExistingButton.addEventListener("click", () => {
        addDialog.close();
        searchInput.value = "";
        statusFilter.value = "all";
        archiveFilter.checked = Boolean(application.archived);

        renderApplications();
        focusApplication(application.id);
    });

    formError.append(openExistingButton);
}

openAddButton.addEventListener("click", () => {
    form.reset();
    formError.textContent = "";
    dateInput.max = localDateString();
    dateInput.value = dateInput.max;
    addDialog.showModal();
});

cancelAddButton.addEventListener("click", () => addDialog.close());

form.addEventListener("input", () => {
    formError.textContent = "";
});

form.addEventListener("submit", event => {
    event.preventDefault();

    const company = companyInput.value.trim();
    const role = roleInput.value.trim();
    const appliedDate = dateInput.value;

    if (!company || !role) {
        formError.textContent = "Enter both the company and the role.";
        return;
    }

    const duplicate = applications.find(application =>
        normalize(application.company) === normalize(company) &&
        normalize(application.role) === normalize(role)
    );

    if (duplicate) {
        showDuplicate(duplicate);
        return;
    }

    const application = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        company,
        role,
        status: "Applied",
        appliedDate,
        archived: false
    };

    if (!saveApplications([application, ...applications], formError)) return;

    searchInput.value = "";
    statusFilter.value = "all";
    archiveFilter.checked = false;
    addDialog.close();

    feedback.textContent = `${company} application added.`;
    renderApplications();
    focusApplication(application.id);
});

searchInput.addEventListener("input", renderApplications);
statusFilter.addEventListener("change", renderApplications);
archiveFilter.addEventListener("change", renderApplications);

renderApplications();