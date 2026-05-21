// let feesData = [
//     { 
//         id: 1, 
//         roll: "BCA001", 
//         name: "Rahul Sharma", 
//         course: "BCA", 
//         totalTuition: 25000, 
//         totalUniv: 12000,
//         tuitionPaid: 25000, 
//         univPaid: 8000 
//     },
//     { 
//         id: 2, 
//         roll: "BBA045", 
//         name: "Priya Verma", 
//         course: "BBA", 
//         totalTuition: 22000, 
//         totalUniv: 12000,
//         tuitionPaid: 15000, 
//         univPaid: 6000 
//     }
// ];

// admin_offline_fees.js ke sabse niche ya upar
document.addEventListener('DOMContentLoaded', () => {
    loadFeesRecords();
});

let currentEditingId = null;   // Track karne ke liye ki edit mode mein hai ya nahi

function calculateRemaining(tuitionPaid, univPaid, totalTuition, totalUniv) {
    return (totalTuition + totalUniv) - (tuitionPaid + univPaid);
}

function getStatus(tuitionPaid, univPaid, totalTuition, totalUniv) {
    const totalDue = totalTuition + totalUniv;
    const totalPaid = tuitionPaid + univPaid;
    if (totalPaid === 0) return "pending";
    if (totalPaid >= totalDue) return "paid";
    return "partial";
}

