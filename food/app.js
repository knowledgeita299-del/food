// --- Main Application Logic ---

document.addEventListener("DOMContentLoaded", () => {
    
    // Protect routes
    const path = window.location.pathname;
    const isLoggedIn = localStorage.getItem("wasteLessUser");

    if (!isLoggedIn && (path.includes("selection.html") || path.includes("history.html"))) {
        window.location.href = "index.html";
        return;
    }

    if (isLoggedIn && path.includes("index.html")) {
        window.location.href = "selection.html";
        return;
    }

    // --- Login Page Logic ---
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const username = document.getElementById("username").value.trim();
            if (username) {
                localStorage.setItem("wasteLessUser", username);
                window.location.href = "selection.html";
            }
        });
    }

    // --- Selection Page Logic ---
    const selectionForm = document.getElementById("selectionForm");
    if (selectionForm) {
        // Display username
        document.getElementById("displayUsername").textContent = localStorage.getItem("wasteLessUser");

        // Main toggles to style cards and disable sub-items
        const mainToggles = document.querySelectorAll('.toggle-switch input');
        mainToggles.forEach(toggle => {
            toggle.addEventListener("change", (e) => {
                const card = e.target.closest('.meal-card');
                const itemList = card.querySelector('.meal-items-list');
                const subCheckboxes = itemList.querySelectorAll('input[type="checkbox"]');
                
                if (e.target.checked) {
                    card.classList.add('selected');
                    subCheckboxes.forEach(cb => cb.disabled = false);
                } else {
                    card.classList.remove('selected');
                    subCheckboxes.forEach(cb => cb.disabled = true);
                }
            });
            // Initial state
            const card = toggle.closest('.meal-card');
            if (toggle.checked) {
                card.classList.add('selected');
            } else {
                const itemList = card.querySelector('.meal-items-list');
                const subCheckboxes = itemList.querySelectorAll('input[type="checkbox"]');
                subCheckboxes.forEach(cb => cb.disabled = true);
            }
        });

        // Submission
        selectionForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const selectedMeals = [];
            
            mainToggles.forEach(toggle => {
                if(toggle.checked) {
                    const card = toggle.closest('.meal-card');
                    const mealName = toggle.value;
                    const subCheckboxes = card.querySelectorAll('.meal-items-list input[type="checkbox"]:checked');
                    
                    let items = [];
                    subCheckboxes.forEach(cb => items.push(cb.value));
                    
                    if (items.length > 0) {
                        selectedMeals.push(`${mealName} (${items.join(', ')})`);
                    } else {
                        selectedMeals.push(`${mealName} (No items selected)`);
                    }
                }
            });

            // Handle Empty selection
            if (selectedMeals.length === 0) {
                selectedMeals.push("None Selected (Skipped/Eating Out)");
            }

            // Save to history array in localStorage
            let history = JSON.parse(localStorage.getItem("wasteLessHistory")) || [];
            
            // Generate mock date (just to make it look nice, e.g. "Today", "Tomorrow")
            // For a real app, this would be a real selected date.
            const today = new Date();
            const dateString = today.toLocaleDateString("en-US", { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
            
            history.unshift({
                date: dateString,
                time: new Date().toLocaleTimeString("en-US", { hour: '2-digit', minute:'2-digit' }),
                meals: selectedMeals
            });

            localStorage.setItem("wasteLessHistory", JSON.stringify(history));

            // Notify and Redirect
            alert("Selection successfully saved! We are preparing your food.");
            window.location.href = "history.html";
        });
    }

    // --- History Page Logic ---
    const historyContainer = document.getElementById("historyContainer");
    if (historyContainer) {
        // Display username
        document.getElementById("displayUsernameHist").textContent = localStorage.getItem("wasteLessUser");

        const history = JSON.parse(localStorage.getItem("wasteLessHistory")) || [];

        if (history.length === 0) {
            historyContainer.innerHTML = `<div class="empty-state">No meal history found. Go make a selection!</div>`;
        } else {
            let html = "";
            history.forEach(item => {
                let badges = item.meals.map(meal => `<span class="meal-badge">${meal}</span>`).join("");
                
                html += `
                <div class="history-item">
                    <div class="history-date">${item.date} <span style="font-size: 0.8rem; font-weight: 400; color: #6b7280; margin-left:10px;">Submitted at ${item.time}</span></div>
                    <div class="history-meals">
                        ${badges}
                    </div>
                </div>
                `;
            });
            historyContainer.innerHTML = html;
        }
    }
});

// Logout Helper
function logout() {
    localStorage.removeItem("wasteLessUser");
    localStorage.removeItem("wasteLessHistory"); // Optional: clear history on logout for demo purposes
    window.location.href = "index.html";
}
