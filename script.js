// State management
let students = [];
let editingId = null;

// DOM Elements
const form = document.getElementById('registrationForm');
const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const courseInput = document.getElementById('course');
const tableBody = document.getElementById('tableBody');
const studentCountBadge = document.getElementById('studentCount');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formTitle = document.getElementById('formTitle');
const studentIdInput = document.getElementById('studentId');

// Validation Regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{10}$/;

// Event Listeners
form.addEventListener('submit', handleFormSubmit);
cancelEditBtn.addEventListener('click', resetForm);

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    if (validateForm()) {
        const studentData = {
            id: editingId || Date.now().toString(),
            name: fullNameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            course: courseInput.value
        };

        if (editingId) {
            // Update existing student
            const index = students.findIndex(s => s.id === editingId);
            if (index !== -1) {
                students[index] = studentData;
            }
        } else {
            // Add new student
            students.push(studentData);
        }

        renderTable();
        resetForm();
    }
}

// Form validation
function validateForm() {
    let isValid = true;

    // Validate Name
    if (fullNameInput.value.trim().length < 3) {
        setInvalid(fullNameInput);
        isValid = false;
    } else {
        setValid(fullNameInput);
    }

    // Validate Email
    if (!emailRegex.test(emailInput.value.trim())) {
        setInvalid(emailInput);
        isValid = false;
    } else {
        setValid(emailInput);
    }

    // Validate Phone
    if (!phoneRegex.test(phoneInput.value.trim().replace(/\D/g, ''))) {
        setInvalid(phoneInput);
        isValid = false;
    } else {
        setValid(phoneInput);
    }

    // Validate Course
    if (!courseInput.value) {
        setInvalid(courseInput);
        isValid = false;
    } else {
        setValid(courseInput);
    }

    return isValid;
}

// UI Helpers for Validation
function setInvalid(element) {
    element.classList.add('is-invalid');
    element.classList.remove('is-valid');
}

function setValid(element) {
    element.classList.remove('is-invalid');
    element.classList.add('is-valid');
}

// Clear all validation classes
function clearValidation() {
    const elements = [fullNameInput, emailInput, phoneInput, courseInput];
    elements.forEach(el => {
        el.classList.remove('is-invalid', 'is-valid');
    });
}

// Reset form to initial state
function resetForm() {
    form.reset();
    clearValidation();
    editingId = null;
    studentIdInput.value = '';
    
    // UI resets
    formTitle.textContent = 'New Registration';
    submitBtn.innerHTML = '<i class="fa-solid fa-user-plus me-2"></i>Register Student';
    cancelEditBtn.classList.add('d-none');
}

// Edit student
window.editStudent = function(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    // Populate form
    editingId = student.id;
    studentIdInput.value = student.id;
    fullNameInput.value = student.name;
    emailInput.value = student.email;
    phoneInput.value = student.phone;
    courseInput.value = student.course;

    // Clear validation state since we're loading valid data
    clearValidation();

    // Update UI for editing mode
    formTitle.textContent = 'Edit Student';
    submitBtn.innerHTML = '<i class="fa-solid fa-user-pen me-2"></i>Update Student';
    cancelEditBtn.classList.remove('d-none');

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Delete student
window.deleteStudent = function(id) {
    if (confirm('Are you sure you want to remove this student record?')) {
        students = students.filter(s => s.id !== id);
        
        // If the user deletes the student they are currently editing, reset the form
        if (editingId === id) {
            resetForm();
        }
        
        renderTable();
    }
}

// Render the students table
function renderTable() {
    tableBody.innerHTML = '';
    
    // Update count badge
    studentCountBadge.textContent = `${students.length} Student${students.length !== 1 ? 's' : ''}`;

    if (students.length === 0) {
        tableBody.innerHTML = `
            <tr id="emptyStateRow">
                <td colspan="4" class="text-center py-5 text-muted">
                    <div class="empty-state">
                        <i class="fa-solid fa-users fa-3x mb-3 text-secondary opacity-50"></i>
                        <h5>No students registered yet</h5>
                        <p class="mb-0">Fill out the form to add a new student.</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    students.forEach((student, index) => {
        const tr = document.createElement('tr');
        // Add fade-in animation for new rows
        tr.className = 'fade-in';
        tr.style.animationDelay = `${index * 0.05}s`;
        
        tr.innerHTML = `
            <td>
                <div class="d-flex align-items-center">
                    <div class="rounded-circle bg-primary bg-opacity-25 text-primary d-flex justify-content-center align-items-center me-3" style="width: 40px; height: 40px; font-weight: bold;">
                        ${student.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div class="student-name">${escapeHTML(student.name)}</div>
                    </div>
                </div>
            </td>
            <td>
                <div class="d-flex flex-column">
                    <span><i class="fa-solid fa-envelope text-secondary me-2" style="font-size: 0.8rem;"></i>${escapeHTML(student.email)}</span>
                    <span class="text-muted mt-1" style="font-size: 0.85rem;"><i class="fa-solid fa-phone text-secondary me-2" style="font-size: 0.8rem;"></i>${escapeHTML(student.phone)}</span>
                </div>
            </td>
            <td>
                <span class="badge rounded-pill course-badge">${escapeHTML(student.course)}</span>
            </td>
            <td class="text-end">
                <button class="btn btn-action btn-edit" onclick="editStudent('${student.id}')" title="Edit Student">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn btn-action btn-delete" onclick="deleteStudent('${student.id}')" title="Delete Student">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        
        tableBody.appendChild(tr);
    });
}

// Utility to prevent XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Initial render
renderTable();
