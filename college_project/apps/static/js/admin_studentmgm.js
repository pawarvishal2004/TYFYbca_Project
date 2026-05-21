function viewDocument(fileName) {
    alert("Opening Document: " + fileName);
 
}

function saveStudentData(button) {
    const row = button.closest('tr');
    const name = row.cells[0].querySelector('input').value;
    
   
    console.log("Saving data for: " + name);
    alert("✅ Student data updated successfully!");
}

// Simple search logic
document.getElementById('student-search')?.addEventListener('input', function(e) {
    let filter = e.target.value.toLowerCase();
    let rows = document.querySelectorAll('#student-table-body tr');
    
    rows.forEach(row => {
     
        let nameInput = row.querySelector('td[data-label="Student Name"] input');
        let name = nameInput ? nameInput.value.toLowerCase() : "";
        
        if (name.includes(filter)) {
            row.style.setProperty('display', 'block', 'important'); 
        } else {
            row.style.setProperty('display', 'none', 'important');
        }
    });
});