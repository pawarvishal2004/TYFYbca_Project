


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


function updateQPFileNamePreview() {
    const subject = document.getElementById('qp-subject').value.trim();
    const preview = document.getElementById('qp-file-preview');
    if (preview) {
        preview.textContent = subject ? `${subject}.pdf` : "No file selected";
    }
}


document.addEventListener('change', function(e) {
    if (e.target && e.target.id === 'qp-file') {
        const file = e.target.files[0];
        if (file) {
            document.getElementById('qp-file-preview').textContent = file.name;
            document.getElementById('qp-upload-success').style.display = 'block';
        }
    }
});


function resetQPForm() {
    document.getElementById('qp-course').value = "BCA";
    document.getElementById('qp-semester').value = "";
    document.getElementById('qp-subject').value = "";
    document.getElementById('qp-file').value = "";
    document.getElementById('qp-file-preview').textContent = "No file selected";
    document.getElementById('qp-upload-success').style.display = 'none';
}


async function handleQPUpload(event) {
    event.preventDefault();

    console.log("AJAX Form processing started...");

    const courseEl = document.getElementById('qp-course');
    const semesterEl = document.getElementById('qp-semester');
    const subjectNameEl = document.getElementById('qp-subject');
    const fileEl = document.getElementById('qp-file');

    if (!courseEl || !subjectNameEl || !fileEl) {
        alert("Error: HTML Elements not found!");
        return;
    }

    const formData = new FormData();
    formData.append('qp_course', courseEl.value);
    formData.append('qp_semester', semesterEl.value);
    formData.append('qp_subject', subjectNameEl.value.trim());
    formData.append('qp_file', fileEl.files[0]);

    try {
        const response = await fetch('/upload-question-paper/', {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: formData
        });

      
        if (response.ok) {
            alert("✅ Database mein save ho gaya!");
            window.location.href = window.location.origin + window.location.pathname + "?tab=question-papers";
        } else {
            alert("❌ Error: Upload fail ho gaya.");
        }
        
    } catch (error) {
        console.error("Fetch Error:", error);
        alert("Server se connection nahi ho paya!");
    }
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
                location.reload();
            } else {
                alert("❌ Delete fail: " + result.message);
            }
        } catch (error) {
            console.error("Delete Error:", error);
            alert("Server connection failed!");
        }
    }
}

// Frontend Row Filters
function filterQPTable() {
    const courseFilterEl = document.getElementById('filter-qp-course');
    const searchQPEl = document.getElementById('search-qp');
    
    if (!courseFilterEl || !searchQPEl) return;

    const courseFilter = courseFilterEl.value.toLowerCase();
    const searchTerm = searchQPEl.value.toLowerCase().trim();
    const rows = document.querySelectorAll('#qp-table-body tr');

    rows.forEach(row => {
        if (row.cells.length < 6) return; 

        const courseText = row.cells[0].textContent.toLowerCase().trim();
        const subjectText = row.cells[2].textContent.toLowerCase().trim();

        const matchesCourse = (courseFilter === 'all') || (courseText === courseFilter);
        const matchesSearch = searchTerm === "" || subjectText.includes(searchTerm);

        if (matchesCourse && matchesSearch) {
            row.style.display = ""; 
        } else {
            row.style.display = "none"; 
        }
    });
}
