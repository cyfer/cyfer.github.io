(() => {
  // Retain direct links when scripts are disabled or tracking is declined.
  if (location.origin !== 'https://cyfertek.com' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  for (const link of document.querySelectorAll('a[data-transcribee]')) {
    const destination = link.dataset.transcribee;
    if (destination === 'android' || destination === 'ios') {
      // Keep the selected store even on desktop or the opposite mobile OS.
      const params = new URLSearchParams({
        campaign: 'cyfertek_com',
        adgroup: 'homepage',
        creative: 'card_' + destination,
        fallback: link.href,
        redirect_macos: link.href,
        [destination === 'ios' ? 'redirect_android' : 'redirect_ios']: link.href,
      });
      link.href = 'https://app.adjust.com/271r4iw0?' + params;
    } else if (destination === 'artwork' || destination === 'learn_more') {
      link.search = new URLSearchParams({
        utm_source: 'cyfertek', utm_medium: 'referral',
        utm_campaign: 'cyfertek_com', utm_content: destination,
      }).toString();
    }

    function record(event) {
      if (!event.isTrusted || event.defaultPrevented ||
          event.button !== (event.type === 'auxclick' ? 1 : 0)) return;
      fetch('https://transcribee-cyfertek-counts.manolis-ace.workers.dev/' + destination, {
        method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer',
      }).catch(() => {});
    }
    link.addEventListener('click', record);
    link.addEventListener('auxclick', record);
  }
})();
