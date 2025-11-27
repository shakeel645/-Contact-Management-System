let contacts = [];
let editingIndex = null;

const contactForm = document.getElementById("contactForm");
const saveBtn = document.getElementById("saveBtn");
const resetBtn = document.getElementById("resetBtn");
const contactTableBody = document.getElementById("contactTableBody");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");

// Form fields
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const addressInput = document.getElementById("address");
const notesInput = document.getElementById("notes");

// Load contacts from localStorage on page load
document.addEventListener("DOMContentLoaded", () => {
    const stored = localStorage.getItem("contacts");
    if (stored) {
        contacts = JSON.parse(stored);
    }
    renderContacts();
});

// Save contacts to localStorage
function saveToLocalStorage() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
}

// Render contacts in the table
function renderContacts(filterText = "") {
    contactTableBody.innerHTML = "";

    let filtered = contacts;

    if (filterText.trim() !== "") {
        const lower = filterText.toLowerCase();
        filtered = contacts.filter(c =>
            c.name.toLowerCase().includes(lower) ||
            c.phone.toLowerCase().includes(lower)
        );
    }

    // Sort: favorites first, then by name
    filtered.sort((a, b) => {
        if (a.isFavorite === b.isFavorite) {
            return a.name.localeCompare(b.name);
        }
        return b.isFavorite - a.isFavorite; // true first
    });

    if (filtered.length === 0) {
        emptyState.style.display = "block";
        return;
    } else {
        emptyState.style.display = "none";
    }

    filtered.forEach((contact, index) => {
        const row = document.createElement("tr");

        // For mobile responsive view, we set data-label dynamically (only used in CSS)
        row.innerHTML = `
            <td data-label="Fav">
                <button class="star-btn" data-idx="${contact.originalIndex}">
                    <span class="star ${contact.isFavorite ? "favorite" : ""}">&#9733;</span>
                </button>
            </td>
            <td data-label="Name">${contact.name}</td>
            <td data-label="Phone">${contact.phone}</td>
            <td data-label="Email">${contact.email || "-"}</td>
            <td data-label="Address">${contact.address || "-"}</td>
            <td data-label="Notes">${contact.notes || "-"}</td>
            <td data-label="Actions">
                <button class="action-btn edit-btn" data-idx="${contact.originalIndex}">Edit</button>
                <button class="action-btn delete-btn" data-idx="${contact.originalIndex}">Delete</button>
            </td>
        `;

        contactTableBody.appendChild(row);
    });
}

// Prepare contact objects with original indices for stable editing
function getContactsWithIndex() {
    return contacts.map((c, i) => ({ ...c, originalIndex: i }));
}

// Handle form submit (add or update)
contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();
    const address = addressInput.value.trim();
    const notes = notesInput.value.trim();

    if (!name || !phone) {
        alert("Name and Phone are required.");
        return;
    }

    const contactData = {
        name,
        phone,
        email,
        address,
        notes,
        isFavorite: editingIndex !== null ? contacts[editingIndex].isFavorite : false
    };

    if (editingIndex === null) {
        // Add new contact
        contacts.push(contactData);
    } else {
        // Update existing contact
        contacts[editingIndex] = contactData;
        editingIndex = null;
        saveBtn.textContent = "Save Contact";
    }

    saveToLocalStorage();
    resetForm();
    renderContacts(searchInput.value);
});

// Reset form
function resetForm() {
    contactForm.reset();
    editingIndex = null;
    saveBtn.textContent = "Save Contact";
}

resetBtn.addEventListener("click", () => {
    resetForm();
});

// Delegate click events for Edit, Delete, Favorite using event bubbling
contactTableBody.addEventListener("click", (e) => {
    const target = e.target;

    // Favorite star
    if (target.closest(".star-btn")) {
        const idx = target.closest(".star-btn").getAttribute("data-idx");
        toggleFavorite(Number(idx));
        return;
    }

    // Edit button
    if (target.classList.contains("edit-btn")) {
        const idx = target.getAttribute("data-idx");
        startEdit(Number(idx));
        return;
    }

    // Delete button
    if (target.classList.contains("delete-btn")) {
        const idx = target.getAttribute("data-idx");
        deleteContact(Number(idx));
        return;
    }
});

// Start editing a contact
function startEdit(index) {
    const c = contacts[index];
    nameInput.value = c.name;
    phoneInput.value = c.phone;
    emailInput.value = c.email;
    addressInput.value = c.address;
    notesInput.value = c.notes;
    editingIndex = index;
    saveBtn.textContent = "Update Contact";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Delete a contact
function deleteContact(index) {
    const c = contacts[index];
    const ok = confirm(`Delete contact "${c.name}"?`);
    if (!ok) return;

    contacts.splice(index, 1);
    saveToLocalStorage();
    renderContacts(searchInput.value);
}

// Toggle favorite
function toggleFavorite(index) {
    contacts[index].isFavorite = !contacts[index].isFavorite;
    saveToLocalStorage();
    renderContacts(searchInput.value);
}

// Search
searchInput.addEventListener("input", (e) => {
    const allWithIndex = getContactsWithIndex();
    // We temporarily replace contacts with indexed data for rendering
    const originalContacts = contacts;
    contacts = allWithIndex;
    renderContacts(e.target.value);
    contacts = originalContacts;
});

// Initial render with index mapping
function renderContacts(filterText = "") {
    contactTableBody.innerHTML = "";

    const allWithIndex = getContactsWithIndex();

    let filtered = allWithIndex;

    if (filterText.trim() !== "") {
        const lower = filterText.toLowerCase();
        filtered = allWithIndex.filter(c =>
            c.name.toLowerCase().includes(lower) ||
            c.phone.toLowerCase().includes(lower)
        );
    }

    filtered.sort((a, b) => {
        if (a.isFavorite === b.isFavorite) {
            return a.name.localeCompare(b.name);
        }
        return b.isFavorite - a.isFavorite;
    });

    if (filtered.length === 0) {
        emptyState.style.display = "block";
        return;
    } else {
        emptyState.style.display = "none";
    }

    filtered.forEach(contact => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td data-label="Fav">
                <button class="star-btn" data-idx="${contact.originalIndex}">
                    <span class="star ${contact.isFavorite ? "favorite" : ""}">&#9733;</span>
                </button>
            </td>
            <td data-label="Name">${contact.name}</td>
            <td data-label="Phone">${contact.phone}</td>
            <td data-label="Email">${contact.email || "-"}</td>
            <td data-label="Address">${contact.address || "-"}</td>
            <td data-label="Notes">${contact.notes || "-"}</td>
            <td data-label="Actions">
                <button class="action-btn edit-btn" data-idx="${contact.originalIndex}">Edit</button>
                <button class="action-btn delete-btn" data-idx="${contact.originalIndex}">Delete</button>
            </td>
        `;
        contactTableBody.appendChild(row);
    });
}
