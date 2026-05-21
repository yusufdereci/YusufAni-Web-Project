const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMsg = document.getElementById('errorMsg');
const detailContent = document.getElementById('detailContent');

const detailBg = document.getElementById('detailBg');
const detailPoster = document.getElementById('detailPoster');
const detailGenres = document.getElementById('detailGenres');
const detailTitle = document.getElementById('detailTitle');
const detailScore = document.getElementById('detailScore');
const detailEps = document.getElementById('detailEps');
const detailYear = document.getElementById('detailYear');
const detailType = document.getElementById('detailType');
const detailStatus = document.getElementById('detailStatus');
const detailSynopsis = document.getElementById('detailSynopsis');
const trailerWrap = document.getElementById('trailerWrap');

const FALLBACK_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"%3E%3Crect fill="%231A1A1E" width="300" height="420"/%3E%3Ctext x="150" y="220" text-anchor="middle" fill="%23FF4655" font-size="40"%3E🎬%3C/text%3E%3C/svg%3E';

function showError(msg) {
  loadingState.style.display = 'none';
  detailContent.style.display = 'none';
  errorState.style.display = 'flex';
  errorMsg.textContent = msg;
}

function showContent() {
  loadingState.style.display = 'none';
  errorState.style.display = 'none';
  detailContent.style.display = 'block';
}

function getAnimeId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

function renderAnime(anime) {
  const img = anime.images?.jpg?.large_image_url || '';
  const title = anime.title || 'Unknown';
  const score = anime.score ? anime.score.toFixed(2) : 'N/A';
  const episodes = anime.episodes ? `${anime.episodes}` : '?';
  const year = anime.year || (anime.aired?.prop?.from?.year) || 'Unknown';
  const type = anime.type || 'Anime';
  const status = anime.status || 'Unknown';
  const synopsis = anime.synopsis || 'No synopsis information available for this anime.';
  const genres = anime.genres || [];
  const trailerUrl = anime.trailer?.embed_url || null;

  document.title = `YusufAni — ${title}`;

  if (img) {
    detailBg.style.backgroundImage = `url('${img}')`;
    detailPoster.src = img;
  } else {
    detailBg.style.background = 'linear-gradient(135deg, #1a1a1e 0%, #2a1a1e 100%)';
    detailPoster.src = FALLBACK_IMG;
  }
  detailPoster.alt = title;
  detailPoster.onerror = function() { this.src = FALLBACK_IMG; };

  detailTitle.textContent = title;
  detailScore.textContent = score;
  detailEps.textContent = episodes;
  detailYear.textContent = year;
  detailType.textContent = type;
  detailStatus.textContent = status;
  detailSynopsis.textContent = synopsis.replace('[Written by MAL Rewrite]', '').trim();

  detailGenres.innerHTML = '';
  genres.slice(0, 4).forEach(g => {
    const span = document.createElement('span');
    span.className = 'detail-genre-tag';
    span.textContent = g.name;
    detailGenres.appendChild(span);
  });

  if (trailerUrl) {
    let cleanUrl = trailerUrl;
    try {
      const url = new URL(trailerUrl);
      url.searchParams.set('autoplay', '0');
      url.searchParams.set('rel', '0');
      url.searchParams.delete('enablejsapi');
      cleanUrl = url.toString();
    } catch(e) {
      cleanUrl = trailerUrl;
    }
    trailerWrap.innerHTML = `<iframe src="${cleanUrl}" allowfullscreen loading="lazy" title="${title} Trailer"></iframe>`;
  } else {
    trailerWrap.innerHTML = `<div class="no-trailer">TRAILER NOT AVAILABLE</div>`;
  }
}

async function loadAnimeDetail() {
  const id = getAnimeId();
  if (!id || isNaN(Number(id))) {
    showError('Invalid anime ID. Please click on an anime card to access this page.');
    return;
  }

  try {
    const res = await fetch(`https://api.jikan.moe/v4/anime/${id}/full`);
    if (!res.ok) {
      if (res.status === 404) {
        showError('This anime could not be found. The ID might be invalid or the title has been removed.');
      } else if (res.status === 429) {
        showError('Too many requests sent. Please wait a few seconds and try again.');
      } else {
        showError(`An error occurred (HTTP ${res.status}). Please try again later.`);
      }
      return;
    }
    const data = await res.json();
    if (!data.data) {
      showError('Anime data could not be retrieved. Please try again.');
      return;
    }
    renderAnime(data.data);
    showContent();
  } catch (err) {
    showError('An error occurred while loading data. Please check your internet connection and try again.');
  }
}

loadAnimeDetail();