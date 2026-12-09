import { site } from '@/content/home'

// Plain HTML, so it covers the page from the first paint. Hidden without JavaScript.
// The scene fills the ring as each part arrives (scene/engine.js). If it never answers, a button offers the plain page.
const ESCAPE = `setTimeout(function(){var b=document.getElementById('lskip'),l=document.getElementById('loader');if(b&&l&&!l.hidden&&!l.classList.contains('done')){b.hidden=false;b.onclick=function(){var h=document.querySelector('.home');h&&h.classList.add('nogl');l.classList.add('done');l.hidden=true}}},20000);`

export default function Loader() {
  return (
    <>
      <div id="loader">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle className="track" cx="50" cy="50" r="46" />
          <circle className="bar" cx="50" cy="50" r="46" pathLength={1} transform="rotate(-90 50 50)" />
          <circle cx="50" cy="50" r="39" />
          <path className="star" pathLength={1} d="M50 15.5L65 81.5L22.8 28.6L83.8 58L16.2 58L77.2 28.6L35 81.5Z" />
          <path className="code" d="M47.2 45.5L43.6 50L47.2 54.5M52.8 45.5L56.4 50L52.8 54.5" />
        </svg>
        <p className="word">{site.mark}</p>
        <p className="msg" aria-hidden="true"><span id="lmsg">Waking the figure</span> <span id="pct">0%</span></p>
        <div id="lbar" role="progressbar" aria-label="Loading the 3D scene" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} />
        <button type="button" id="lskip" hidden>Show the page without 3D</button>
      </div>
      <noscript><style>{'#loader{display:none}.home #track{height:0}html{overflow:visible!important}'}</style></noscript>
      <script dangerouslySetInnerHTML={{ __html: ESCAPE }} />
    </>
  )
}
