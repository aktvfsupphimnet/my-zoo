// sounds
let audio;
document.querySelectorAll('[data-sound]').forEach(b => b.onclick = () => {
  if (audio) audio.pause();
  audio = new Audio(b.dataset.sound);
  audio.play().catch(() => b.textContent = 'Add file: ' + b.dataset.sound);
});

// real photos from Wikipedia (needs internet)
const pages = { giraffe:'Giraffe', lion:'Lion', elephant:'African_bush_elephant', panda:'Giant_panda', penguin:'Emperor_penguin',
  singapore:'Singapore_Zoo', 'san-diego':'San_Diego_Zoo', chester:'Chester_Zoo' };
const getPhoto = title => fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + title)
  .then(r => r.json()).then(d => d.thumbnail && { small: d.thumbnail.source.replace(/\/\d+px-/, '/960px-'), backup: d.thumbnail.source, big: d.originalimage.source });

document.querySelectorAll('img[data-photo]').forEach(img => {
  getPhoto(pages[img.dataset.photo]).then(p => {
    if (!p) return;
    img.onerror = () => { img.onerror = null; img.src = p.backup; };
    img.src = p.small;
    img.dataset.big = p.big;
  }).catch(() => {});
});

getPhoto('Savanna').then(p => p && document.body.style.setProperty('--photo', `url("${p.big}")`)).catch(() => {});

// sources page: link to the page of every photo
const list = document.getElementById('photo-sources');
if (list) Object.entries(pages).concat([['background', 'Savanna']]).forEach(([name, title]) => {
  getPhoto(title).then(p => {
    if (!p) return;
    const parts = p.big.split('/');
    const file = parts.includes('thumb') ? parts[parts.length - 2] : parts.pop();
    const site = p.big.includes('/commons/') ? 'https://commons.wikimedia.org' : 'https://en.wikipedia.org';
    list.insertAdjacentHTML('beforeend', `<li>${name}: <a href="${site}/wiki/File:${file}">source</a></li>`);
  });
});

// click a photo to look at it closely
const view = document.createElement('dialog');
view.innerHTML = '<button>Close</button><p>Click the photo to zoom</p><div><img alt=""></div>';
document.body.append(view);
const big = view.querySelector('img');
view.querySelector('button').onclick = () => view.close();
big.onclick = () => big.classList.toggle('zoom');
document.querySelectorAll('main img').forEach(img => img.onclick = () => {
  big.className = '';
  big.src = img.dataset.big || img.src;
  big.alt = img.alt;
  view.showModal();
});
