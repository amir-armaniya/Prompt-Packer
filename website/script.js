/* ============================================================
   Prompt Packer MCP — Landing page interactions
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Year stamp ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky nav shadow on scroll ---------- */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    // Close menu when a link is tapped
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll(
    '.feature, .step, .template, .plan, .faq__item, .compare__col, .section__head, .install__col'
  );
  revealTargets.forEach(function (el) { el.classList.add('reveal'); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Copy-to-clipboard ---------- */
  function copyText(text, btn) {
    var done = function () {
      if (!btn) return;
      var original = btn.textContent;
      btn.textContent = 'Copied!';
      btn.classList.add('is-copied');
      setTimeout(function () {
        btn.textContent = original;
        btn.classList.remove('is-copied');
      }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy'), btn); });
  });

  /* ---------- Install tabs + config snippets ---------- */
  var configs = {
    claude: {
      path: '~/.claude/settings.json',
      code: '{\n  "mcpServers": {\n    "prompt-packer": {\n      "command": "prompt-packer-mcp",\n      "env": {\n        "PROMPT_PACKER_API_KEY": "pp_start_xxxxx"\n      }\n    }\n  }\n}'
    },
    cline: {
      path: '.vscode/settings.json',
      code: '{\n  "cline.mcpServers": {\n    "prompt-packer": {\n      "command": "prompt-packer-mcp",\n      "env": {\n        "PROMPT_PACKER_API_KEY": "pp_start_xxxxx"\n      }\n    }\n  }\n}'
    },
    cursor: {
      path: 'Cursor MCP settings',
      code: '{\n  "mcpServers": {\n    "prompt-packer": {\n      "command": "prompt-packer-mcp",\n      "env": {\n        "PROMPT_PACKER_API_KEY": "pp_start_xxxxx"\n      }\n    }\n  }\n}'
    },
    mimo: {
      path: '~/.mimocode/settings.json',
      code: '{\n  "mcpServers": {\n    "prompt-packer": {\n      "command": "prompt-packer-mcp",\n      "env": {\n        "PROMPT_PACKER_API_KEY": "pp_start_xxxxx"\n      }\n    }\n  }\n}'
    }
  };

  var tabs = document.querySelectorAll('.install__tab');
  var configPath = document.getElementById('configPath');
  var configCode = document.getElementById('configCode');
  var configCopyBtn = document.querySelector('[data-copy-config]');

  function setTab(key) {
    var cfg = configs[key];
    if (!cfg) return;
    tabs.forEach(function (t) {
      var active = t.getAttribute('data-tab') === key;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    if (configPath) configPath.textContent = cfg.path;
    if (configCode) configCode.textContent = cfg.code;
    if (configCopyBtn) configCopyBtn.setAttribute('data-copy', cfg.code);
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { setTab(t.getAttribute('data-tab')); });
  });
  setTab('claude');

  // Config copy button (delegated, since data-copy mutates)
  if (configCopyBtn) {
    configCopyBtn.addEventListener('click', function () {
      copyText(configCopyBtn.getAttribute('data-copy') || '', configCopyBtn);
    });
  }

  /* ---------- Hero typing demo ---------- */
  var inputEl = document.getElementById('demoInput');
  var outputEl = document.getElementById('demoOutput');

  var PHRASES = [
    'write a login function',
    'add pagination to my API',
    'refactor this React component'
  ];

  // The optimized output for each phrase (with light syntax highlighting)
  var OUTPUTS = [
    '\u001bYou are a senior software architect.\n' +
    'Generate a production-ready login function:\n\n' +
    '\u2022 Input validation & sanitization\n' +
    '\u2022 bcrypt password hashing\n' +
    '\u2022 JWT token generation & refresh\n' +
    '\u2022 Rate limiting & brute-force defense\n' +
    '\u2022 SQL injection prevention\n' +
    '\u2022 Unit + integration tests\n' +
    '\u2022 Comprehensive error handling',
    '\u001bYou are a backend architect.\n' +
    'Implement cursor-based pagination:\n\n' +
    '\u2022 Offset vs cursor trade-off analysis\n' +
    '\u2022 Stable ordering & edge cases\n' +
    '\u2022 hasNext / totalCount semantics\n' +
    '\u2022 N+1 query prevention\n' +
    '\u2022 Indexed query plans\n' +
    '\u2022 Tests for boundary conditions',
    '\u001bYou are a senior frontend engineer.\n' +
    'Refactor this component for:\n\n' +
    '\u2022 Single responsibility & reuse\n' +
    '\u2022 Memoization & render performance\n' +
    '\u2022 Prop drilling eliminated\n' +
    '\u2022 Accessibility (ARIA, keyboard)\n' +
    '\u2022 Strict TypeScript types\n' +
    '\u2022 No behavior changes'
  ];

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function renderOutput(text) {
    // First line (after marker) is the "key" line; bullets get the fn color
    var html = escapeHtml(text).replace(/\u001b([^\n]*)/, '<span class="hl-key">$1</span>');
    html = html.replace(/\u2022([^\n]*)/g, '<span class="hl-fn">\u2022</span>$1');
    return html;
  }

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (inputEl && outputEl && !prefersReduced) {
    var phraseIndex = 0;
    var timer = null;

    function clearLater(fn, ms) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(fn, ms);
    }

    function typePhrase(phrase, done) {
      var i = 0;
      inputEl.innerHTML = '<span class="cursor">\u258b</span>';
      (function step() {
        i++;
        inputEl.innerHTML = escapeHtml(phrase.slice(0, i)) + '<span class="cursor">\u258b</span>';
        if (i < phrase.length) {
          timer = setTimeout(step, 55 + Math.random() * 45);
        } else {
          clearLater(done, 700);
        }
      })();
    }

    function typeOutput(text, done) {
      outputEl.innerHTML = '';
      var i = 0;
      (function step() {
        i += 3;
        outputEl.innerHTML = renderOutput(text.slice(0, i)) + '<span class="hl-dim">\u258b</span>';
        if (i < text.length) {
          timer = setTimeout(step, 18);
        } else {
          outputEl.innerHTML = renderOutput(text);
          clearLater(done, 2600);
        }
      })();
    }

    function resetOutput(done) {
      var n = 6;
      (function step() {
        n--;
        if (n <= 0) { outputEl.innerHTML = ''; clearLater(done, 250); return; }
        timer = setTimeout(step, 30);
      })();
    }

    function cycle() {
      var phrase = PHRASES[phraseIndex];
      var output = OUTPUTS[phraseIndex];
      typePhrase(phrase, function () {
        typeOutput(output, function () {
          resetOutput(function () {
            phraseIndex = (phraseIndex + 1) % PHRASES.length;
            cycle();
          });
        });
      });
    }

    // Start once the hero is visible (or immediately if already)
    if ('IntersectionObserver' in window) {
      var heroIo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          heroIo.disconnect();
          cycle();
        }
      }, { threshold: 0.3 });
      heroIo.observe(document.querySelector('.hero'));
    } else {
      cycle();
    }
  } else if (inputEl && outputEl) {
    // Reduced motion: show a static filled state
    inputEl.textContent = PHRASES[0];
    outputEl.innerHTML = renderOutput(OUTPUTS[0]);
  }

  /* ---------- Smooth-scroll offset for sticky nav ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
})();
