console.log("⚠️ CHOR PAKDA GAYA! admin_result.js abhi bhi run ho rahi hai!");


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
    
   
    alert(`✅ Result for ${course} - Semester ${semester} uploaded successfully!`);

   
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
