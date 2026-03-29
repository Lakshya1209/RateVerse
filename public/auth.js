// auth.js - Handles global session checking and dynamic UI rendering

document.addEventListener('DOMContentLoaded', async () => {
    const navAuthContainer = document.querySelector('.nav-auth');
    
    if (!navAuthContainer) return; // Navbar doesn't exist on this page

    try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
            const data = await response.json();
            const user = data.user;
            
            // Generate Profile picture or fallback icon
            const pfp = user.profile_picture ? user.profile_picture : 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.fullname) + '&background=random';

            // User is logged in, Render dynamic navbar
            navAuthContainer.innerHTML = `
                <div class="user-profile-dropdown" style="position: relative; display: inline-block;">
                    <div class="profile-trigger" style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--off-white); font-weight: 500;">
                        <img src="${pfp}" alt="Profile" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 2px solid var(--accent-green);">
                        <span>${user.username} <small>▼</small></span>
                    </div>
                    
                    <div class="dropdown-content" style="display: none; position: absolute; right: 0; top: 100%; margin-top: 0.5rem; background-color: var(--dark-grey); min-width: 160px; box-shadow: 0 8px 16px rgba(0,0,0,0.5); border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); z-index: 1000; overflow: hidden;">
                        <a href="#" style="color: var(--off-white); padding: 12px 16px; text-decoration: none; display: block; border-bottom: 1px solid rgba(255,255,255,0.05); transition: background 0.2s;">Profile</a>
                        <a href="#" style="color: var(--off-white); padding: 12px 16px; text-decoration: none; display: block; border-bottom: 1px solid rgba(255,255,255,0.05); transition: background 0.2s;">Settings</a>
                        <a href="#" id="logoutBtn" style="color: #ff6b6b; padding: 12px 16px; text-decoration: none; display: block; transition: background 0.2s;">Logout</a>
                    </div>
                </div>
            `;

            // Dropdown logic
            const trigger = navAuthContainer.querySelector('.profile-trigger');
            const dropdown = navAuthContainer.querySelector('.dropdown-content');

            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const isVisible = dropdown.style.display === 'block';
                dropdown.style.display = isVisible ? 'none' : 'block';
            });

            // Close dropdown if clicked outside
            document.addEventListener('click', (e) => {
                if (!trigger.contains(e.target) && !dropdown.contains(e.target)) {
                    dropdown.style.display = 'none';
                }
            });

            // Logout Logic
            document.getElementById('logoutBtn').addEventListener('click', async (e) => {
                e.preventDefault();
                try {
                    await fetch('/api/logout', { method: 'POST' });
                    window.location.href = 'homepage.html';
                } catch (err) {
                    console.error('Logout failed', err);
                }
            });

            // If we are currently on login or registration page and logged in, redirect home
            if (window.location.pathname.includes('login.html') || window.location.pathname.includes('registration.html')) {
                window.location.href = 'homepage.html';
            }
        }
    } catch (err) {
        console.error('Auth Check Error:', err);
        // On failure, buttons remain as Login / Sign Up by default from HTML
    }
});
