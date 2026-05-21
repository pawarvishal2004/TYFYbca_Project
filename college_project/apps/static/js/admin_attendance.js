
let totalStudentsCount = 0;

async function loadAttendance() {
    const courseSelect = document.getElementById('course-filter');
    const course = courseSelect.value;
    const tbody = document.getElementById('attendance-body');
    
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Loading Students...</td></tr>';

    try {
        const response = await fetch(`/get-students/?course=${encodeURIComponent(course)}`);
        const data = await response.json();
        
        tbody.innerHTML = ''; 

        if (!data.students || data.students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:red;">No students found!</td></tr>';
            updateStatsDisplay(0, 0, 0);
            return;
        }

        totalStudentsCount = data.students.length;

        data.students.forEach(s => {
            const row = `
                <tr data-student-id="${s.unique_id}">
                    <td><strong>${s.unique_id}</strong></td> 
                    <td>${s.name}</td>
                    <td>${s.course}</td>
                    <td id="status-${s.unique_id}" class="status-label" style="font-weight:bold; color:#777;">Not Marked</td>
                    <td>
                        <button onclick="markStatus('${s.unique_id}', 'Present')" class="btn-p" style="background:#28a745; color:white; border:none; padding:6px 12px; border-radius:4px; cursor:pointer;">P</button>
                        <button onclick="markStatus('${s.unique_id}', 'Absent')" class="btn-a" style="background:#dc3545; color:white; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; margin-left:5px;">A</button>
                    </td>
                </tr>`;
            tbody.innerHTML += row;
        });

        updateStatsDisplay(0, 0, totalStudentsCount);
        
    } catch (error) {
        console.error("Fetch error:", error);
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:red;">Connection Error!</td></tr>';
    }
}

function markStatus(id, status) {
    const cell = document.getElementById(`status-${id}`);
    cell.innerText = status;
    cell.setAttribute('data-status', status); 
    cell.style.color = (status === 'Present') ? "#28a745" : "#dc3545";

    // Stats update karein
    const allLabels = document.querySelectorAll('.status-label');
    let p = 0, a = 0;
    allLabels.forEach(label => {
        const val = label.getAttribute('data-status');
        if(val === 'Present') p++;
        if(val === 'Absent') a++;
    });
    updateStatsDisplay(p, a, totalStudentsCount);
}

function updateStatsDisplay(p, a, total) {
    document.getElementById('present-count').textContent = p;
    document.getElementById('absent-count').textContent = a;
    document.getElementById('total-count').textContent = total;
}

async function saveAttendance() {
    const date = document.getElementById('attendance-date').value;
    const rows = document.querySelectorAll('#attendance-body tr');
    let attendanceData = [];

    rows.forEach(row => {
        const studentId = row.getAttribute('data-student-id');
        const statusCell = document.getElementById(`status-${studentId}`);
        if(statusCell) {
            const status = statusCell.getAttribute('data-status');
            if (status) {
                attendanceData.push({ student_id: studentId, status: status });
            }
        }
    });

    if (attendanceData.length === 0) {
        alert("Please mark attendance first!");
        return;
    }

    console.log("Ready to Save:", { date, attendanceData });
    alert("Check Browser Console (F12) to see data ready for backend!");
}
// Missing functions ko add karein taaki JS crash na ho
function filterStudents() {
    const searchTerm = document.getElementById('search-student').value.toLowerCase();
    const rows = document.querySelectorAll('#attendance-body tr');
    
    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function markAllPresent() {
    const rows = document.querySelectorAll('#attendance-body tr');
    rows.forEach(row => {
        const id = row.getAttribute('data-student-id');
        markStatus(id, 'Present');
    });
}

function markAllAbsent() {
    const rows = document.querySelectorAll('#attendance-body tr');
    rows.forEach(row => {
        const id = row.getAttribute('data-student-id');
        markStatus(id, 'Absent');
    });
}

async function saveAttendance() {
    const date = document.getElementById('attendance-date').value;
    const rows = document.querySelectorAll('#attendance-body tr');
    let attendanceData = [];

    rows.forEach(row => {
        const studentId = row.getAttribute('data-student-id');
        const statusCell = document.getElementById(`status-${studentId}`);
        const status = statusCell.getAttribute('data-status');

        if (status) {
            attendanceData.push({
                student_id: studentId,
                status: status
            });
        }
    });

    if (attendanceData.length === 0) {
        alert("Please mark attendance first!");
        return;
    }

    // Backend ko data bhejna
    try {
        const response = await fetch('/save-attendance/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value
            },
            body: JSON.stringify({
                date: date,
                attendanceData: attendanceData
            })
        });

        const result = await response.json();
        if (result.status === 'success') {
            alert("✅ " + result.message);
        } else {
            alert("❌ Error: " + result.message);
        }
    } catch (error) {
        console.error("Save error:", error);
        alert("Network Error! Could not save attendance.");
    }
}

// Add New Student Logic
function addStudentModal() {
    const name = document.getElementById('new-student-name').value;
    const roll = document.getElementById('new-student-roll').value;
    const course = document.getElementById('new-student-course').value;

    if(name && roll) {
        const newObj = {
            id: Date.now(), // Unique ID generation
            roll: roll,
            name: name,
            course: course,
            status: null
        };
        studentsData.push(newObj);
        renderAttendanceTable();
        closeAddStudentModal();
        
        // Clear inputs
        document.getElementById('new-student-name').value = '';
        document.getElementById('new-student-roll').value = '';
    } else {
        alert("Please fill all details!");
    }
}
