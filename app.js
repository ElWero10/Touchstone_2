// Roles for volunteer interest tracker

const VOLUNTEER_ROLES = [
    {
        id: "ambassador",
        title: "Events & Adoption Ambassadors",
        category: "events",
        commitment: "Weekends (3-4 hrs)",
        summary: "Greet guests, share information about animals, and help with adoption process."
    },
    {
        id: "driver",
        title: "Transport and Supply Drivers",
        category: "logistics",
        commitment: "Flexible / As needed",
        summary: "Help move animals to vet appointments and deliver donated food."
    },
    {
        id: "outreach",
        title: "Administrative & Outreach Helpers",
        category: "admin",
        commitment: "Weekdays or remote",
        summary: "Assist with inquiries, general planning, and community events."
    },
    {
        id: "foster-support",
        title: "Foster Home Check In Helpers",
        category: "foster",
        commitment: "1-2x per month",
        summary: "Check in on new foster homes and offer support"
    }
];

const STORAGE_KEYS = {
    savedRoles: "tcar_saved_roles",
    roleFilter: "tcar_role_filter",
    formDraft: "tcar_inquiry_draft"
};

const appState = {
    savedRoleIds: [],
    activeCategory: "all"
}

//Storage functions

function loadJSON(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Volunteer Interest Tracker 

function initTracker() {
    const section = document.getElementById("volunteer-tracker");
    if(!section) return;

    appState.savedRoleIds = loadJSON(STORAGE_KEYS.savedRoles, []);
    appState.activeCategory = localStorage.getItem(STORAGE_KEYS.roleFilter) || "all";

    section.querySelectorAll("[data-role-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
            appState.activeCategory = btn.dataset.roleFilter;
            localStorage.setItem(STORAGE_KEYS.roleFilter, appState.activeCategory);
            renderTracker()
        });
    });
    renderTracker();
}

// Add or remove roles

function toggleRole(id) {
    appState.savedRoleIds = appState.savedRoleIds.includes(id)
        ? appState.savedRoleIds.filter((item) => item !== id)
        : [...appState.savedRoleIds, id];
        saveJSON(STORAGE_KEYS.savedRoles, appState.savedRoleIds);
        renderTracker();
}

function renderTracker() {
    const list = document.getElementById("role-tracker-list");
    const summary = document.getElementById("saved-roles-summary");
    if (!list || !summary) return;

    document.querySelectorAll("[data-role-filter]").forEach((btn) => {
        const active = btn.dataset.roleFilter === appState.activeCategory;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
    });

    const roles = appState.activeCategory === "all"
        ? VOLUNTEER_ROLES
        : VOLUNTEER_ROLES.filter((r) => r.category === appState.activeCategory);

    list.innerHTML = roles.map((role) => {
        const saved = appState.savedRoleIds.includes(role.id);
        return `
        <article class="role-card">
            <h3>${role.title}</h3>
            <p class="role-meta">Commitment: ${role.commitment}</p>
            <p>${role.summary}</p>
            <button type="button" class="role-btn ${saved ? "is-saved" : ""}" data-role-id="${role.id}" aria-pressed="${saved}">
                ${saved ? "Saved Interest" : "Save Interest"}
            </button>
        </article>
        `;
    }).join("");

    list.querySelectorAll("[data-role-id]").forEach((btn) => {
        btn.addEventListener("click", () => toggleRole(btn.dataset.roleId));
    });

    const savedTitles = VOLUNTEER_ROLES
        .filter((r) => appState.savedRoleIds.includes(r.id))
        .map((r) => r.title);

    summary.innerHTML = savedTitles.length
        ? `<strong>Saved Interests (${savedTitles.length}):</strong> ${savedTitles.join(", ")} <a href="contact.html" class="inline-action-link">Pre-fill Inquiry Form</a>`
        : 'No roles saved yet. Select roles below or <a href="contact.html">go to the inquiry form</a>.';
}

// Form validation helpers (contact.html)

function showError(input, message) {
    const errorEl = document.getElementById(`${input.id}-error`);
    input.setAttribute("aria-invalid", String(Boolean(message)));
    input.classList.toggle("input-error", Boolean(message));
    if (errorEl) errorEl.textContent = message;
}

function validateForm(nameInput, emailInput, interestSelect) {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const nameOk = name.length >= 2;
    const interestOk = Boolean(interestSelect.value);

    showError(nameInput, name ? (nameOk ? "" : "Full name must be at least 2 characters.") : "Please enter your full name.");
    showError(emailInput, email ? (emailOk ? "" : "Please enter a valid email address.") : "Please enter an email address.");
    showError(interestSelect, interestOk ? "" : "Please select an interest type.");

    return nameOk && emailOk && interestOk;
}

// Inquiry form draft + saved volunteer role handoff

function initForm() {
    const form = document.getElementById("inquiry-form");
    if (!form) return;

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const interestSelect = document.getElementById("interest");
    const statusEl = document.getElementById("form-status");
    const bannerEl = document.getElementById("saved-interests-banner");

    const savedIds = loadJSON(STORAGE_KEYS.savedRoles, []);
    const draft = loadJSON(STORAGE_KEYS.formDraft, {});

    if (draft.name) nameInput.value = draft.name;
    if (draft.email) emailInput.value = draft.email;
    if (draft.interest) interestSelect.value = draft.interest;
    if (!interestSelect.value && savedIds.length > 0) interestSelect.value = "Volunteer";

    const savedTitles = VOLUNTEER_ROLES
        .filter((r) => savedIds.includes(r.id))
        .map((r) => r.title);

    if (bannerEl && savedTitles.length > 0) {
        bannerEl.hidden = false;
        bannerEl.textContent = `Restored saved volunteer interests from Services: ${savedTitles.join(", ")}.`;
    }

    form.addEventListener("input", () => {
        saveJSON(STORAGE_KEYS.formDraft, {
            name: nameInput.value,
            email: emailInput.value,
            interest: interestSelect.value
        });
        validateForm(nameInput, emailInput, interestSelect);
    });

    form.addEventListener("reset", () => {
        localStorage.removeItem(STORAGE_KEYS.formDraft);
        [nameInput, emailInput, interestSelect].forEach((el) => showError(el, ""));
        if (statusEl) {
            statusEl.textContent = "";
            statusEl.className = "form-status";
        }
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const valid = validateForm(nameInput, emailInput, interestSelect);

        if (!valid) {
            if (statusEl) {
                statusEl.textContent = "Please fix the highlighted fields above before submitting.";
                statusEl.className = "form-status is-error";
            }
            form.querySelector('[aria-invalid="true"]')?.focus();
            return;
        }

        const currentSavedIds = loadJSON(STORAGE_KEYS.savedRoles, []);
        const currentSavedTitles = VOLUNTEER_ROLES
            .filter((r) => currentSavedIds.includes(r.id))
            .map((r) => r.title);

        if (statusEl) {
            const note = currentSavedTitles.length ? ` Saved roles noted: ${currentSavedTitles.join(", ")}.` : "";
            statusEl.textContent = `Thank you, ${nameInput.value.trim()}! Your ${interestSelect.value} inquiry is ready.${note}`;
            statusEl.className = "form-status is-success";
        }
        localStorage.removeItem(STORAGE_KEYS.formDraft);
    });
}

// Start features once HTML is parsed

document.addEventListener("DOMContentLoaded", () => {
    initTracker();
    initForm();
});