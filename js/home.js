(function () {
  var actions = document.getElementById('hero-actions');
  if (!actions) return;

  function readSession() {
    if (typeof getSession !== 'function') {
      console.warn('home.js: getSession() not found. Is auth.js loaded before home.js?');
      return null;
    }
    try {
      var session = getSession();
      if (session && (session.role === 'user' || session.role === 'admin')) {
        return session;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  var session = readSession();
  var role = session ? session.role : null;

  var buttons;
  if (role === 'user') {
    buttons = [
      { href: 'browse.html', text: 'Explore recipes', cls: 'btn btn-primary' },
      { href: 'favorites.html', text: 'My favorites', cls: 'btn btn-outline' }
    ];
  } else if (role === 'admin') {
    buttons = [
      { href: 'dashboard.html', text: 'Admin dashboard', cls: 'btn btn-primary' },
      { href: 'recipe-form.html', text: 'Add recipe', cls: 'btn btn-outline' }
    ];
  } else {
    buttons = [
      { href: 'login.html', text: 'Log in', cls: 'btn btn-primary' },
      { href: 'signup.html', text: 'Create an account', cls: 'btn btn-outline' }
    ];
  }

  actions.textContent = '';
  buttons.forEach(function (b) {
    var a = document.createElement('a');
    a.href = b.href;
    a.className = b.cls;
    a.textContent = b.text;
    actions.appendChild(a);
  });

  document.querySelectorAll('[data-role="user-only"]').forEach(function (el) {
    el.hidden = role === 'admin';
  });
})();