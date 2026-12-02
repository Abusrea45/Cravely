(function () {
  var form = document.getElementById('signup-form');
  var usernameField = document.getElementById('signup-username');
  var emailField = document.getElementById('signup-email');
  var passwordField = document.getElementById('signup-password');
  var confirmField = document.getElementById('signup-confirm');
  var message = document.getElementById('auth-message');

  function showMessage(text, type) {
    message.textContent = text;
    message.className = 'auth-message ' + type;
    message.style.display = 'block';
  }

  function checkText(field) {
    field.setCustomValidity(field.value.trim() ? '' : 'Please enter a value that is not only spaces.');
  }

  function checkUsername() {
    checkText(usernameField);
    if (usernameField.value.trim()) {
      var value = usernameField.value.trim().toLowerCase();
      var exists = find('users', function (user) {
        return String(user.username).toLowerCase() === value;
      });
      usernameField.setCustomValidity(exists.length ? 'That username is already in use.' : '');
    }
  }

  function checkEmail() {
    checkText(emailField);
    if (emailField.value.trim()) {
      var value = emailField.value.trim().toLowerCase();
      var exists = find('users', function (user) {
        return String(user.email).toLowerCase() === value;
      });
      emailField.setCustomValidity(exists.length ? 'An account with this email already exists.' : '');
    }
  }

  function checkPasswords() {
    confirmField.setCustomValidity(
      confirmField.value && confirmField.value !== passwordField.value
        ? 'Passwords do not match.'
        : ''
    );
  }

  [usernameField, emailField].forEach(function (field) {
    field.addEventListener('input', function () {
      if (field === usernameField) checkUsername();
      else checkEmail();
    });
    field.addEventListener('change', function () {
      if (field === usernameField) checkUsername();
      else checkEmail();
    });
  });
  [passwordField, confirmField].forEach(function (field) {
    field.addEventListener('input', checkPasswords);
    field.addEventListener('change', checkPasswords);
  });

  document.querySelectorAll('.toggle-password').forEach(function (button) {
    button.addEventListener('click', function () {
      var input = document.getElementById(button.dataset.target);
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.textContent = show ? 'Hide' : 'Show';
    });
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    checkUsername();
    checkEmail();
    checkPasswords();
    if (!form.reportValidity()) return;

    try {
      var passwordHash = await hashPassword(passwordField.value);
      var user = insert('users', {
        username: usernameField.value.trim(),
        email: emailField.value.trim(),
        password: passwordHash,
        role: document.getElementById('signup-role').value
      });
      if (!user) {
        showMessage('Your account could not be saved. Please try again.', 'error');
        return;
      }
      showMessage('Account created successfully. You can now log in.', 'success');
      window.setTimeout(function () { window.location.href = 'login.html'; }, 1000);
    } catch (error) {
      showMessage(error.message || 'Your account could not be created.', 'error');
    }
  });
})();
