// Data Store
let questionPapers = [];

// File Name Preview
function updateQPFileNamePreview() {
    const subject = document.getElementById('qp-subject').value.trim();
    const preview = document.getElementById('qp-file-preview');
    preview.textContent = subject ? `${subject}.pdf` : "No file selected";
}

// File Select Success
document.addEventListener('change', function(e) {
    if (e.target && e.target.id === 'qp-file') {
        const file = e.target.files[0];
        if (file) {
            document.getElementById('qp-file-preview').textContent = file.name;
            document.getElementById('qp-upload-success').style.display = 'block';
        }
    }
});

function uploadQuestionPaper() {
    const course = document.getElementById('qp-course').value;
    const semester = document.getElementById('qp-semester').value;
    const subject = document.getElementById('qp-subject').value.trim();
    const file = document.getElementById('qp-file').files[0];

    if (!course || !subject || !file) {
        alert("Course aur Subject Name mandatory hain!");
        return;
    }

    const now = new Date();
    const uploadDate = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    const semDisplay = semester ? semester + " Semester" : "-";

    let fileName = subject + ".pdf";

    const newQP = {
        id: Date.now(),
        course: course,
        semester: semDisplay,
        subject: subject,
        fileName: fileName,
        uploadDate: uploadDate
    };

    questionPapers.unshift(newQP);
    renderQPTable();

    alert(`✅ Question Paper for "${subject}" uploaded successfully!`);

    resetQPForm();
}

function resetQPForm() {
    document.getElementById('qp-course').value = "BCA";
    document.getElementById('qp-semester').value = "";
    document.getElementById('qp-subject').value = "";
    document.getElementById('qp-file').value = "";
    document.getElementById('qp-file-preview').textContent = "No file selected";
    document.getElementById('qp-upload-success').style.display = 'none';
}

function renderQPTable(data = questionPapers) {
    const tbody = document.getElementById('qp-table-body');
    tbody.innerHTML = '';

    data.forEach(qp => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${qp.course}</td>
            <td>${qp.semester}</td>
            <td><strong>${qp.subject}</strong></td>
            <td class="file-name">${qp.fileName}</td>
            <td>${qp.uploadDate}</td>
            <td></td>
        `;

        const actionTd = tr.querySelector('td:last-child');
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Delete';
        delBtn.className = 'btn-delete';
        delBtn.onclick = () => deleteQP(qp.id);
        actionTd.appendChild(delBtn);

        tbody.appendChild(tr);
    });
}

function deleteQP(id) {
    if (confirm("Are you sure you want to delete this Question Paper?")) {
        questionPapers = questionPapers.filter(qp => qp.id !== id);
        renderQPTable();
    }
}

function filterQPTable() {
    const courseFilter = document.getElementById('filter-qp-course').value;
    const searchTerm = document.getElementById('search-qp').value.toLowerCase().trim();

    let filtered = questionPapers;

    if (courseFilter !== "all") {
        filtered = filtered.filter(qp => qp.course === courseFilter);
    }

    if (searchTerm) {
        filtered = filtered.filter(qp => 
            qp.subject.toLowerCase().includes(searchTerm)
        );
    }

    renderQPTable(filtered);
}
// CSRF Token Helper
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

// Delete Operation logic
async function confirmDeleteQP(qpId) {
    if (confirm("Kya aap sach mein is Question Paper ko delete karna chahte hain?")) {
        try {
            const response = await fetch(`/delete-question-paper/${qpId}/`, {
                method: 'POST',
                headers: {
                    'X-CSRFToken': getCookie('csrftoken'),
                }
            });

            const result = await response.json();

            if (result.status === 'success') {
                alert("🗑️ Question Paper delete ho gaya!");
                location.reload(); // Page refresh karke naya data dikhayega
            } else {
                alert("❌ Delete fail: " + result.message);
            }
        } catch (error) {
            console.error("Delete Error:", error);
            alert("Server connection failed!");
        }
    }
}