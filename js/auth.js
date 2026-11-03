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

  function showAuthPrompt(messageText, requireAuthentication) {
    var dialog = document.createElement("dialog");
    dialog.className = "auth-prompt";
    dialog.setAttribute("aria-labelledby", "auth-prompt-title");

    var heading = document.createElement("h2");
    heading.id = "auth-prompt-title";
    heading.textContent = "Welcome to Cravely";

    var message = document.createElement("p");
    message.textContent = messageText || "Log in or create an account to explore delicious recipes.";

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
    if (requireAuthentication) {
      dialog.addEventListener("cancel", function (event) {
        event.preventDefault();
      });
    }
    dialog.addEventListener("close", function () {
      document.body.classList.remove("auth-prompt-open");
    });
    dialog.showModal();
  }

  function applyState() {
    var session = read(SESSION_KEY, null);
    var currentPage = window.location.pathname.split("/").pop();
    var adminPages = ["dashboard.html", "recipe-form.html"];
    if (adminPages.indexOf(currentPage) !== -1 && (!session || session.role !== "admin")) {
      window.location.replace("login.html");
      return;
    }

    var isAuthenticated = !!session && (session.role === "user" || session.role === "admin");
    document.body.classList.remove("guest", "user", "admin");
    document.body.classList.add(isAuthenticated ? session.role : "guest");

    var getStartedLink = document.getElementById("get-started-link");
    if (getStartedLink && isAuthenticated) {
      getStartedLink.href = "browse.html";
      getStartedLink.textContent = "Browse recipes";
    }

    if (!isAuthenticated && currentPage === "browse.html") {
      document.body.classList.add("auth-required");
      showAuthPrompt("Please log in or sign up to browse recipes.", true);
    } else if (!isAuthenticated && (currentPage === "" || currentPage === "index.html")) {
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
    var alert = form.querySelector(".form-status.error-message");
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

  var signupForm = document.querySelector('[data-auth-form="signup"]');
  if (signupForm) {
    var signupRole = signupForm.elements.namedItem("role");
    var adminInviteGroup = document.getElementById("admin-invite-group");
    var adminInviteCode = signupForm.elements.namedItem("admin-invite-code");
    function updateAdminInvite() {
      var isAdmin = signupRole.value === "admin";
      adminInviteGroup.hidden = !isAdmin;
      adminInviteCode.required = isAdmin;
    }

    signupRole.addEventListener("change", updateAdminInvite);
    updateAdminInvite();

    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(signupForm);

      var nameInput = signupForm.elements.namedItem("full-name");
      var emailInput = signupForm.elements.namedItem("email");
      var name = nameInput.value.trim();
      var usernameKey = name.replace(/\s+/g, " ").toLowerCase();
      var email = emailInput.value.trim().toLowerCase();
      var password = signupForm.elements.namedItem("password").value;
      var confirm = signupForm.elements.namedItem("confirm-password").value;
      var role = signupRole.value;
      var terms = signupForm.elements.namedItem("terms").checked;
      var valid = true;

      if (name === "") {
        showFormError(signupForm, "Please enter your full name.");
        valid = false;
      }
      if (email === "" || !emailInput.validity.valid) {
        showFormError(signupForm, "Please enter a valid email address.");
        valid = false;
      }
      if (password.length < 6) {
        showError("password-error", "Password must be at least 6 characters.");
        valid = false;
      }
      if (confirm === "") {
        showError("password-error", "Please confirm your password.");
        valid = false;
      } else if (confirm !== password) {
        showError("password-error", "Passwords do not match.");
        valid = false;
      }
      if (role !== "user" && role !== "admin") {
        showFormError(signupForm, "Please choose a valid account type.");
        valid = false;
      }
      if (role === "admin" && adminInviteCode.value.trim() === "") {
        showFormError(signupForm, "Please enter your admin invitation code.");
        valid = false;
      }
      if (!terms) {
        showFormError(signupForm, "You must agree to the terms and conditions.");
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
          showFormError(signupForm, "This email is already registered.");
        }
        if (duplicateUsername) {
          showFormError(signupForm, "This username is already in use. Please choose another full name.");
        }
        if (duplicateEmail || duplicateUsername) return;

        users.push({
          name: name,
          email: email,
          password: password,
          role: role,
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

  var loginForm = document.querySelector('[data-auth-form="login"]');
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors(loginForm);

      var emailInput = loginForm.elements.namedItem("email");
      var email = emailInput.value.trim().toLowerCase();
      var password = loginForm.elements.namedItem("password").value;
      var role = loginForm.elements.namedItem("role").value;
      var valid = true;

      if (email === "" || !emailInput.validity.valid) {
        showFormError(loginForm, "Please enter a valid email address.");
        valid = false;
      }
      if (password === "") {
        showFormError(loginForm, "Please enter your password.");
        valid = false;
      }
      if (role !== "user" && role !== "admin") {
        showFormError(loginForm, "Please choose a valid account type.");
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