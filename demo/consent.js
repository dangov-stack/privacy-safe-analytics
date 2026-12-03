// consent.js: a tiny, dependency-free cookie banner that only REPORTS the choice.
//
// It never calls gtag('consent', ...) itself. It pushes one dataLayer event,
// "consent_choice", with the visitor's choices. In Google Tag Manager, a consent
// template tag (using the consent APIs) listens for that event and calls
// updateConsentState. The defaults are set earlier, on Consent Initialization.
// That keeps all consent logic in one audited place.
(function () {
  var KEY = 'consent_choice_v1';
  var COOKIE_DOMAIN = window.CONSENT_COOKIE_DOMAIN || '';   // e.g. ".example.com" to share with app.example.com
  window.dataLayer = window.dataLayer || [];

  function read() {
    var m = document.cookie.match(new RegExp('(?:^|; )' + KEY + '=([^;]*)'));
    try { return m ? JSON.parse(decodeURIComponent(m[1])) : null; } catch (e) { return null; }
  }
  function save(choice) {
    var v = encodeURIComponent(JSON.stringify(choice));
    document.cookie = KEY + '=' + v + '; path=/; max-age=' + 60 * 60 * 24 * 180 + '; SameSite=Lax' +
      (COOKIE_DOMAIN ? '; domain=' + COOKIE_DOMAIN : '') + (location.protocol === 'https:' ? '; Secure' : '');
  }
  function push(choice, source) {
    window.dataLayer.push({
      event: 'consent_choice',
      consent_source: source,                       // "stored" or "banner"
      analytics_storage: choice.analytics ? 'granted' : 'denied',
      ad_storage: choice.ads ? 'granted' : 'denied',
      ad_user_data: choice.ads ? 'granted' : 'denied',
      ad_personalization: choice.ads ? 'granted' : 'denied',
      visitor_identification: choice.identify ? 'granted' : 'denied'
    });
  }
  function decide(choice) { save(choice); push(choice, 'banner'); hide(); }
  function hide() { var b = document.getElementById('cc-banner'); if (b) b.remove(); }

  function show() {
    var el = document.createElement('div');
    el.id = 'cc-banner';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Cookie settings');
    el.innerHTML =
      '<p><strong>Cookies</strong>: we use cookies to see how the site is used and, if you agree, to measure our ads. ' +
      'Nothing beyond what the site needs runs until you choose.</p>' +
      '<label><input type="checkbox" id="cc-analytics"> Analytics</label> ' +
      '<label><input type="checkbox" id="cc-ads"> Advertising</label> ' +
      '<label><input type="checkbox" id="cc-identify"> Visitor identification</label>' +
      '<div class="cc-buttons"><button id="cc-reject">Reject all</button> ' +
      '<button id="cc-save">Save choices</button> <button id="cc-accept">Accept all</button></div>';
    document.body.appendChild(el);
    document.getElementById('cc-reject').onclick = function () { decide({ analytics: false, ads: false, identify: false }); };
    document.getElementById('cc-accept').onclick = function () { decide({ analytics: true, ads: true, identify: true }); };
    document.getElementById('cc-save').onclick = function () {
      decide({
        analytics: document.getElementById('cc-analytics').checked,
        ads: document.getElementById('cc-ads').checked,
        identify: document.getElementById('cc-identify').checked
      });
    };
  }

  window.openCookieSettings = function () { hide(); show(); };
  var stored = read();
  if (stored) push(stored, 'stored');
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
