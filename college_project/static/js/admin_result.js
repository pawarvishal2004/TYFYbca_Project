let uploadedResults = [];

// File name display
document.addEventListener('change', function(e) {
    if (e.target && e.target.id === 'res-file') {
        const fileName = e.target.files[0] ? e.target.files[0].name : "No file chosen";
        document.getElementById('file-name-display').textContent = fileName;
    }
});

function publishResult() {
    const academicYear = document.getElementById('academic-year').value;
    const course = document.getElementById('res-course').value;
    const semester = document.getElementById('res-semester').value;
    const fileInput = document.getElementById('res-file');
    // const file = fileInput.files[0];
    const file = fileInput.files[0] ? fileInput.files[0].name : "";

    if (!academicYear || !course || !semester || !file) {
        alert("Please fill all fields and select a file!");
        return;
    }

    const now = new Date();
    const dateTime = now.toLocaleDateString('en-IN') + " " + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    const newEntry = {
        id: Date.now(),
        academicYear: academicYear,
        course: course,
        semester: semester + " Semester",
        fileName: file.name,
        dateTime: dateTime
    };

    uploadedResults.unshift(newEntry);   // Newest on top

    renderResultTable();
    
    // Success Message
    alert(`✅ Result for ${course} - Semester ${semester} uploaded successfully!`);

    // Clear form
    document.getElementById('res-file').value = '';
    document.getElementById('file-name-display').textContent = "No file chosen";
}

function renderResultTable(filteredData = uploadedResults) {
    const tbody = document.getElementById('result-table-body');
    tbody.innerHTML = '';

    filteredData.forEach(item => {
        const row = `
            <tr>
                <td>${item.academicYear}</td>
                <td>${item.course}</td>
                <td>${item.semester}</td>
                <td class="file-link">${item.fileName}</td>
                <td>${item.dateTime}</td>
                <td>
                    <button onclick="deleteResult(${item.id})" class="btn-del">DELETE</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function deleteResult(id) {
    if (confirm("Are you sure you want to delete this result?")) {
        uploadedResults = uploadedResults.filter(item => item.id !== id);
        renderResultTable();
    }
}

function filterResultTable() {
    const courseFilter = document.getElementById('filter-course').value;
    const semFilter = document.getElementById('filter-semester').value;

    let filtered = uploadedResults;

    if (courseFilter !== "all") {
        filtered = filtered.filter(item => item.course === courseFilter);
    }
    if (semFilter !== "all") {
        filtered = filtered.filter(item => item.semester.includes(semFilter));
    }

    renderResultTable(filtered);
}



// Django ke liye CSRF Token nikalne ka helper function
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// 1. UPLOAD FUNCTION (AJAX ke through Django view me data bhejega)
async function handleResultUpload(event) {
    event.preventDefault(); // Page refresh hone se rokega

    console.log("Result upload shuru ho raha hai...");

    const academicYearEl = document.getElementById('academic-year');
    const courseEl = document.getElementById('res-course');
    const semesterEl = document.getElementById('res-semester');
    const fileEl = document.getElementById('res-file');

    if (!academicYearEl || !courseEl || !semesterEl || !fileEl) {
        alert("Error: HTML Elements nahi mile!");
        return;
    }

    if (!fileEl.files[0]) {
        alert("Please select a result file (PDF/Image)!");
        return;
    }

    const formData = new FormData();
    formData.append('academic_year', academicYearEl.value);
    formData.append('course', courseEl.value);
    formData.append('semester', semesterEl.value);
    formData.append('result_file', fileEl.files[0]);

    try {
        const response = await fetch('/upload-student-result/', {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: formData
        });

        if (response.ok) {
            alert("✅ Result successfully database mein save ho gaya!");
            location.reload(); // Page refresh karke naya data dikhayega
        } else {
            alert("❌ Error: Upload failed.");
        }
    } catch (error) {
        console.error("Upload Error:", error);
        alert("Server se connect nahi ho paya!");
    }
}

// 2. DELETE FUNCTION (Ye aapki table ki row se trigger hoga)
async function confirmDeleteResult(resultId) {
    if (confirm("Kya aap sach mein is Result ko delete karna chahte hain?")) {
        try {
            const response = await fetch(`/delete-student-result/${resultId}/`, {
                method: 'POST',
                headers: {
                    'X-CSRFToken': getCookie('csrftoken'),
                }
            });

            const result = await response.json();

            if (result.status === 'success') {
                alert("🗑️ Result successfully delete ho gaya!");
                location.reload(); // Live reload karke entry ko table se gayab karega
            } else {
                alert("❌ Delete fail: " + result.message);
            }
        } catch (error) {
            console.error("Delete Error:", error);
            alert("Server connection failed!");
        }
    }
}