function renderFeesTable(data = feesData) {
    const tbody = document.getElementById('fees-table-body');
    tbody.innerHTML = '';
    
    let totalTuitionCollected = 0;
    let totalUnivCollected = 0;
    let grandTotalPaid = 0;

    data.forEach(item => {
        const totalFees = item.totalTuition + item.totalUniv;
        const totalPaid = item.tuitionPaid + item.univPaid;
        const remaining = calculateRemaining(item.tuitionPaid, item.univPaid, item.totalTuition, item.totalUniv);
        const status = getStatus(item.tuitionPaid, item.univPaid, item.totalTuition, item.totalUniv);

        totalTuitionCollected += item.tuitionPaid;
        totalUnivCollected += item.univPaid;
        grandTotalPaid += totalPaid;

        const row = `
            <tr>
                <td><strong>${item.roll}</strong></td>
                <td>${item.name}</td>
                <td>${item.course}</td>
                <td>₹${totalFees}</td>
                <td>₹${item.tuitionPaid}</td>
                <td>₹${item.univPaid}</td>
                <td><strong>₹${totalPaid}</strong></td>
                <td style="color: ${remaining > 0 ? '#e74c3c' : '#27ae60'}">₹${remaining}</td>
                <td><span class="status-${status}">${status.toUpperCase()}</span></td>
                <td>
                    <button onclick="editFeeEntry(${item.id})" style="color:#f39c12; background:none; border:none; cursor:pointer; margin-right:10px;">✏️</button>
                    <button onclick="deleteFeeEntry(${item.id})" style="color:red; background:none; border:none; cursor:pointer;">🗑️</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    document.getElementById('total-tuition').innerText = totalTuitionCollected.toLocaleString();
    document.getElementById('total-university').innerText = totalUnivCollected.toLocaleString();
    document.getElementById('grand-total').innerText = (totalTuitionCollected + totalUnivCollected).toLocaleString();
    document.getElementById('total-fees-paid').innerText = grandTotalPaid.toLocaleString();
}

// Open Modal (New or Edit)
function openAddFeeModal() {
    currentEditingId = null;
    document.getElementById('modal-title').textContent = "Add New Student Entry";
    
    document.getElementById('fee-roll').value = '';
    document.getElementById('fee-roll').readOnly = false;
    document.getElementById('fee-name').value = '';
    document.getElementById('fee-course').value = '';
    document.getElementById('fee-total-tuition').value = '';
    document.getElementById('fee-total-univ').value = '';
    document.getElementById('fee-tuition-paid').value = '0';
    document.getElementById('fee-univ-paid').value = '0';

    document.getElementById('addFeeModal').style.display = 'block';
}

function closeAddFeeModal() {
    document.getElementById('addFeeModal').style.display = 'none';
}

// + Button Functionality
function addExtraAmount(type) {
    let currentValue = 0;
    let inputId = '';

    if (type === 'tuition') {
        inputId = 'fee-tuition-paid';
    } else {
        inputId = 'fee-univ-paid';
    }

    currentValue = parseFloat(document.getElementById(inputId).value) || 0;
    
    const extra = prompt(`Enter extra ${type} fee amount to add:`, "0");
    if (extra === null) return;   // Cancel press kiya to return

    const extraAmount = parseFloat(extra);
    if (!isNaN(extraAmount) && extraAmount > 0) {
        const newValue = currentValue + extraAmount;
        document.getElementById(inputId).value = newValue;
    } else if (extraAmount < 0) {
        alert("Negative amount not allowed!");
    }
}

function saveFeeEntry() {
    const roll = document.getElementById('fee-roll').value.trim();
    const name = document.getElementById('fee-name').value.trim();
    const course = document.getElementById('fee-course').value;
    const totalTuition = parseFloat(document.getElementById('fee-total-tuition').value) || 0;
    const totalUniv = parseFloat(document.getElementById('fee-total-univ').value) || 0;
    const tuitionPaid = parseFloat(document.getElementById('fee-tuition-paid').value) || 0;
    const univPaid = parseFloat(document.getElementById('fee-univ-paid').value) || 0;

    if (!roll || !name) {
        alert("Roll Number aur Student Name required hai!");
        return;
    }

    const existingIndex = feesData.findIndex(item => item.roll === roll);

    if (existingIndex !== -1) {
        // Update
        feesData[existingIndex] = {
            ...feesData[existingIndex],
            name, course, totalTuition, totalUniv, tuitionPaid, univPaid
        };
    } else {
        // New Entry
        feesData.push({
            id: Date.now(),
            roll, name, course,
            totalTuition, totalUniv,
            tuitionPaid, univPaid
        });
    }

    renderFeesTable();
    closeAddFeeModal();
    alert("✅ Fee record saved successfully!");
}

function editFeeEntry(id) {
    const student = feesData.find(item => item.id === id);
    if (!student) return;

    currentEditingId = id;
    document.getElementById('modal-title').textContent = "Update Fee Record";

    document.getElementById('fee-roll').value = student.roll;
    document.getElementById('fee-roll').readOnly = true;   // Roll no change nahi karne denge
    document.getElementById('fee-name').value = student.name;
    document.getElementById('fee-course').value = student.course;
    document.getElementById('fee-total-tuition').value = student.totalTuition;
    document.getElementById('fee-total-univ').value = student.totalUniv;
    document.getElementById('fee-tuition-paid').value = student.tuitionPaid;
    document.getElementById('fee-univ-paid').value = student.univPaid;

    document.getElementById('addFeeModal').style.display = 'block';
}

function deleteFeeEntry(id) {
    if (confirm("Kya aap is record ko delete karna chahte hain?")) {
        feesData = feesData.filter(item => item.id !== id);
        renderFeesTable();
    }
}

function filterFees() {
    const search = document.getElementById('search-fee-student').value.toLowerCase();
    const courseFilter = document.getElementById('filter-course').value;

    const filtered = feesData.filter(item => {
        const matchSearch = item.name.toLowerCase().includes(search) || 
                           item.roll.toLowerCase().includes(search);
        const matchCourse = !courseFilter || item.course === courseFilter;
        return matchSearch && matchCourse;
    });

    renderFeesTable(filtered);
}



// async function saveFeeEntry() {
//     const roll = document.getElementById('fee-roll').value.trim();
//     const name = document.getElementById('fee-name').value.trim();
//     const course = document.getElementById('fee-course').value;
//     const totalTuition = parseFloat(document.getElementById('total_tuition').value) || 0;
//     const totalUniv = parseFloat(document.getElementById('total_univercity').value) || 0;
//     const tuitionPaid = parseFloat(document.getElementById('tuition_paid').value) || 0;
//     const univPaid = parseFloat(document.getElementById('univercity_paid').value) || 0;

//     if (!roll || !name) {
//         alert("Roll Number aur Student Name required hai!");
//         return;
//     }

//     const feeData = {
//         roll, name, course, 
//         totalTuition, totalUniv, 
//         tuitionPaid, univPaid
//     };

//     try {
//         const response = await fetch('/save-fee-record/', {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//                 'X-CSRFToken': getCookie('csrftoken') // CSRF Token function zaroori hai
//             },
//             body: JSON.stringify(feeData)
//         });

//         const result = await response.json();

//         if (result.status === 'success') {
//             alert("✅ Fee record saved in database!");
//             location.reload(); // Page refresh karein naya data dekhne ke liye
//         } else {
//             alert("❌ Error: " + result.message);
//         }
//     } catch (error) {
//         console.error("Error:", error);
//         alert("Server error! Check terminal.");
//     }
// }

async function saveFeeEntry() {
    // 1. Inputs ki IDs ko sahi kiya gaya hai (fee- prefix ke saath)
    const roll = document.getElementById('fee-roll').value.trim();
    const name = document.getElementById('fee-name').value.trim();
    const course = document.getElementById('fee-course').value;
    
    // In 4 IDs ko dhyan se dekhein, ye aapke HTML modal se match honi chahiye
    const totalTuition = parseFloat(document.getElementById('fee-total-tuition').value) || 0;
    const totalUniv = parseFloat(document.getElementById('fee-total-univ').value) || 0;
    const tuitionPaid = parseFloat(document.getElementById('fee-tuition-paid').value) || 0;
    const univPaid = parseFloat(document.getElementById('fee-univ-paid').value) || 0;

    // Validation
    if (!roll || !name) {
        alert("Roll Number aur Student Name required hai!");
        return;
    }

    const feeData = {
        roll: roll,
        name: name,
        course: course, 
        totalTuition: totalTuition, 
        totalUniv: totalUniv, 
        tuitionPaid: tuitionPaid, 
        univPaid: univPaid
    };

    console.log("Sending data:", feeData); // Debugging ke liye

    try {
        const response = await fetch('/save-fee-record/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: JSON.stringify(feeData)
        });

        const result = await response.json();

        if (result.status === 'success') {
            alert("✅ Fee record saved in database!");
            // Refresh karne ke liye location.reload() sahi hai
            // location.reload(); 
            closeAddFeeModal();
        } else {
            alert("❌ Error: " + result.message);
        }
        renderFeesTable();
    } catch (error) {
        console.error("Error details:", error);
        alert("Server error! Console check karein (F12).");
    }
}


// Helper function CSRF token ke liye (ise JS ke top par rakhein)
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


async function loadFeesRecords() {
    // Galti yahan thi: querySelector mein '#' miss tha
    const tbody = document.getElementById('fees-table-body'); 
    
    if (!tbody) return; // Agar element nahi mila to error na de

    try {
        const response = await fetch('/get-fees-records/');
        const data = await response.json();
        
        tbody.innerHTML = ''; 

        data.records.forEach(r => {
            const row = `
                <tr>
                    <td><strong>${r.roll}</strong></td>
                    <td>${r.name}</td>
                    <td>${r.course}</td>
                    <td>₹${r.total_fees}</td>
                    <td>₹${r.tuition_paid}</td>
                    <td>₹${r.university_paid}</td>
                    <td><strong>₹${r.total_paid}</strong></td>
                    <td style="color: ${r.remaining > 0 ? '#e74c3c' : '#27ae60'}">₹${r.remaining}</td>
                    <td><span class="status-${r.status.toLowerCase()}">${r.status}</span></td>
                    <td>
                        <button onclick="editFeeEntry('${r.roll}')" style="background:none; border:none; cursor:pointer;">✏️</button>
                    </td>
                </tr>`;
            tbody.innerHTML += row;
        });
        
        updateFeeCards(data.records);

    } catch (error) {
        console.error("Error loading fees:", error);
    }
}
// async function loadFeesRecords() {
//     const tbody = document.querySelector('fees-table-body'); // Table body select karein
//     try {
//         const response = await fetch('/get-fees-records/');
//         const data = await response.json();
        
//         tbody.innerHTML = ''; // Purana data saaf karein

//         data.records.forEach(r => {
//             // admin_offline_fees.js mein loadFeesRecords ke andar row wala part:
// const row = `
//     <tr>
//         <td><strong>${r.roll}</strong></td>
//         <td>${r.name}</td>
//         <td>${r.course}</td>
//         <td>₹${r.total_fees}</td>
//         <td>₹${r.tuition_paid}</td>
//         <td>₹${r.university_paid}</td>
//         <td><strong>₹${r.total_paid}</strong></td>
//         <td style="color: ${r.remaining > 0 ? '#e74c3c' : '#27ae60'}">₹${r.remaining}</td>
//         <td><span class="status-${r.status.toLowerCase()}">${r.status}</span></td>
//         <td>
//             <button onclick="editFeeEntry('${r.roll}')" style="background:none; border:none; cursor:pointer;">✏️</button>
//         </td>
//         </tr>`;
//             tbody.innerHTML += row;
//         });
        
//         // Upar ke total cards update karne ke liye
//         updateFeeCards(data.records);

//     } catch (error) {
//         console.error("Error loading fees:", error);
//     }
// }

// Page load hote hi data mangwayein
document.addEventListener('DOMContentLoaded', loadFeesRecords);
function updateFeeCards(records) {
    let totalTuition = 0;
    let totalUni = 0;
    let totalPaidAll = 0;

    records.forEach(r => {
        totalTuition += parseFloat(r.tuition_paid) || 0;
        totalUni += parseFloat(r.university_paid) || 0;
        totalPaidAll += parseFloat(r.total_paid) || 0;
    });

    // HTML IDs se match karein
    document.getElementById('total-tuition').innerText = totalTuition.toLocaleString();
    document.getElementById('total-university').innerText = totalUni.toLocaleString();
    document.getElementById('grand-total').innerText = (totalTuition + totalUni).toLocaleString();
    document.getElementById('total-fees-paid').innerText = totalPaidAll.toLocaleString();
        }

        function updateFeeCards(records) {
    let totalTuition = 0, totalUni = 0;
    
    records.forEach(r => {
        totalTuition += parseFloat(r.tuition_paid) || 0;
        totalUni += parseFloat(r.university_paid) || 0;
    });

    // Sahi IDs use karein jo HTML mein hain
    document.getElementById('total-tuition').innerText = totalTuition.toLocaleString();
    document.getElementById('total-university').innerText = totalUni.toLocaleString();
    document.getElementById('grand-total').innerText = (totalTuition + totalUni).toLocaleString();
}