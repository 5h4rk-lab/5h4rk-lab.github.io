// 404 interactive terminal — progressive enhancement over the static card.
// Dry by design: real commands, no theatrics.
(function () {
  var host = document.querySelector('[data-terminal]');
  if (!host) return;

  var out = host.querySelector('[data-term-out]');
  var input = host.querySelector('[data-term-input]');
  if (!out || !input) return;

  var COMMANDS = {
    help: function () {
      return [
        'available commands:',
        '  whoami      who runs this site',
        '  ls          what exists here',
        '  projects    open /projects/',
        '  writing     open /writing/',
        '  resume      download the resume PDF',
        '  contact     open /contact/',
        '  clear       clear the screen',
      ].join('\n');
    },
    whoami: function () {
      return 'Go Charan Kilaru — security engineer. Web/API security, source code review, DevSecOps. This 404 is the only broken thing I ship on purpose.';
    },
    ls: function () {
      return 'projects/  writing/  about/  resume/  contact/  index.html';
    },
    pwd: function () {
      return location.pathname;
    },
    projects: function () { location.href = '/projects/'; return 'opening /projects/ ...'; },
    writing: function () { location.href = '/writing/'; return 'opening /writing/ ...'; },
    about: function () { location.href = '/about/'; return 'opening /about/ ...'; },
    contact: function () { location.href = '/contact/'; return 'opening /contact/ ...'; },
    resume: function () { location.href = '/resume.pdf'; return 'fetching resume.pdf ...'; },
    home: function () { location.href = '/'; return 'opening / ...'; },
    exit: function () { location.href = '/'; return 'goodbye.'; },
    clear: function () { out.textContent = ''; return null; },
    sudo: function () { return 'nice try. permission denied — and logged, obviously.'; },
    cat: function (args) {
      if (args[0] === 'flag.txt') return 'flag{if_you_email_me_this_string_i_will_reply_first}';
      return 'cat: ' + (args[0] || '') + ': no such file';
    },
  };

  function print(line, cls) {
    var el = document.createElement('div');
    if (cls) el.className = cls;
    el.textContent = line;
    out.appendChild(el);
    out.scrollTop = out.scrollHeight;
  }

  function run(raw) {
    var parts = raw.trim().split(/\s+/);
    var cmd = (parts.shift() || '').toLowerCase();
    print('$ ' + raw, 't-dim');
    if (!cmd) return;
    var fn = COMMANDS[cmd];
    if (!fn) {
      print(cmd + ': command not found — try `help`');
      return;
    }
    var res = fn(parts);
    if (res) print(res);
  }

  var history = [];
  var hi = 0;

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var v = input.value;
      if (v.trim()) { history.push(v); }
      hi = history.length;
      input.value = '';
      run(v);
    } else if (e.key === 'ArrowUp') {
      if (hi > 0) { hi--; input.value = history[hi] || ''; e.preventDefault(); }
    } else if (e.key === 'ArrowDown') {
      if (hi < history.length) { hi++; input.value = history[hi] || ''; e.preventDefault(); }
    }
  });

  // Clicking anywhere on the card focuses the prompt.
  host.addEventListener('click', function () { input.focus(); });

  var staticPre = document.querySelector('[data-term-static]');
  if (staticPre) staticPre.hidden = true;
  host.hidden = false;
  print('page not found. this shell, however, works. type `help`.');
})();
