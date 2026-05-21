const pageBg = document.getElementById('pageBg');
const topList = document.getElementById('topList');
let currentFilter = 'bypopularity';
let isLoading = false;

function getRankClass(rank) {
  if (rank === 1) return 'gold';
  if (rank === 2) return 'silver';
  if (rank === 3) return 'bronze';
  return '';
}

function buildTopItem(anime, rank) {
  const id = anime.mal_id;
  const title = anime.title || 'Unknown';
  const img = anime.images?.jpg?.image_url || '';
  const score = anime.score ? anime.score.toFixed(2) : 'N/A';
  const episodes = anime.episodes ? `${anime.episodes} Episodes` : 'Ongoing';
  const year = anime.year || (anime.aired?.prop?.from?.year) || 'Unknown';
  const type = anime.type || 'Anime';
  const rankClass = getRankClass(rank);

  const a = document.createElement('a');
  a.href = `detail.html?id=${id}`;
  a.className = 'top-item';
  a.innerHTML = `
    <div class="top-rank ${rankClass}">#${rank}</div>
    <img src="${img}" alt="${title}" class="top-img" onerror="this.style.background='#22222A';this.removeAttribute('src')" />
    <div class="top-info">
      <div class="top-title">${title}</div>
      <div class="top-meta">
        <span>${type}</span>
        <span>${year}</span>
        <span>${episodes}</span>
      </div>
    </div>
    <div class="top-score">
      <span class="star">★</span>
      ${score}
    </div>
  `;
  return a;
}

function showLoading() {
  topList.innerHTML = `
    <div class="state-wrap">
      <div class="loader"></div>
      <div class="state-text">Loading rankings...</div>
    </div>`;
}

function showError(msg) {
  topList.innerHTML = `
    <div class="state-wrap">
      <div class="error-icon">⚠</div>
      <div class="state-title">Error</div>
      <div class="state-text">${msg}</div>
    </div>`;
}

async function loadTop(filter) {
  if (isLoading) return;
  isLoading = true;
  currentFilter = filter;
  showLoading();

  try {
    let combined = [];

    if (filter === 'airing') {
      const res = await fetch('https://api.jikan.moe/v4/seasons/now?limit=25&page=1');
      if (!res.ok) throw new Error('API request failed.');
      const data = await res.json();
      combined = (data.data || [])
        .filter(a => a.score)
        .sort((a, b) => (b.score || 0) - (a.score || 0))
        .slice(0, 50);
    } else {
      const res1 = await fetch(`https://api.jikan.moe/v4/top/anime?limit=25&filter=${filter}&page=1`);
      if (!res1.ok) throw new Error('API request failed.');
      const data1 = await res1.json();

      await new Promise(r => setTimeout(r, 400));

      const res2 = await fetch(`https://api.jikan.moe/v4/top/anime?limit=25&filter=${filter}&page=2`);
      if (!res2.ok) throw new Error('API request failed.');
      const data2 = await res2.json();

      combined = [...(data1.data || []), ...(data2.data || [])].slice(0, 50);
    }

    topList.innerHTML = '';
    if (combined.length === 0) {
      topList.innerHTML = `<div class="state-wrap"><div class="state-text">No results found.</div></div>`;
      return;
    }
    combined.forEach((anime, i) => topList.appendChild(buildTopItem(anime, i + 1)));
  } catch (err) {
    showError('An error occurred while loading the Top 50 list. Please try again.');
  } finally {
    isLoading = false;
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

function initFilters() {
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (isLoading) return;
      document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadTop(btn.dataset.filter);
    });
  });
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
initFilters();
initReveal();
loadTop('bypopularity');