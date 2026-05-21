let ebooks = [];

// Real-time File Name Preview
function updateFileNamePreview() {
    const subjectCode = document.getElementById('ebook-subject-code').value.trim();
    const subjectName = document.getElementById('ebook-subject').value.trim();
    const preview = document.getElementById('file-name-preview');

    let fileName = "No file selected";

    if (subjectName) {
        if (subjectCode) {
            fileName = `${subjectCode}_${subjectName}.pdf`;
        } else {
            fileName = `${subjectName}.pdf`;
        }
    }
    preview.textContent = fileName;
}

// File select success message
document.addEventListener('change', function(e) {
    if (e.target && e.target.id === 'ebook-file') {
        const file = e.target.files[0];
        if (file) {
            document.getElementById('file-name-preview').textContent = file.name;
            document.getElementById('upload-success').style.display = 'block';
        }
    }
});
async function uploadEbook() {
    // 1. Elements ko pakdein
    const courseEl = document.getElementById('ebook-course');
    const subjectCodeEl = document.getElementById('ebook-subject-code');
    const subjectNameEl = document.getElementById('ebook-subject');
    const fileInput = document.getElementById('ebook-file');

    // Safety Check: Agar ID galat hai toh crash nahi hoga
    if (!courseEl || !subjectNameEl || !fileInput) {
        alert("Error: HTML IDs match nahi kar rahi hain!");
        return;
    }

    const course = courseEl.value;
    const subjectCode = subjectCodeEl.value.trim();
    const subjectName = subjectNameEl.value.trim();
    const file = fileInput.files[0];

    // 2. Validation
    if (!course || !subjectName || !file) {
        alert("Subject Name aur PDF File dono mandatory hain!");
        return;
    }

    // 3. FormData taiyaar karein (Jo Django ke paas jayega)
    const formData = new FormData();
    formData.append('course', course);
    formData.append('subject_code', subjectCode || "0000");
    formData.append('subject_name', subjectName);
    formData.append('pdf_file', file);

    try {
        // 4. Django View ko POST request bhejein
        const response = await fetch('/upload-ebook/', {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCookie('csrftoken') // CSRF Token zaroori hai
            },
            body: formData
        });

        const result = await response.json();

        if (result.status === 'success') {
            alert(`✅ E-Book "${subjectName}" database mein save ho gayi!`);
            
            // Page reload karein taaki niche table mein naya data dikhe
            location.reload(); 
        } else {
            alert("❌ Server Error: " + result.message);
        }

    } catch (error) {
        console.error("Fetch Error:", error);
        alert("Server se connection nahi ho paya!");
    }
}

function resetForm() {
    document.getElementById('ebook-course').value = "BCA";
    document.getElementById('ebook-subject-code').value = '';
    document.getElementById('ebook-subject').value = '';
    document.getElementById('ebook-file').value = '';
    document.getElementById('file-name-preview').textContent = "No file selected";
    document.getElementById('upload-success').style.display = 'none';
}

// ==================== FIXED RENDER FUNCTION ====================
function renderEbookTable(data = ebooks) {
    const tbody = document.getElementById('ebook-table-body');
    tbody.innerHTML = '';   // Clear previous rows

    data.forEach(book => {
        const tr = document.createElement('tr');

        tr.innerHTML = `
            <td>${book.course}</td>
            <td><strong>${book.subjectCode}</strong></td>
            <td>${book.subjectName}</td>
            <td class="file-name">${book.fileName}</td>
            <td>${book.uploadDate}</td>
            <td></td>
        `;

        // Delete Button with proper event listener
        const deleteTd = tr.querySelector('td:last-child');
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.className = 'btn-delete';
        deleteBtn.onclick = function() {
            deleteEbook(book.id);
        };
        deleteTd.appendChild(deleteBtn);

        tbody.appendChild(tr);
    });
}

function deleteEbook(id) {
    if (confirm("Are you sure you want to delete this E-Book?")) {
        ebooks = ebooks.filter(book => book.id !== id);
        renderEbookTable();
    }
}

// // Initial Load
// document.addEventListener('DOMContentLoaded', () => {
//     ebooks = [
//         {
//             id: 101,
//             course: "BCA",
//             subjectCode: "DS101",
//             subjectName: "Data Structures",
//             fileName: "DS101_Data Structures.pdf",
//             uploadDate: "18-Apr-2026"
//         }
//     ];
//     renderEbookTable();
// });
// CSRF Token nikalne ke liye function (Ye zaroori hai!)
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

// Upload function jo aapke form se call hoga
async function handleEbookUpload(event) {
    event.preventDefault(); // Page refresh hone se rokta hai
    
    console.log("Upload shuru ho raha hai...");

    const courseEl = document.getElementById('ebook-course');
    const codeEl = document.getElementById('ebook-subject-code');
    const nameEl = document.getElementById('ebook-subject');
    const fileEl = document.getElementById('ebook-file');

    if (!courseEl || !nameEl || !fileEl) {
        alert("Error: HTML mein IDs nahi mili!");
        return;
    }

    const formData = new FormData();
    formData.append('course', courseEl.value);
    formData.append('subject_code', codeEl.value);
    formData.append('subject_name', nameEl.value);
    formData.append('pdf_file', fileEl.files[0]);

    try {
        const response = await fetch('/upload-ebook/', {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: formData
        });

        const result = await response.json();
if (result.status === 'success') {
        alert("✅ Database mein save ho gaya!");
        location.reload(); // Page refresh hote hi loop naya data utha lega
    } else {
        alert("❌ Error: " + result.message);
    }
        
    } catch (error) {
        console.error("Fetch Error:", error);
        alert("Server se connection nahi ho paya!");
    }
}

async function confirmDelete(ebookId) {
    if (confirm("Kya aap sach mein is E-Book ko delete karna chahte hain?")) {
        try {
            const response = await fetch(`/delete-ebook/${ebookId}/`, {
                method: 'POST',
                headers: {
                    'X-CSRFToken': getCookie('csrftoken'),
                }
            });

            const result = await response.json();

            if (result.status === 'success') {
                alert("🗑️ E-Book delete ho gayi!");
                location.reload(); // Table refresh karne ke liye
            } else {
                alert("❌ Delete fail: " + result.message);
            }
        } catch (error) {
            console.error("Delete Error:", error);
            alert("Server connection failed!");
        }
    }
}