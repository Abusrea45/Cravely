(function () {
  var nav = document.getElementById('navbar');
  if (!nav) return;

  function currentPage() {
    var name = window.location.pathname.split('/').pop();
    return name === '' ? 'index.html' : name;
  }

  function linksForRole(role) {
    var home = { href: 'index.html', text: 'Home' };
    if (role === 'user') {
      return [
        home,
        { href: 'browse.html', text: 'Browse recipes' },
        { href: 'favorites.html', text: 'My favorites' }
      ];
    }
    if (role === 'admin') {
      return [
        home,
        { href: 'dashboard.html', text: 'Admin dashboard' },
        { href: 'recipe-form.html', text: 'Add recipe' }
      ];
    }
    return [
      home,
      { href: 'login.html', text: 'Log in' },
      { href: 'signup.html', text: 'Sign up', button: true }
    ];
  }

  function addLink(list, item, page) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.text;
    if (item.button) a.className = 'btn btn-primary';
    if (item.href === page) a.setAttribute('aria-current', 'page');
    li.appendChild(a);
    list.appendChild(li);
    return a;
  }

  function logout(event) {
    event.preventDefault();
    clearSession();
    window.location.href = 'login.html';
  }

  function render() {
    var session = getSession();
    var role = session ? session.role : null;
    var page = currentPage();

    var list = document.createElement('ul');
    list.className = 'nav-links';

    linksForRole(role).forEach(function (item) {
      addLink(list, item, page);
    });

    if (session) {
      var userItem = document.createElement('li');
      var name = document.createElement('span');
      name.className = 'nav-user';
      name.textContent = session.username;
      userItem.appendChild(name);
      list.appendChild(userItem);

      var logoutLink = addLink(list, { href: 'login.html', text: 'Log out' }, page);
      logoutLink.className = 'nav-logout';
      logoutLink.removeAttribute('aria-current');
      logoutLink.addEventListener('click', logout);
    }

    nav.textContent = '';
    nav.appendChild(list);
  }

  render();
})();