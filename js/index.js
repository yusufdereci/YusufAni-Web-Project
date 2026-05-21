const heroBg = document.getElementById('heroBg');

async function loadRandomBackground() {
  try {
    const res = await fetch('https://api.jikan.moe/v4/top/anime?limit=25&filter=bypopularity');
    if (!res.ok) throw new Error('API response error.');
    const data = await res.json();
    const images = data.data
      .map(a => a.images?.jpg?.large_image_url)
      .filter(Boolean);
    if (images.length === 0) throw new Error('No images found.');
    const random = images[Math.floor(Math.random() * images.length)];
    heroBg.style.backgroundImage = `url('${random}')`;
  } catch (err) {
    heroBg.style.background = 'linear-gradient(135deg, #1a1a1e 0%, #2a1a1e 100%)';
  }
}

function handleContact(e) {
  e.preventDefault();
  const inputs = document.querySelectorAll('.contact-form .form-input, .contact-form .form-textarea');
  let allFilled = true;
  inputs.forEach(input => {
    if (!input.value.trim()) {
      allFilled = false;
      input.style.borderColor = 'var(--primary)';
      setTimeout(() => { input.style.borderColor = ''; }, 2000);
    }
  });
  if (!allFilled) return;

  const msg = document.getElementById('contactMsg');
  msg.style.display = 'block';
  inputs.forEach(input => { input.value = ''; });
  setTimeout(() => { msg.style.display = 'none'; }, 4000);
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
initReveal();