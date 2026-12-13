const list = document.querySelector('ol');
const entries = Array.from(list.querySelectorAll('.entry'));
const video = document.querySelector('video');
const viewer = document.getElementById('viewer');
const title = document.getElementById('title');
const message = document.getElementById('message');
const download = document.getElementById('download');
const copy = document.getElementById('copy');
const copyText = copy.querySelector('span');
const address = document.getElementById('address');
const pageTitle = document.title;
const order = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
entries.sort((a,b) => order.compare(a.dataset.id.split('/').pop(), b.dataset.id.split('/').pop()));
let selected;
let resetText;

function citation(entry) {
  return '#' + encodeURIComponent(entry.dataset.id);
}

function selectVideo(entry) {
  if (selected === entry) return;
  video.pause();
  if (selected) selected.removeAttribute('aria-current');
  selected = entry;
  entry.setAttribute('aria-current', 'true');
  title.textContent = entry.querySelector('.name').textContent;
  document.title = title.textContent + ' · ' + pageTitle;
  download.href = entry.href;
  message.hidden = address.hidden = true;
  copyText.textContent = 'Copy link';
  video.src = entry.href;
  viewer.hidden = false;
}

function fromAddress() {
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
  selectVideo(entries.find(a => a.dataset.id === id) || entries[0]);
}

for (const entry of entries) {
  list.append(entry.parentElement);
  entry.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const hash = citation(entry);
    if (location.hash !== hash) history.pushState(null, '', hash);
    selectVideo(entry);
    if (matchMedia('(max-width:800px)').matches) viewer.scrollIntoView({block:'start'});
    video.play().catch(() => { if (video.error) message.hidden = false; });
  });
}

copy.addEventListener('click', async () => {
  const entry = selected;
  const link = new URL(citation(entry), location.href).href;
  try {
    await navigator.clipboard.writeText(link);
    if (selected !== entry) return;
    copyText.textContent = 'Copied';
    clearTimeout(resetText);
    resetText = setTimeout(() => { copyText.textContent = 'Copy link'; }, 2000);
  } catch {
    if (selected !== entry) return;
    address.hidden = false;
    address.value = link;
    address.select();
  }
});
video.addEventListener('error', () => { message.hidden = false; });
window.addEventListener('hashchange', fromAddress);
fromAddress();
