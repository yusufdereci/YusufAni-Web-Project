const pageBg = document.getElementById('pageBg');
const genreGrid = document.getElementById('genreGrid');
const resultGrid = document.getElementById('resultGrid');
const resultHeader = document.getElementById('resultHeader');
const resultTitle = document.getElementById('resultTitle');
const resultLabel = document.getElementById('resultLabel');

const FALLBACK_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"%3E%3Crect fill="%231A1A1E" width="300" height="420"/%3E%3Ctext x="150" y="220" text-anchor="middle" fill="%23FF4655" font-size="40"%3E🎬%3C/text%3E%3C/svg%3E';

const GENRES = [
  { id: 1,  name: 'Action' },
  { id: 2,  name: 'Adventure' },
  { id: 4,  name: 'Comedy' },
  { id: 8,  name: 'Drama' },
  { id: 10, name: 'Fantasy' },
  { id: 14, name: 'Horror' },
  { id: 7,  name: 'Mystery' },
  { id: 22, name: 'Romance' },
  { id: 24, name: 'Sci-Fi' },
  { id: 36, name: 'Slice of Life' },
  { id: 30, name: 'Sports' },
  { id: 37, name: 'Supernatural' },
  { id: 41, name: 'Suspense' },
  { id: 62, name: 'Isekai' },
  { id: 50, name: 'Adult Cast' },
  { id: 63, name: 'Organized Crime' }
];

let activeGenreId = null;

function buildCard(anime) {
  const id = anime.mal_id;
  const title = anime.title || 'Unknown';
  const img = anime.images?.jpg?.large_image_url || '';
  const score = anime.score ? anime.score.toFixed(1) : 'N/A';
  const episodes = anime.episodes ? `${anime.episodes} Episodes` : 'Ongoing';
  const year = anime.year || (anime.aired?.prop?.from?.year) || '';
  const type = anime.type || '';

  const a = document.createElement('a');
  a.href = `detail.html?id=${id}`;
  a.className = 'anime-card';
  a.innerHTML = `
    <div class="card-img-wrap">
      <img src="${img}" alt="${title}" loading="lazy" onerror="this.src='${FALLBACK_IMG}'" />
      <div class="card-overlay">
        <div class="card-overlay-text">${episodes}</div>
      </div>
      <div class="card-score">${score}</div>
    </div>
    <div class="card-body">
      <div class="card-title">${title}</div>
      <div class="card-meta">
        ${type ? `<span class="card-meta-tag">${type}</span>` : ''}
        ${year ? `<span>${year}</span>` : ''}
      </div>
    </div>
  `;
  return a;
}

function showLoading(container) {
  container.innerHTML = `
    <div class="state-wrap" style="grid-column:1/-1;">
      <div class="loader"></div>
      <div class="state-text">Loading anime...</div>
    </div>`;
}

function showError(container, msg) {
  container.innerHTML = `
    <div class="state-wrap" style="grid-column:1/-1;">
      <div class="error-icon">⚠</div>
      <div class="state-title">Error</div>
      <div class="state-text">${msg}</div>
    </div>`;
}

function buildGenrePills() {
  genreGrid.innerHTML = '';
  GENRES.forEach(genre => {
    const btn = document.createElement('button');
    btn.className = 'genre-pill';
    btn.textContent = genre.name;
    btn.dataset.id = genre.id;
    btn.dataset.name = genre.name;
    btn.addEventListener('click', () => selectGenre(genre.id, genre.name, btn));
    genreGrid.appendChild(btn);
  });
}

function selectGenre(id, name, btn) {
  if (activeGenreId === id) return;
  activeGenreId = id;
  document.querySelectorAll('.genre-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  loadGenreAnime(id, name);
}

async function loadGenreAnime(genreId, genreName) {
  resultHeader.style.display = 'block';
  resultLabel.textContent = 'Results';
  resultTitle.innerHTML = `${genreName} <span style="color:var(--primary)">Anime</span>`;
  showLoading(resultGrid);

  try {
    const res = await fetch(`https://api.jikan.moe/v4/anime?genres=${genreId}&order_by=score&sort=desc&limit=18&sfw=true`);
    if (!res.ok) throw new Error('API request failed.');
    const data = await res.json();
    resultGrid.innerHTML = '';
    if (!data.data || data.data.length === 0) {
      resultGrid.innerHTML = `
        <div class="state-wrap" style="grid-column:1/-1;">
          <div class="state-text">No anime found for this genre.</div>
        </div>`;
      return;
    }
    data.data.forEach(anime => resultGrid.appendChild(buildCard(anime)));
    resultHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    showError(resultGrid, 'An error occurred while loading data. Please try again.');
  }
}

async function loadRandomBackground() {
  try {
    const res = await fetch('https://api.jikan.moe/v4/top/anime?limit=25&filter=bypopularity');
    if (!res.ok) throw new Error('API response error.');
    const data = await res.json();
    const images = data.data.map(a => a.images?.jpg?.large_image_url).filter(Boolean);
    if (!images.length) throw new Error('Image array is empty.');
    const random = images[Math.floor(Math.random() * images.length)];
    pageBg.style.backgroundImage = `url('${random}')`;
  } catch {
    pageBg.style.background = 'linear-gradient(135deg, #1a1a1e 0%, #2a1a1e 100%)';
  }
}

function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

loadRandomBackground();
buildGenrePills();
initReveal();