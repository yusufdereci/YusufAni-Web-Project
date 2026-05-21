const pageBg = document.getElementById('pageBg');
const seasonGrid = document.getElementById('seasonGrid');
const popularGrid = document.getElementById('popularGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const seasonBtn = document.getElementById('seasonBtn');
const yearSelect = document.getElementById('yearSelect');
const seasonSelect = document.getElementById('seasonSelect');
const popularTitle = document.getElementById('popularTitle');

const FALLBACK_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"%3E%3Crect fill="%231A1A1E" width="300" height="420"/%3E%3Ctext x="150" y="220" text-anchor="middle" fill="%23FF4655" font-size="40"%3E🎬%3C/text%3E%3C/svg%3E';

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
      <div class="state-text">Loading data...</div>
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

function showEmpty(container, msg) {
  container.innerHTML = `
    <div class="state-wrap" style="grid-column:1/-1;">
      <div class="error-icon" style="color:var(--muted)">🔍</div>
      <div class="state-title" style="color:var(--muted)">No Results</div>
      <div class="state-text">${msg}</div>
    </div>`;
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

function initYearSelect() {
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= 2000; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    yearSelect.appendChild(opt);
  }
  const month = new Date().getMonth();
  const seasons = ['winter','winter','spring','spring','spring','summer','summer','summer','fall','fall','fall','winter'];
  seasonSelect.value = seasons[month];
}

async function loadSeasonAnime() {
  const year = yearSelect.value;
  const season = seasonSelect.value;
  showLoading(seasonGrid);
  try {
    const res = await fetch(`https://api.jikan.moe/v4/seasons/${year}/${season}?limit=12`);
    if (!res.ok) throw new Error('API request failed.');
    const data = await res.json();
    seasonGrid.innerHTML = '';
    if (!data.data || data.data.length === 0) {
      showEmpty(seasonGrid, 'No anime found for this season.');
      return;
    }
    data.data.slice(0, 12).forEach(anime => seasonGrid.appendChild(buildCard(anime)));
  } catch (err) {
    showError(seasonGrid, 'An error occurred while loading seasonal anime.');
  }
}

async function loadPopularAnime() {
  popularTitle.innerHTML = 'Popular <span style="color:var(--primary)">Anime</span>';
  showLoading(popularGrid);
  try {
    const res = await fetch('https://api.jikan.moe/v4/top/anime?limit=12&filter=bypopularity');
    if (!res.ok) throw new Error('API request failed.');
    const data = await res.json();
    popularGrid.innerHTML = '';
    if (!data.data || data.data.length === 0) {
      showEmpty(popularGrid, 'Data could not be retrieved.');
      return;
    }
    data.data.forEach(anime => popularGrid.appendChild(buildCard(anime)));
  } catch (err) {
    showError(popularGrid, 'An error occurred while loading popular anime. Please try again.');
  }
}

async function searchAnime() {
  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    searchInput.focus();
    return;
  }

  popularTitle.innerHTML = `<span style="color:var(--primary)">"${query}"</span> Search Results`;
  showLoading(popularGrid);

  try {
    const response = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=25&sfw=true`);

    if (!response.ok) {
      throw new Error("API request failed.");
    }

    const data = await response.json();

    const filteredAnime = data.data.filter(function(anime) {
      const animeTitle = anime.title.toLowerCase();
      return animeTitle.includes(query);
    });

    popularGrid.innerHTML = "";

    if (filteredAnime.length === 0) {
      showEmpty(popularGrid, `No results found for "${query}".`);
      return;
    }

    filteredAnime.forEach(function(anime) {
      popularGrid.appendChild(buildCard(anime));
    });

    popularGrid.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {
    showError(popularGrid, "An error occurred during search. Please try again.");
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

searchBtn.addEventListener('click', searchAnime);
searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') searchAnime(); });
seasonBtn.addEventListener('click', loadSeasonAnime);

loadRandomBackground();
initYearSelect();
initReveal();
loadSeasonAnime();
loadPopularAnime();