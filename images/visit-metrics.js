(() => {
  const measurementId = document.currentScript.dataset.measurementId;
  const clarityId = document.currentScript.dataset.clarityId;
  const settings = document.getElementById('visit-settings');
  const notice = document.getElementById('visit-notice');
  const [accept, decline] = notice.querySelectorAll('button');
  const preference = 'visit-metrics-v2';
  const disableKey = 'ga-disable-' + measurementId;
  const cookiePrefix = 'site_metrics';
  let started = false;
  let clarityStarted = false;

  function startMeasurement() {
    window[disableKey] = false;
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }

    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: cookiePrefix,
      cookie_domain: location.hostname,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin + '/' : ''
    });

    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);

    // Keep query strings and fragments out of session recordings.
    if (!location.search && !location.hash) {
      clarityStarted = true;
      window.clarity = function () {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
      window.clarity('consentv2', {ad_Storage: 'denied', analytics_Storage: 'granted'});

      const clarityTag = document.createElement('script');
      clarityTag.async = true;
      clarityTag.referrerPolicy = 'no-referrer';
      clarityTag.src = 'https://www.clarity.ms/tag/' + clarityId;
      document.head.append(clarityTag);
    }
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(preference, choice);
    } catch {
      // A choice still applies to the current page when storage is unavailable.
    }
    notice.hidden = true;
    settings.focus({preventScroll: true});
  }

  settings.addEventListener('click', () => {
    notice.hidden = !notice.hidden;
    if (!notice.hidden) accept.focus();
  });
  accept.addEventListener('click', () => {
    saveChoice('granted');
    startMeasurement();
  });
  decline.addEventListener('click', () => {
    window[disableKey] = true;
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=', 1)[0].trim();
      if (!name.startsWith(cookiePrefix + '_')) continue;
      const expired = name + '=; Max-Age=0; Path=/';
      document.cookie = expired;
      document.cookie = expired + '; Domain=' + location.hostname;
    }
    saveChoice('denied');
    if (clarityStarted) {
      window.clarity('consentv2', {ad_Storage: 'denied', analytics_Storage: 'denied'});
      location.reload();
    }
  });

  let choice;
  try {
    choice = localStorage.getItem(preference);
  } catch {
    // Default to no measurement until the visitor makes a choice.
  }
  settings.hidden = false;
  if (choice === 'granted') startMeasurement();
  if (choice !== 'granted' && choice !== 'denied') notice.hidden = false;
})();
