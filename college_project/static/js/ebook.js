// // ebook.js - E-Book Section Specific JavaScript

// function filterEbooks() {
//     const input = document.getElementById('ebookSearchInput');
//     if (!input) return;

//     const filter = input.value.toLowerCase().trim();
//     const table = document.getElementById('ebookTable');
//     if (!table) return;

//     const rows = table.getElementsByTagName('tr');

//     for (let i = 0; i < rows.length; i++) {
//         if (rows[i].parentNode.tagName === 'THEAD') continue;
//         const titleCell = rows[i].getElementsByTagName('td')[1];
//         if (titleCell) {
//             const text = titleCell.textContent || titleCell.innerText;
//             rows[i].style.display = text.toLowerCase().indexOf(filter) > -1 ? "" : "none";
//         }
//     }
// }

// // Initialize when the section loads
// document.addEventListener("DOMContentLoaded", function() {
//     const searchInput = document.getElementById('ebookSearchInput');
    
//     if (searchInput) {
//         // Real-time search on keyup
//         searchInput.addEventListener('keyup', filterEbooks);
        
//         // Also trigger on paste/clear
//         searchInput.addEventListener('input', filterEbooks);
//         searchInput.addEventListener('search', filterEbooks);
//     }

//     console.log("✅ E-Book Section JavaScript Loaded Successfully");
// });




// ebook.js - E-Book Section Specific JavaScript

function filterEbooks() {
    const input = document.getElementById('ebookSearchInput');
    if (!input) return;

    const filter = input.value.toLowerCase().trim();
    const table = document.getElementById('ebookTable');
    if (!table) return;

    // Sirf tbody ke andar ki rows nikalenge taaki thead safe rahe
    const tbody = table.getElementsByTagName('tbody')[0];
    if (!tbody) return;
    
    const rows = tbody.getElementsByTagName('tr');

    for (let i = 0; i < rows.length; i++) {
        // Agar table mein 'No e-books available' ka empty message chal raha hai, toh use filter mat karo
        if (rows[i].cells.length < 3) continue;

        // Dynamic rows mein hamesha index 1 par hi subject_name hota hai
        const titleCell = rows[i].getElementsByTagName('td')[1];
        if (titleCell) {
            const text = titleCell.textContent || titleCell.innerText;
            if (text.toLowerCase().indexOf(filter) > -1) {
                rows[i].style.display = ""; // Show row
            } else {
                rows[i].style.display = "none"; // Hide row
            }
        }
    }
}

// Initialize when the section loads
document.addEventListener("DOMContentLoaded", function() {
    const searchInput = document.getElementById('ebookSearchInput');
    
    if (searchInput) {
        // Real-time search on keyup
        searchInput.addEventListener('keyup', filterEbooks);
        
        // Also trigger on paste/clear
        searchInput.addEventListener('input', filterEbooks);
        searchInput.addEventListener('search', filterEbooks);
    }

    console.log("✅ E-Book Section JavaScript Loaded and Restructured Successfully");
});