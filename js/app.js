/* app.js — Hash router and screen management */
var App = (function() {
  'use strict';

  var screens = {};
  var currentScreen = null;

  function registerScreen(name, renderFn) {
    screens[name] = renderFn;
  }

  function navigate(hash) {
    window.location.hash = hash;
  }

  function parseRoute() {
    var hash = window.location.hash || '#/home';
    var parts = hash.replace('#/', '').split('/');
    return {
      screen: parts[0] || 'home',
      param: parts[1] || null
    };
  }

  function render() {
    var route = parseRoute();
    var screenName = route.screen;
    var param = route.param;

    var appEl = document.getElementById('app');
    if (!appEl) { return; }

    // Update active tab
    var tabs = document.querySelectorAll('.tab-item');
    tabs.forEach(function(tab) {
      var tabName = tab.getAttribute('data-tab');
      if (tabName === screenName) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    // Render screen
    if (screens[screenName]) {
      appEl.innerHTML = '';
      screens[screenName](appEl, param);
      currentScreen = screenName;
    } else {
      appEl.innerHTML = '<div class="card text-center mt-24"><p>Page not found.</p><a href="#/home" class="btn btn-primary mt-12">Go Home</a></div>';
    }

    // Scroll to top
    window.scrollTo(0, 0);

    // Refresh topbar stats
    State.refreshTopbar();
  }

  function init() {
    window.addEventListener('hashchange', render);

    if (!window.location.hash) {
      window.location.hash = '#/home';
    }

    render();
  }

  return {
    registerScreen: registerScreen,
    navigate: navigate,
    render: render,
    init: init
  };
})();
