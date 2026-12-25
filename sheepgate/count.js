// Fixed labels only. Never send the page URL, arbitrary tags or referrer.
(() => {
  const landing = document.querySelector('[data-sheep-landing]');
  const sourceTag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
  const social = ['instagram', 'facebook', 'tiktok', 'youtube'];
  const source = social.includes(sourceTag) ? sourceTag :
    (!landing || sourceTag === 'cyfertek' ? 'cyfertek' : 'untagged');

  // Retain the channel when arriving via the corporate homepage.
  if (!landing) {
    for (const link of document.querySelectorAll('.home-sheepgate a[href="/sheepgate/"]')) {
      link.search = '?utm_source=' + source;
    }
  }

  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  function count(event) {
    fetch('https://sheepgate-counts.manolis-ace.workers.dev/' + source + '/' + event, {
      method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer'
    }).catch(() => {});
  }

  if (landing && location.hash !== '#support') {
    if (document.visibilityState === 'visible') count('visit');
    else document.addEventListener('visibilitychange', function visible() {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', visible);
      count('visit');
    });
  }
  for (const link of document.querySelectorAll('a[data-sheep-store]')) {
    function record(event) {
      if (event.isTrusted && !event.defaultPrevented && event.button < 2) {
        count((landing ? '' : 'home_') + link.dataset.sheepStore);
      }
    }
    link.addEventListener('click', record);
    link.addEventListener('auxclick', record);
  }
})();
