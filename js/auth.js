/* HAVEN authentication (login and registration) */

if (localStorage.getItem("haven-theme") === "dark") {
    document.body.classList.add("dark");
}

function getSafeRedirect() {
    const params = new URLSearchParams(window.location.search);
    const target = params.get("redirect") || "";
    const allowed = ["index.html", "products.html", "product-details.html", "cart.html"];
    return allowed.includes(target) ? target : "";
}

const redirectTarget = getSafeRedirect();

if (redirectTarget) {
    const toRegister = document.getElementById("toRegisterLink");
    const toLogin = document.getElementById("toLoginLink");
    if (toRegister) {
        toRegister.href = "register.html?redirect=" + encodeURIComponent(redirectTarget);
    }
    if (toLogin) {
        toLogin.href = "login.html?redirect=" + encodeURIComponent(redirectTarget);
    }
}

function getSavedUsers() {
    try {
        const list = JSON.parse(localStorage.getItem("users"));
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

function showAuthMessage(box, text, type) {
    box.textContent = text;
    box.className = "message-box " + type;
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.onsubmit = function (event) {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const messageBox = document.getElementById("messageBox");

        if (!fullName || !email || !phone || !password) {
            showAuthMessage(messageBox, "Please fill in all fields.", "error");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showAuthMessage(messageBox, "Please enter a valid email address.", "error");
            return;
        }

        if (phone.replace(/\D/g, "").length < 10) {
            showAuthMessage(messageBox, "Please enter a valid phone number.", "error");
            return;
        }

        if (password.length < 6) {
            showAuthMessage(messageBox, "Password must be at least 6 characters.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showAuthMessage(messageBox, "Passwords do not match.", "error");
            return;
        }

        const usersList = getSavedUsers();
        const emailLower = email.toLowerCase();

        const alreadyExists = usersList.some(
            (u) => (u.email || "").toLowerCase() === emailLower
        );

        if (alreadyExists) {
            showAuthMessage(messageBox, "This email is already registered.", "error");
            return;
        }

        usersList.push({
            fullName: fullName,
            email: email,
            phone: phone,
            password: password
        });
        localStorage.setItem("users", JSON.stringify(usersList));

        showAuthMessage(messageBox, "Account created! Redirecting to login...", "success");

        const nextLoginUrl = redirectTarget
            ? "login.html?redirect=" + encodeURIComponent(redirectTarget)
            : "login.html";

        setTimeout(function () {
            window.location.href = nextLoginUrl;
        }, 1200);
    };
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.onsubmit = function (event) {
        event.preventDefault();

        const loginEmail = document.getElementById("loginEmail").value.trim();
        const loginPassword = document.getElementById("loginPassword").value;
        const messageBox = document.getElementById("messageBox");

        if (!loginEmail || !loginPassword) {
            showAuthMessage(messageBox, "Please enter email and password.", "error");
            return;
        }

        const usersList = getSavedUsers();
        const emailLower = loginEmail.toLowerCase();

        const foundUser = usersList.find(
            (u) =>
                (u.email || "").toLowerCase() === emailLower &&
                u.password === loginPassword
        );

        if (foundUser) {
            localStorage.setItem("currentUser", JSON.stringify(foundUser));
            showAuthMessage(messageBox, "Welcome back, " + foundUser.fullName + "!", "success");

            const destination = redirectTarget || "index.html";
            setTimeout(function () {
                window.location.href = destination;
            }, 1000);
        } else {
            showAuthMessage(messageBox, "Wrong email or password.", "error");
        }
    };
}