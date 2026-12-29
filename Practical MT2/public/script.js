const API = window.location.port === '5000' ? '/students' : 'http://localhost:5000/students';
const STORAGE_KEY = 'studentDB_students';

const form = document.getElementById('student-form');
const formTitle = document.getElementById('form-title');
const studentIdInput = document.getElementById('student-id');
const nameInput = document.getElementById('name-input');
const ageInput = document.getElementById('age-input');
const courseInput = document.getElementById('course-input');

const nameError = document.getElementById('name-error');
const ageError = document.getElementById('age-error');
const courseError = document.getElementById('course-error');

const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const insertFiveBtn = document.getElementById('insert-five-btn');
const filterBtn = document.getElementById('filter-btn');

const studentList = document.getElementById('student-list');
const noStudentsMsg = document.getElementById('no-students-msg');
const totalStudents = document.getElementById('total-students');

let useApi = false;
let filterOlderThan20 = false;
let students = [];

const SAMPLE_FIVE = [
    { name: 'Suryansh', age: 21, course: 'BTech CSE DS' },
    { name: 'Shreya', age: 20, course: 'BTech CSE DS' },
    { name: 'Asif', age: 22, course: 'BTech CSE DS' },
    { name: 'Shibendu', age: 23, course: 'BTech CSE DS' },
    { name: 'Varnita', age: 19, course: 'BTech CSE DS' }
];

function getLocal() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveLocal(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function clearErrors() {
    nameError.textContent = '';
    ageError.textContent = '';
    courseError.textContent = '';
}

function resetForm() {
    form.reset();
    studentIdInput.value = '';
    formTitle.textContent = 'Add New Student';
    submitBtn.textContent = '+ Add Student';
    clearErrors();
}

function validateForm() {
    clearErrors();
    let valid = true;

    if (!nameInput.value.trim()) {
        nameError.textContent = 'Student name is required';
        valid = false;
    }

    const age = Number(ageInput.value);
    if (!ageInput.value || Number.isNaN(age) || age <= 0) {
        ageError.textContent = 'Enter a valid age';
        valid = false;
    }

    if (!courseInput.value.trim()) {
        courseError.textContent = 'Course is required';
        valid = false;
    }

    return valid;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = String(text ?? '');
    return div.innerHTML;
}

async function loadStudents() {
    if (useApi) {
        const res = await fetch(API);
        students = await res.json();
    } else {
        students = getLocal();
    }
    renderStudents();
}

function renderStudents() {
    const visible = filterOlderThan20
        ? students.filter((s) => Number(s.age) > 20)
        : students;

    totalStudents.textContent = visible.length;
    studentList.innerHTML = '';

    if (visible.length === 0) {
        noStudentsMsg.classList.remove('hidden');
        noStudentsMsg.textContent = filterOlderThan20
            ? 'No students older than 20 found.'
            : 'No Students Yet. Add your first student or click "+ Insert 5 Students".';
        return;
    }

    noStudentsMsg.classList.add('hidden');

    visible.forEach((student) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.age)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td class="actions-cell">
                <button type="button" class="edit-btn">Update Age ($set)</button>
                <button type="button" class="delete-btn">Delete</button>
            </td>
        `;

        row.querySelector('.edit-btn').addEventListener('click', () => startEdit(student));
        row.querySelector('.delete-btn').addEventListener('click', () => deleteStudent(student._id));

        studentList.appendChild(row);
    });
}

function startEdit(student) {
    studentIdInput.value = student._id;
    nameInput.value = student.name;
    ageInput.value = student.age;
    courseInput.value = student.course;
    formTitle.textContent = 'Update Student Age ($set)';
    submitBtn.textContent = 'Save ($set)';
    clearErrors();
    ageInput.focus();
}

async function saveStudent(e) {
    e.preventDefault();
    if (!validateForm()) return;

    const id = studentIdInput.value;
    const payload = {
        name: nameInput.value.trim(),
        age: Number(ageInput.value),
        course: courseInput.value.trim()
    };

    if (id) {
        // Update using $set
        if (useApi) {
            await fetch(`${API}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ $set: payload })
            });
        } else {
            const list = getLocal().map((s) => (s._id === id ? { ...s, ...payload } : s));
            saveLocal(list);
        }
    } else {
        // Insert new student
        if (useApi) {
            await fetch(API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            const list = getLocal();
            list.push({ _id: Date.now().toString(16), ...payload });
            saveLocal(list);
        }
    }

    resetForm();
    await loadStudents();
}

async function insertFiveStudents() {
    if (useApi) {
        for (const student of SAMPLE_FIVE) {
            await fetch(API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(student)
            });
        }
    } else {
        const list = getLocal();
        SAMPLE_FIVE.forEach((student, i) => {
            list.push({ _id: (Date.now() + i).toString(16), ...student });
        });
        saveLocal(list);
    }

    filterOlderThan20 = false;
    filterBtn.classList.remove('active');
    filterBtn.textContent = 'Find Age > 20';
    await loadStudents();
}

async function deleteStudent(id) {
    if (useApi) {
        await fetch(`${API}/${id}`, { method: 'DELETE' });
    } else {
        saveLocal(getLocal().filter((s) => s._id !== id));
    }
    await loadStudents();
}

form.addEventListener('submit', saveStudent);
cancelBtn.addEventListener('click', resetForm);
insertFiveBtn.addEventListener('click', insertFiveStudents);

filterBtn.addEventListener('click', () => {
    filterOlderThan20 = !filterOlderThan20;
    filterBtn.classList.toggle('active', filterOlderThan20);
    filterBtn.textContent = filterOlderThan20 ? 'Show All' : 'Find Age > 20';
    renderStudents();
});

(async () => {
    try {
        const res = await fetch(API);
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
            useApi = true;
        }
    } catch {
        useApi = false;
    }

    if (!useApi && localStorage.getItem(STORAGE_KEY) === null) {
        saveLocal(
            SAMPLE_FIVE.map((student, i) => ({
                _id: (Date.now() + i).toString(16),
                ...student
            }))
        );
    }

    await loadStudents();
})();
