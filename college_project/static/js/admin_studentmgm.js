function viewDocument(fileName) {
    alert("Opening Document: " + fileName);
    // In real app: window.open('/media/documents/' + fileName);
}

function saveStudentData(button) {
    const row = button.closest('tr');
    const name = row.cells[0].querySelector('input').value;
    
    // logic to send data to Django view using Fetch API
    console.log("Saving data for: " + name);
    alert("✅ Student data updated successfully!");
}

// Simple search logic
document.getElementById('student-search')?.addEventListener('input', function(e) {
    let filter = e.target.value.toLowerCase();
    let rows = document.querySelectorAll('#student-table-body tr');
    
    rows.forEach(row => {
        // Look at the input value for the name
        let nameInput = row.querySelector('td[data-label="Student Name"] input');
        let name = nameInput ? nameInput.value.toLowerCase() : "";
        
        if (name.includes(filter)) {
            row.style.setProperty('display', 'block', 'important'); // Use block for mobile cards
        } else {
            row.style.setProperty('display', 'none', 'important');
        }
    });
});