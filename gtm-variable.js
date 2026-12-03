// Paste into a Google Tag Manager "Custom JavaScript" variable named "Page URL - redacted".
// ES5 on purpose. Use it as page_location (and the same idea for page_referrer)
// in the Google tag's configuration settings.
function () {
  var deny = ['email','e-mail','mail','token','access_token','id_token','refresh_token','auth','code',
              'access_code','accesscode','otp','password','pwd','key','api_key','session','sid',
              'invite','invite_code','reset','signature','sig'];
  var emailRe = /[^\s@\/?&=]+@[^\s@\/?&=]+\.[a-z]{2,}/i;
  var loc = document.location;
  var q = loc.search.replace(/^\?/, '');
  if (!q) return loc.origin + loc.pathname;
  var out = [];
  var pairs = q.split('&');
  for (var i = 0; i < pairs.length; i++) {
    if (!pairs[i]) continue;
    var eq = pairs[i].indexOf('=');
    var k = eq < 0 ? pairs[i] : pairs[i].slice(0, eq);
    var v = eq < 0 ? '' : pairs[i].slice(eq + 1);
    var dk = k, dv = v;
    try { dk = decodeURIComponent(k.replace(/\+/g, ' ')); dv = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) {}
    var hide = deny.indexOf(dk.toLowerCase()) > -1 || emailRe.test(dv);
    out.push(k + '=' + (hide ? '(redacted)' : v));
  }
  return loc.origin + loc.pathname + '?' + out.join('&');
}
