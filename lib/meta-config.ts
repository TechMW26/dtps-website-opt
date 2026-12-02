// Single destination for browser tracking and any future approved CAPI setup.
export const META_PIXEL_ID = '39186114291032857';

/**
 * Inert `fbq` queue stub. Installed unconditionally on the client so that
 * `trackEvent` calls can buffer before `fbevents.js` arrives; it makes no
 * network request and sets no cookie. The actual loader + init run only after
 * consent — see `META_PIXEL_BOOTSTRAP` and `components/ConsentGatedTags.tsx`.
 */
export const META_PIXEL_QUEUE_STUB = `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[]}(window)`;

/**
 * Loader + init, consent-gated. Fetches `fbevents.js` and initialises the
 * pixel so buffered events are delivered, but does NOT fire the initial
 * PageView itself: that is left to `PixelTracker` once consent is resolved.
 */
export const META_PIXEL_BOOTSTRAP = `
!function(w,d){
  if(!w.fbq){${META_PIXEL_QUEUE_STUB}}
  var q=w.fbq,pending=[];
  if(w.__dtpsMetaPixelId!=='${META_PIXEL_ID}'){
    if(!q.callMethod&&Array.isArray(q.queue))pending=q.queue.splice(0).filter(function(a){return a[0]!=='consent';});
    q('set','autoConfig',false,'${META_PIXEL_ID}');
    q('init','${META_PIXEL_ID}');
    w.__dtpsMetaPixelId='${META_PIXEL_ID}';
  }
  q('consent','grant');
  if(pending.length)q.queue.push.apply(q.queue,pending);
  var src='https://connect.facebook.net/en_US/fbevents.js';
  if(q.callMethod||(d.querySelector&&d.querySelector('script[src="'+src+'"]')))return;
  var t=d.createElement('script');t.id='meta-pixel-library';t.async=true;t.src=src;
  t.onerror=function(){t.remove();};
  var s=d.getElementsByTagName('script')[0];
  if(s&&s.parentNode)s.parentNode.insertBefore(t,s);else d.head.appendChild(t);
}(window,document);
`;
