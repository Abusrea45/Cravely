(function () {
  var USERS_KEY = "cravely_users";
  var SESSION_KEY = "cravely_session";

  function read(key, fallback) {
    var value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function showAuthPrompt() {
    var dialog = document.createElement("dialog");
    dialog.className = "auth-prompt";
    dialog.setAttribute("aria-labelledby", "auth-prompt-title");

    var heading = document.createElement("h2");
    heading.id = "auth-prompt-title";
    heading.textContent = "Welcome to Cravely";

    var message = document.createElement("p");
    message.textContent = "Log in or create an account to explore delicious recipes.";

    var actions = document.createElement("div");
    actions.className = "auth-prompt-actions";

    var loginLink = document.createElement("a");
    loginLink.href = "login.html";
    loginLink.className = "btn btn-outline";
    loginLink.textContent = "Log in";

    var signupLink = document.createElement("a");
    signupLink.href = "signup.html";
    signupLink.className = "btn btn-primary";
    signupLink.textContent = "Sign up";

    actions.appendChild(loginLink);
    actions.appendChild(signupLink);
    dialog.appendChild(heading);
    dialog.appendChild(message);
    dialog.appendChild(actions);
    document.body.appendChild(dialog);
    document.body.classList.add("auth-prompt-open");
    dialog.addEventListener("close", function () {
      document.body.classList.remove("auth-prompt-open");
    });
    dialog.showModal();
  }

  function applyState() {
    var session = read(SESSION_KEY, null);
    document.body.classList.remove("guest", "user", "admin");
    document.body.classList.add(session ? session.role : "guest");

    var currentPage = window.location.pathname.split("/").pop();
    if (!session && (currentPage === "" || currentPage === "index.html")) {
      showAuthPrompt();
    }

    var greeting = document.getElementById("greeting");
    if (greeting) {
      var firstName = session ? session.name.trim().split(/\s+/)[0] : "";
      greeting.textContent = session ? "Hello, " + firstName : "";
    }
  }

  function showError(id, message) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  function showFormError(form, message) {
    var alert = form.querySelector(".form-alert");
    if (alert) {
      alert.textContent = message;
      alert.hidden = false;
    }
  }

  function clearErrors(form) {
    var errors = form.querySelectorAll(".error-message");
    for (var i = 0; i < errors.length; i++) {
      errors[i].textContent = "";
      errors[i].hidden = true;
    }
  }

  var logoutLinks = document.querySelectorAll(".logout-link");
  for (var i = 0; i < logoutLinks.length; i++) {
    logoutLinks[i].addEventListener("click", function (event) {
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch (error) {
        console.error("Unable to log out.", error);
        event.preventDefault();
      }
    });
  }

  var signupForm = document.getElementById("signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(signupForm);

      var nameInput = document.getElementById("name");
      var emailInput = document.getElementById("email");
      var name = nameInput.value.trim();
      var usernameKey = name.replace(/\s+/g, " ").toLowerCase();
      var email = emailInput.value.trim().toLowerCase();
      var password = document.getElementById("password").value;
      var confirm = document.getElementById("confirm").value;
      var role = document.getElementById("role").value;
      var course = document.getElementById("course").value;
      var terms = document.getElementById("terms").checked;
      var valid = true;

      if (name === "") {
        showError("name-error", "Please enter your full name.");
        valid = false;
      }
      if (email === "" || !emailInput.validity.valid) {
        showError("email-error", "Please enter a valid email address.");
        valid = false;
      }
      if (password.length < 6) {
        showError("password-error", "Password must be at least 6 characters.");
        valid = false;
      }
      if (confirm === "") {
        showError("confirm-error", "Please confirm your password.");
        valid = false;
      } else if (confirm !== password) {
        showError("confirm-error", "Passwords do not match.");
        valid = false;
      }
      if (role !== "user" && role !== "admin") {
        showError("role-error", "Please choose a valid account type.");
        valid = false;
      }
      if (!terms) {
        showError("terms-error", "You must agree to the terms and conditions.");
        valid = false;
      }

      if (!valid) return;

      try {
        var users = read(USERS_KEY, []);
        if (!Array.isArray(users)) {
          throw new Error("Stored accounts are not in a valid format.");
        }

        var duplicateEmail = false;
        var duplicateUsername = false;
        for (var j = 0; j < users.length; j++) {
          if (typeof users[j].email === "string" && users[j].email.trim().toLowerCase() === email) {
            duplicateEmail = true;
          }
          if (typeof users[j].name === "string" &&
              users[j].name.trim().replace(/\s+/g, " ").toLowerCase() === usernameKey) {
            duplicateUsername = true;
          }
        }
        if (duplicateEmail) {
          showError("email-error", "This email is already registered.");
        }
        if (duplicateUsername) {
          showError("name-error", "This username is already in use. Please choose another full name.");
        }
        if (duplicateEmail || duplicateUsername) return;

        users.push({
          name: name,
          email: email,
          password: password,
          role: role,
          course: course,
          terms: terms
        });
        write(USERS_KEY, users);
        write(SESSION_KEY, { name: name, email: email, role: role });
        window.location.href = "index.html";
      } catch (error) {
        showFormError(signupForm, "Unable to create your account. Please try again.");
        console.error("Unable to create account.", error);
      }
    });
  }

  var loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(loginForm);

      var emailInput = document.getElementById("email");
      var email = emailInput.value.trim().toLowerCase();
      var password = document.getElementById("password").value;
      var role = document.getElementById("role").value;
      var valid = true;

      if (email === "" || !emailInput.validity.valid) {
        showError("email-error", "Please enter a valid email address.");
        valid = false;
      }
      if (password === "") {
        showError("password-error", "Please enter your password.");
        valid = false;
      }
      if (role !== "user" && role !== "admin") {
        showError("role-error", "Please choose a valid account type.");
        valid = false;
      }
      if (!valid) return;

      try {
        var users = read(USERS_KEY, []);
        if (!Array.isArray(users)) {
          throw new Error("Stored accounts are not in a valid format.");
        }
        var found = null;

        for (var j = 0; j < users.length; j++) {
          if (users[j].email === email && users[j].password === password && users[j].role === role) {
            found = users[j];
            break;
          }
        }

        if (!found) {
          showFormError(loginForm, "Incorrect email, password, or account type.");
          return;
        }

        write(SESSION_KEY, { name: found.name, email: found.email, role: found.role });
        window.location.href = "index.html";
      } catch (error) {
        showFormError(loginForm, "Unable to log in. Please try again.");
        console.error("Unable to log in.", error);
      }
    });
  }

  applyState();
})();