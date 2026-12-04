if (localStorage.getItem("haven-theme") === "dark") {
    document.body.classList.add("dark");
}

var registerForm = document.getElementById("registerForm");
    
if (registerForm != null) {

    registerForm.onsubmit = function (event) {
        event.preventDefault(); 

        var fullName = document.getElementById("fullName").value;
        var email = document.getElementById("email").value;
        var phone = document.getElementById("phone").value;
        var password = document.getElementById("password").value;
        var confirmPassword = document.getElementById("confirmPassword").value;
        var messageBox = document.getElementById("messageBox");

        if (fullName == "" || email == "" || phone == "" || password == "") {
            messageBox.textContent = "Please fill in all fields.";
            messageBox.className = "message-box error";
            return;
        }

        if (password.length < 6) {
            messageBox.textContent = "Password must be at least 6 characters.";
            messageBox.className = "message-box error";
            return;
        }

        if (password != confirmPassword) {
            messageBox.textContent = "Passwords do not match.";
            messageBox.className = "message-box error";
            return;
        }

        var savedUsersText = localStorage.getItem("users");
        var usersList = [];

        if (savedUsersText != null) {
            usersList = JSON.parse(savedUsersText); 
        }

        for (var i = 0; i < usersList.length; i++) {
            if (usersList[i].email == email) {
                messageBox.textContent = "This email is already registered.";
                messageBox.className = "message-box error";
                return;
            }
        }

        var newUser = {
            fullName: fullName,
            email: email,
            phone: phone,
            password: password
        };

        usersList.push(newUser);
        localStorage.setItem("users", JSON.stringify(usersList)); 

        messageBox.textContent = "Account created! Going to login...";
        messageBox.className = "message-box success";

        setTimeout(function () {window.location.href = "login.html";}, 1500);
    };
}


var loginForm = document.getElementById("loginForm");

if (loginForm != null) {

    loginForm.onsubmit = function (event) {
        event.preventDefault();

        var loginEmail = document.getElementById("loginEmail").value;
        var loginPassword = document.getElementById("loginPassword").value;
        var messageBox = document.getElementById("messageBox");

        if (loginEmail == "" || loginPassword == "") {
            messageBox.textContent = "Please enter email and password.";
            messageBox.className = "message-box error";
            return;
        }

        var savedUsersText = localStorage.getItem("users");
        var usersList = [];

        if (savedUsersText != null) {
            usersList = JSON.parse(savedUsersText);
        }

        var foundUser = null;

        for (var i = 0; i < usersList.length; i++) {
            if (usersList[i].email == loginEmail && usersList[i].password == loginPassword) {
                foundUser = usersList[i];
                break;
            }
        }

        if (foundUser != null) {
            localStorage.setItem("currentUser", JSON.stringify(foundUser));

            messageBox.textContent = "Welcome back, " + foundUser.fullName + "!";
            messageBox.className = "message-box success";

            setTimeout(function () {
                window.location.href = "index.html";
            }, 1200);
        } else {
            messageBox.textContent = "Wrong email or password.";
            messageBox.className = "message-box error";
        }
    };
}