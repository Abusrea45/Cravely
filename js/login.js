(function () {
  var form = document.getElementById('login-form');
  var usernameField = document.getElementById('login-username');
  var passwordField = document.getElementById('login-password');
  var message = document.getElementById('auth-message');
  var loginAttempted = false;
  var credentialCheck = 0;
  var invalidCredentialsMessage = 'Invalid username or password';

  function showMessage(text, type) {
    message.textContent = text;
    message.className = 'auth-message ' + type;
    message.style.display = 'block';
  }

  function checkUsername() {
    usernameField.setCustomValidity(
      usernameField.value.trim() ? '' : 'Please enter a value that is not only spaces.'
    );
  }

  async function validateCredentials() {
    var checkId = ++credentialCheck;
    usernameField.setCustomValidity('');
    passwordField.setCustomValidity('');
    checkUsername();
    if (!usernameField.value.trim() || !passwordField.value) return null;

    var username = usernameField.value.trim().toLowerCase();
    var user = find('users', function (candidate) {
      return String(candidate.username).toLowerCase() === username;
    })[0];
    var suppliedHash = await hashPassword(passwordField.value);
    if (checkId !== credentialCheck) return null;

    if (!user || suppliedHash !== (user.password || user.passwordHash)) {
      usernameField.setCustomValidity(invalidCredentialsMessage);
      passwordField.setCustomValidity(invalidCredentialsMessage);
      return null;
    }
    return user;
  }

  function handleCredentialChange() {
    checkUsername();
    if (loginAttempted) {
      validateCredentials().then(function (user) {
        if (user) {
          message.textContent = '';
          message.style.display = 'none';
        }
      }).catch(function (error) {
        showMessage(error.message || 'Unable to verify your login. Please try again.', 'error');
      });
    } else {
      passwordField.setCustomValidity('');
    }
  }

  [usernameField, passwordField].forEach(function (field) {
    field.addEventListener('input', handleCredentialChange);
    field.addEventListener('change', handleCredentialChange);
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
    loginAttempted = true;
    checkUsername();
    if (!form.reportValidity()) return;

    try {
      var user = await validateCredentials();
      if (!user) {
        showMessage(invalidCredentialsMessage, 'error');
        form.reportValidity();
        return;
      }

      setSession(user);
      window.location.replace(getHomeForRole(user.role));
    } catch (error) {
      showMessage(error.message || 'Unable to log in. Please try again.', 'error');
    }
  });
})();
