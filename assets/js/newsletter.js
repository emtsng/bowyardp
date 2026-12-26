/* Bowyard Partners: newsletter sign-up.
   Saves {firstName, lastName, email, consent, source, createdAt, status} to Firestore collection
   "newsletter_subscribers" (document id = lower-cased email) through the REST API,
   so no Firebase library has to load on public pages. Needs the security rule
   documented in portal/app.js. If saving fails, the visitor is offered an email fallback. */
(function () {
  'use strict';
  var PROJECT = 'bowyard-portal';
  var KEY = 'AIzaSyCwg-hqLys643Sh2vbeMmfnYushNrR2Q2Q'; // public web key, same as the portal
  var COLLECTION = 'newsletter_subscribers';
  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  var forms = document.querySelectorAll('.bp-nl-form');
  for (var i = 0; i < forms.length; i++) wire(forms[i]);

  function wire(form) {
    var email = form.querySelector('input[type="email"]');
    var first = form.querySelector('input[name="firstName"]');
    var last = form.querySelector('input[name="lastName"]');
    var consent = form.querySelector('input[name="consent"]');
    var trap = form.querySelector('.bp-nl-hp');
    var button = form.querySelector('button[type="submit"]');
    var msg = form.querySelector('.bp-nl-msg');

    function say(text, kind, html) {
      msg.className = 'bp-nl-msg' + (kind ? ' is-' + kind : '');
      if (html) msg.innerHTML = text; else msg.textContent = text;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (trap && trap.value) { say('Thank you. You are subscribed.', 'ok'); form.reset(); return; } // bot
      var fn = first ? first.value.replace(/\s+/g, ' ').trim() : '';
      var ln = last ? last.value.replace(/\s+/g, ' ').trim() : '';
      if (first && !fn) { say('Please enter your first name.', 'error'); first.focus(); return; }
      if (last && !ln) { say('Please enter your last name.', 'error'); last.focus(); return; }
      var value = (email.value || '').trim().toLowerCase();
      if (!EMAIL_RE.test(value) || value.length > 254 || value.indexOf('/') !== -1) {
        say('Please enter a valid email address.', 'error'); email.focus(); return;
      }
      if (consent && !consent.checked) { say('Please tick the box to confirm you agree to receive our emails.', 'error'); consent.focus(); return; }

      button.disabled = true; say('Subscribing…');
      var url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/' + COLLECTION +
        '?documentId=' + encodeURIComponent(value) + '&key=' + KEY;
      var body = { fields: {
        firstName: { stringValue: fn.slice(0, 60) },
        lastName: { stringValue: ln.slice(0, 60) },
        email: { stringValue: value },
        consent: { booleanValue: true },
        source: { stringValue: location.pathname.split('/').pop() || 'index.html' },
        createdAt: { timestampValue: new Date().toISOString() },
        status: { stringValue: 'subscribed' }
      } };

      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) {
          if (r.ok) { say('Thank you, you are subscribed.', 'ok'); form.reset(); return; }
          if (r.status === 409) { say('You are already subscribed.', 'ok'); form.reset(); return; }
          throw new Error('status ' + r.status);
        })
        .catch(function () {
          var mail = 'mailto:info@bowyardpartners.com?subject=' + encodeURIComponent('Subscribe to Bowyard Insights') +
            '&body=' + encodeURIComponent('Please add ' + (fn + ' ' + ln).trim() + ' (' + value + ')' + ' to the Bowyard Insights mailing list.');
          say('Could not subscribe just now. <a href="' + mail + '">Subscribe by email</a>.', 'error', true);
        })
        .then(function () { button.disabled = false; });
    });
  }
})();
