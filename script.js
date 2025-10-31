// Combined script.js with all functionality

// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", () => {
    const roleButtons = document.querySelectorAll(".role-btn");
    const loginInput = document.getElementById("loginId");
    const passwordInput = document.getElementById("password");
    const submitButton = document.querySelector('.m_right_down_submit button');
    
    // Function to set a specific role button as active
    function setActiveRole(roleName) {
        roleButtons.forEach(btn => {
            if (btn.getAttribute('data-role') === roleName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // Role toggle functionality (when buttons are clicked)
    roleButtons.forEach(button => {
        button.addEventListener("click", () => {
            // Remove 'active' class from all buttons
            roleButtons.forEach(btn => btn.classList.remove("active"));

            // Add 'active' class to clicked button
            button.classList.add("active");

            // Get role from data attribute
            const role = button.getAttribute("data-role");

            // Change placeholder based on role
            if (role === "doctor") {
                loginInput.placeholder = "Doctor ID";
            } else if (role === "admin") {
                loginInput.placeholder = "Admin ID";
            } else {
                loginInput.placeholder = "Patient ID";
            }
        });
    });

    // Automatically detect role based on user ID input
    loginInput.addEventListener('input', (e) => {
        const input = e.target.value.toLowerCase();
        if (input === 'admin') {
            setActiveRole('admin');
            loginInput.placeholder = "Admin ID";
        } else if (input.startsWith('doctor')) {
            setActiveRole('doctor');
            loginInput.placeholder = "Doctor ID";
        } else {
            setActiveRole('patient');
            loginInput.placeholder = "Patient ID";
        }
    });

    // Handle form submission
    submitButton.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const loginId = loginInput.value;
        const password = passwordInput.value;
        const activeRole = document.querySelector('.role-btn.active').getAttribute('data-role');
        
        // Log what we're sending for debugging
        console.log('Sending to server:', { loginId, role: activeRole, passwordLength: password.length });
        
        if (!loginId || !password) {
            showMessage('Please enter both user ID and password', 'error');
            return;
        }
        
        const originalText = submitButton.textContent;
        submitButton.textContent = 'Logging in...';
        submitButton.disabled = true;
        
        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    loginId,
                    password,
                    role: activeRole
                })
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `Server error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.success) {
                showMessage('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = data.redirect;
                }, 1000);
            } else {
                showMessage(data.message || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Detailed Login Error:', error); 
            showMessage(error.message || 'An error occurred during login.', 'error');
        } finally {
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    });

    // Function to show messages (responsive version)
    function showMessage(message, type) {
        const existingMessage = document.querySelector('.message-container');
        if (existingMessage) existingMessage.remove();
        
        const messageContainer = document.createElement('div');
        messageContainer.className = `message-container ${type}`;
        messageContainer.textContent = message;
        
        // Responsive positioning
        const isMobile = window.innerWidth <= 932;
        
        messageContainer.style.position = 'fixed';
        messageContainer.style.top = isMobile ? '10px' : '20px';
        messageContainer.style.left = '50%';
        messageContainer.style.transform = 'translateX(-50%)';
        messageContainer.style.padding = isMobile ? '10px 20px' : '12px 24px';
        messageContainer.style.borderRadius = '4px';
        messageContainer.style.color = 'white';
        messageContainer.style.fontWeight = '500';
        messageContainer.style.fontSize = isMobile ? '0.9rem' : '1rem';
        messageContainer.style.zIndex = '1000';
        messageContainer.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        messageContainer.style.transition = 'opacity 0.3s ease';
        messageContainer.style.maxWidth = isMobile ? '90%' : '80%';
        messageContainer.style.textAlign = 'center';
        messageContainer.style.wordWrap = 'break-word';
        
        if (type === 'error') {
            messageContainer.style.backgroundColor = '#e74c3c';
        } else if (type === 'success') {
            messageContainer.style.backgroundColor = '#2ecc71';
        }
        
        document.body.appendChild(messageContainer);
        
        setTimeout(() => {
            messageContainer.style.opacity = '0';
            setTimeout(() => {
                if (messageContainer.parentNode) {
                    messageContainer.parentNode.removeChild(messageContainer);
                }
            }, 300);
        }, 3000);
    }

    // Handle Enter key press
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            submitButton.click();
        }
    });

    loginInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            passwordInput.focus();
        }
    });

    // Mobile Floating Menu Code
    const menuIcon = document.querySelector(".menu-icon i");
    const mobileMenu = document.querySelector(".mobile-menu");
    const closeIcon = document.querySelector(".close-icon");

    if (menuIcon && mobileMenu && closeIcon) {
        // Open mobile menu when clicking hamburger icon
        menuIcon.addEventListener("click", () => {
            mobileMenu.classList.add("active");
            // Prevent body scroll when menu is open
            document.body.style.overflow = 'hidden';
        });

        // Close menu when clicking close icon
        closeIcon.addEventListener("click", () => {
            mobileMenu.classList.remove("active");
            // Restore body scroll
            document.body.style.overflow = '';
        });

        // Close menu if clicking outside the content area
        mobileMenu.addEventListener("click", (e) => {
            if (e.target === mobileMenu) {
                mobileMenu.classList.remove("active");
                // Restore body scroll
                document.body.style.overflow = '';
            }
        });
        
        // Close menu when window is resized to desktop view
        window.addEventListener('resize', () => {
            if (window.innerWidth > 932 && mobileMenu.classList.contains("active")) {
                mobileMenu.classList.remove("active");
                document.body.style.overflow = '';
            }
        });
    }
    
    // Handle window resize for responsive adjustments
    window.addEventListener('resize', () => {
        // Adjust any elements that might need resizing based on viewport
        const isMobile = window.innerWidth <= 932;
        
        // You can add more responsive adjustments here if needed
        console.log(`Window resized. Mobile view: ${isMobile}`);
    });
});

