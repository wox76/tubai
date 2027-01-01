(() => {
  const STORAGE_SAVED_IDS = 'aitube_saved_ids_v1';
  const STORAGE_GH_TOKEN = 'aitube_gh_token_v1';
  const STORAGE_USER = 'aitube_user_v1';
  const GITHUB_OWNER = 'wox76';
  const GITHUB_REPO = 'tubai';
  const GITHUB_FILE_PATH = 'films.json';
  const ALLOWED_ADMIN = 'wox76';

  // State
  let films = [...INITIAL_FILMS];
  let games = [];
  let ghToken = localStorage.getItem(STORAGE_GH_TOKEN) || '';
  let currentUser = loadStoredUser();
  let ghUser = currentUser && currentUser.provider === 'github' ? { login: currentUser.id, avatar_url: currentUser.avatar } : null;
  let savedIds = loadSavedIds();
  let currentView = 'home'; // 'home' | 'explore' | 'games' | 'saved'
  let activeCategory = 'Tutti';
  let activePlatform = 'all';
  let activeGameGenre = 'Tutti';
  let gameSortBy = 'rank';
  let gameMobileOnly = false;
  let searchQuery = '';
  let sortBy = 'views';
  let heroIndex = 0;
  let heroTimer = null;
  let activeModalFilm = null;
  let activeShowAllSection = null;

  // DOM Elements
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const savedCountEl = document.getElementById('savedCount');
  const navGamesCountEl = document.getElementById('navGamesCount');
  const catalogStatsEl = document.getElementById('catalogStats');
  const totalFilmsCountEl = document.getElementById('totalFilmsCount');
  const totalSeriesCountEl = document.getElementById('totalSeriesCount');
  const totalGamesCountEl = document.getElementById('totalGamesCount');
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');
  const logoBtn = document.getElementById('logoBtn');

  const filtersBar = document.getElementById('filtersBar');
  const gamesContainer = document.getElementById('gamesContainer');
  const gameGenreChipsEl = document.getElementById('gameGenreChips');
  const gameSortSelect = document.getElementById('gameSortSelect');
  const gameMobileOnlyBtn = document.getElementById('gameMobileOnlyBtn');
  const resetGameFiltersBtn = document.getElementById('resetGameFiltersBtn');
  const gamesResultsCounter = document.getElementById('gamesResultsCounter');
  const gamesGrid = document.getElementById('gamesGrid');
  const gamesEmptyState = document.getElementById('gamesEmptyState');
  const gamesEmptyResetBtn = document.getElementById('gamesEmptyResetBtn');

  const heroSection = document.getElementById('heroSection');
  const heroBackdrop = document.getElementById('heroBackdrop');
  const heroPlatform = document.getElementById('heroPlatform');
  const heroCategory = document.getElementById('heroCategory');
  const heroAiModel = document.getElementById('heroAiModel');
  const heroTitle = document.getElementById('heroTitle');
  const heroDescription = document.getElementById('heroDescription');
  const heroStats = document.getElementById('heroStats');
  const heroPlayBtn = document.getElementById('heroPlayBtn');
  const heroPlayLabel = document.getElementById('heroPlayLabel');
  const heroInfoBtn = document.getElementById('heroInfoBtn');
  const heroSaveBtn = document.getElementById('heroSaveBtn');
  const heroIndicators = document.getElementById('heroIndicators');

  const categoryChipsEl = document.getElementById('categoryChips');
  const platformChipsEl = document.getElementById('platformChips');
  const sortSelect = document.getElementById('sortSelect');
  const resultsCounter = document.getElementById('resultsCounter');

  const rowsContainer = document.getElementById('rowsContainer');
  const gridContainer = document.getElementById('gridContainer');
  const showAllContainer = document.getElementById('showAllContainer');
  const showAllBackBtn = document.getElementById('showAllBackBtn');
  const showAllTitle = document.getElementById('showAllTitle');
  const showAllSubtitle = document.getElementById('showAllSubtitle');
  const primeGrid = document.getElementById('primeGrid');
  const gridTitle = document.getElementById('gridTitle');
  const filmsGrid = document.getElementById('filmsGrid');
  const emptyState = document.getElementById('emptyState');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const emptyResetBtn = document.getElementById('emptyResetBtn');

  // Detail Modal
  const detailModal = document.getElementById('detailModal');
  const closeDetailModal = document.getElementById('closeDetailModal');
  const modalHero = document.getElementById('modalHero');
  const modalPlatform = document.getElementById('modalPlatform');
  const modalCategory = document.getElementById('modalCategory');
  const modalCenterPlay = document.getElementById('modalCenterPlay');
  const modalTitle = document.getElementById('modalTitle');
  const modalCreator = document.getElementById('modalCreator');
  const modalRating = document.getElementById('modalRating');
  const modalMetaGrid = document.getElementById('modalMetaGrid');
  const modalDescription = document.getElementById('modalDescription');
  const modalTags = document.getElementById('modalTags');
  const modalPlayBtn = document.getElementById('modalPlayBtn');
  const modalPlayText = document.getElementById('modalPlayText');
  const modalSaveBtn = document.getElementById('modalSaveBtn');
  const modalSaveLabel = document.getElementById('modalSaveLabel');
  const modalCopyBtn = document.getElementById('modalCopyBtn');
  const modalCopyLabel = document.getElementById('modalCopyLabel');

  // Add Modal
  const addModal = document.getElementById('addModal');
  const openAddModalBtn = document.getElementById('openAddModalBtn');
  const closeAddModal = document.getElementById('closeAddModal');
  const cancelAddModal = document.getElementById('cancelAddModal');
  const addFilmForm = document.getElementById('addFilmForm');
  const publishSubmitBtn = document.getElementById('publishSubmitBtn');

  // GitHub Login Modal & Navbar Auth
  const openLoginModalBtn = document.getElementById('openLoginModalBtn');
  const userPill = document.getElementById('userPill');
  const userAvatar = document.getElementById('userAvatar');
  const userHandle = document.getElementById('userHandle');
  const logoutBtn = document.getElementById('logoutBtn');
  const githubLoginModal = document.getElementById('githubLoginModal');
  const closeLoginModal = document.getElementById('closeLoginModal');
  const cancelLoginModal = document.getElementById('cancelLoginModal');
  const githubLoginForm = document.getElementById('githubLoginForm');
  const githubTokenInput = document.getElementById('githubTokenInput');
  const loginError = document.getElementById('loginError');
  const loginSubmitBtn = document.getElementById('loginSubmitBtn');
  const authTabs = document.querySelectorAll('.auth-tab');
  const authPanels = document.querySelectorAll('.auth-panel');
  const gmailLoginForm = document.getElementById('gmailLoginForm');
  const gmailEmailInput = document.getElementById('gmailEmailInput');
  const gmailNameInput = document.getElementById('gmailNameInput');
  const gmailLoginError = document.getElementById('gmailLoginError');
  const cancelGmailLogin = document.getElementById('cancelGmailLogin');

  const toastEl = document.getElementById('toast');

  // ==================== STORAGE & GITHUB API ====================
  function loadStoredUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_USER) || 'null');
    } catch {
      return null;
    }
  }

  function makeInitialAvatar(name) {
    const letter = (name || 'U').trim().charAt(0).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="32" fill="#4285F4"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="Inter,sans-serif" font-size="28" font-weight="700">${letter}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function getSavedStorageKey() {
    if (currentUser) {
      return `${STORAGE_SAVED_IDS}_${currentUser.provider}_${currentUser.id}`;
    }
    return STORAGE_SAVED_IDS;
  }
  async function fetchRemoteCatalog() {
    try {
      const res = await fetch(`${GITHUB_FILE_PATH}?t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length) {
          films = data;
          renderAll();
        }
      }
    } catch {
      // Fallback to INITIAL_FILMS when opened locally via file://
    }
  }

  async function fetchGamesCatalog() {
    try {
      const res = await fetch(`games.json?t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length) {
          games = data;
          updateCatalogStats();
          renderGameGenreChips();
          renderHero();
          if (currentView === 'games') {
            renderGamesView();
          } else {
            renderContent();
          }
        }
      }
    } catch {
      // Fallback silenzioso
    }
  }

  function extractYouTubeId(url) {
    const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => (bin += String.fromCharCode(b)));
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const bin = atob(b64.replace(/\n/g, ''));
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  async function verifyGitHubToken(token) {
    const res = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json'
      }
    });
    if (!res.ok) {
      throw new Error('Token GitHub non valido o scaduto.');
    }
    return await res.json();
  }

  function updateAuthUI() {
    if (currentUser) {
      const isAdmin = currentUser.provider === 'github' && currentUser.id.toLowerCase() === ALLOWED_ADMIN;
      openLoginModalBtn.hidden = true;
      userPill.hidden = false;
      userAvatar.src = currentUser.avatar;
      userHandle.textContent = currentUser.provider === 'github' ? `@${currentUser.id}` : currentUser.name;
      openAddModalBtn.hidden = !isAdmin;
    } else {
      openLoginModalBtn.hidden = false;
      userPill.hidden = true;
      openAddModalBtn.hidden = true;
    }
    savedIds = loadSavedIds();
    updateSavedCount();
  }

  async function publishFilmToGitHub(newFilm) {
    if (!ghToken || !ghUser || ghUser.login.toLowerCase() !== ALLOWED_ADMIN) {
      throw new Error('Accesso negato: solo @wox76 può pubblicare.');
    }

    const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}`;
    const headers = {
      Authorization: `Bearer ${ghToken}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    // 1. Get latest films.json + SHA from GitHub
    const getRes = await fetch(apiUrl, { headers });
    if (!getRes.ok) {
      throw new Error('Impossibile leggere films.json dal repository.');
    }
    const fileData = await getRes.json();
    const currentList = JSON.parse(base64ToUtf8(fileData.content));

    // 2. Prepend new film/series/episode
    currentList.unshift(newFilm);
    const updatedJson = JSON.stringify(currentList, null, 2) + '\n';

    // 3. Commit updated films.json back to GitHub
    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        message: `Add ${newFilm.type}: ${newFilm.title}`,
        content: utf8ToBase64(updatedJson),
        sha: fileData.sha,
        branch: 'main'
      })
    });

    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      throw new Error(errData.message || 'Errore durante il salvataggio su GitHub (verifica i permessi Contents: Read and write del token).');
    }

    films = currentList;
  }

  function loadSavedIds() {
    try {
      return new Set(JSON.parse(localStorage.getItem(getSavedStorageKey()) || '[]'));
    } catch {
      return new Set();
    }
  }

  function persistSavedIds() {
    localStorage.setItem(getSavedStorageKey(), JSON.stringify([...savedIds]));
    updateSavedCount();
  }

  // ==================== HELPERS ====================
  function formatViews(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
    return String(num);
  }

  function getPlatformClass(platform) {
    const map = {
      'YouTube': 'plat-youtube',
      'Higgsfield': 'plat-higgsfield',
      'SinemAI': 'plat-sinemai',
      'Zero1Cine': 'plat-zero1cine',
      'Runway': 'plat-runway',
      'Vimeo': 'plat-vimeo',
      'Sora': 'plat-sora',
      'Kling AI': 'plat-kling'
    };
    return map[platform] || '';
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function updateSavedCount() {
    savedCountEl.textContent = savedIds.size;
  }

  function toggleSave(filmId, e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!currentUser) {
      showToast('Accedi con Gmail o GitHub per salvare i tuoi preferiti');
      openLogin();
      return;
    }
    if (savedIds.has(filmId)) {
      savedIds.delete(filmId);
      showToast('Rimosso dai tuoi preferiti');
    } else {
      savedIds.add(filmId);
      showToast('Salvato nei tuoi preferiti');
    }
    persistSavedIds();
    renderAll();
    if (activeModalFilm && activeModalFilm.id === filmId) {
      updateModalSaveState(filmId);
    }
  }

  // ==================== HERO ====================
  function getFeaturedFilms() {
    const featured = films.filter(f => f.featured);
    const featuredFilms = featured.length ? featured : films.slice(0, 3);
    const featuredGames = [...games]
      .sort((a, b) => (a.editorialRank || 9999) - (b.editorialRank || 9999))
      .slice(0, 3);
    return interleaveItems(featuredFilms, featuredGames);
  }

  function renderHero() {
    const featuredList = getFeaturedFilms();
    if (heroIndex >= featuredList.length) heroIndex = 0;
    const item = featuredList[heroIndex];
    if (!item) return;

    if (item._isGame) {
      heroBackdrop.style.backgroundImage = `url('${item.cover}')`;
      heroPlatform.textContent = item.source || 'Neon Gamewall';
      heroPlatform.className = 'platform-pill plat-neongamewall';
      heroCategory.textContent = `Gioco · ${item.genre}`;
      heroAiModel.textContent = item.mobile === 'yes' ? 'Mobile & PC' : 'Browser Game';
      heroTitle.textContent = item.name;
      heroDescription.textContent = item.short;

      heroStats.innerHTML = `
        <span>#${item.editorialRank || 1} in classifica</span>
        <span class="stat-dot"></span>
        <span>${item.players || 'Browser Game'}</span>
        <span class="stat-dot"></span>
        <span>${item.mobile === 'yes' ? 'Mobile & PC' : 'PC Browser'}</span>
        <span class="stat-dot"></span>
        <span>di ${item.creator || 'Indie'}</span>
      `;

      heroPlayBtn.href = item.url;
      heroPlayLabel.textContent = 'Gioca su Neon Gamewall';
      heroInfoBtn.onclick = () => openGameDetailModal(item);
    } else {
      heroBackdrop.style.backgroundImage = `url('${item.thumbnail}')`;
      heroPlatform.textContent = item.platform;
      heroPlatform.className = `platform-pill ${getPlatformClass(item.platform)}`;
      heroCategory.textContent = item.category;
      heroAiModel.textContent = `AI: ${item.aiModel}`;
      heroTitle.textContent = item.title;
      heroDescription.textContent = item.description;

      heroStats.innerHTML = `
        <span>👁 ${formatViews(item.views)} visualizzazioni</span>
        <span class="stat-dot"></span>
        <span>★ ${item.rating}/10</span>
        <span class="stat-dot"></span>
        <span>⏱ ${item.duration}</span>
        <span class="stat-dot"></span>
        <span>${item.year}</span>
        <span class="stat-dot"></span>
        <span>di ${item.creator}</span>
      `;

      heroPlayBtn.href = item.url;
      heroPlayLabel.textContent = `Guarda su ${item.platform}`;
      heroInfoBtn.onclick = () => openDetailModal(item);
    }

    heroSaveBtn.classList.toggle('saved', savedIds.has(item.id));
    heroSaveBtn.onclick = (e) => toggleSave(item.id, e);

    heroIndicators.innerHTML = featuredList
      .map((_, idx) => `<button class="hero-dot ${idx === heroIndex ? 'active' : ''}" data-idx="${idx}" aria-label="Slide ${idx + 1}"></button>`)
      .join('');

    heroIndicators.querySelectorAll('.hero-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        heroIndex = Number(dot.dataset.idx);
        renderHero();
        restartHeroTimer();
      });
    });
  }

  function restartHeroTimer() {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => {
      const len = getFeaturedFilms().length;
      if (len > 1) {
        heroIndex = (heroIndex + 1) % len;
        renderHero();
      }
    }, 8000);
  }

  // ==================== FILTERS ====================
  function renderFilterChips() {
    categoryChipsEl.innerHTML = CATEGORIES.map(cat => `
      <button class="chip ${activeCategory === cat ? 'active' : ''}" data-cat="${cat}">
        ${cat}
      </button>
    `).join('');

    categoryChipsEl.querySelectorAll('.chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        renderFilterChips();
        renderContent();
      });
    });

    platformChipsEl.innerHTML = PLATFORMS.map(plat => `
      <button class="chip ${activePlatform === plat.id ? 'active' : ''}" data-plat="${plat.id}">
        ${plat.id !== 'all' ? `<span class="chip-dot" style="background:${plat.color}"></span>` : ''}
        ${plat.name}
      </button>
    `).join('');

    platformChipsEl.querySelectorAll('.chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activePlatform = btn.dataset.plat;
        renderFilterChips();
        renderContent();
      });
    });
  }

  function getFilteredFilms() {
    let list = [...films];

    if (currentView === 'saved') {
      list = list.filter(f => savedIds.has(f.id));
    }

    if (activeCategory !== 'Tutti') {
      if (activeCategory === 'Film' || activeCategory === 'Serie TV') {
        list = list.filter(f => (f.type || 'Film') === activeCategory || f.category === activeCategory);
      } else if (activeCategory === 'Azione') {
        list = list.filter(f => f.category === 'Azione' || /action|azione|thriller|cyberpunk/i.test((f.tags || []).join(' ') + ' ' + f.description));
      } else if (activeCategory === 'Commedia') {
        list = list.filter(f => f.category === 'Commedia' || f.category === 'Surreale' || /comedy|commedia/i.test((f.tags || []).join(' ') + ' ' + f.description));
      } else if (activeCategory === 'Drama') {
        list = list.filter(f => f.category === 'Drama' || /drama|dramma|romance|thriller/i.test((f.tags || []).join(' ') + ' ' + f.description));
      } else {
        list = list.filter(f => f.category === activeCategory);
      }
    }

    if (activePlatform !== 'all') {
      list = list.filter(f => f.platform === activePlatform);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(f =>
        f.title.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.creator.toLowerCase().includes(q) ||
        f.aiModel.toLowerCase().includes(q) ||
        f.platform.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (sortBy === 'views') return b.views - a.views;
      if (sortBy === 'newest') return b.year - a.year;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });

    return list;
  }

  function getGameSearchText(g) {
    return `${g.name || ''} ${g.genre || ''} ${g.short || ''} ${g.ourTake || ''} ${(g.tags || []).join(' ')} ${g.creator || ''}`;
  }

  function gameMatchesCategory(g, category) {
    const text = getGameSearchText(g);
    switch (category) {
      case 'Azione':
        return g.genre === 'Action' || g.genre === 'Shooter' || g.genre === 'Racing' || /action|shooter|combat|fight|battle|race|driving/i.test(text);
      case 'Cyberpunk':
        return /cyberpunk|neon|synth|cyber|mech|robot|dystop|futur/i.test(text);
      case 'Sci-Fi':
        return /sci-fi|scifi|space|alien|galaxy|planet|robot|cyber|futur|laser|star|orbit|mars|moon|mech/i.test(text);
      case 'Commedia':
        return g.genre === 'Cozy' || g.genre === 'Puzzle' || /comedy|funny|humor|silly|party|meme|goofy|absurd|casual/i.test(text);
      case 'Surreale':
        return /surreal|weird|dream|abstract|trippy|psychedelic|bizarre|strange|odd/i.test(text);
      case 'Drama':
        return /story|narrative|drama|mystery|detective|noir|emotional/i.test(text);
      case 'Horror':
        return g.genre === 'Horror' || /horror|scary|zombie|dark|spooky|ghost|monster|survival|creepy/i.test(text);
      case 'Fantasy':
        return g.genre === 'Adventure' || g.genre === 'MMO' || /fantasy|magic|dragon|dungeon|rpg|knight|sword|medieval|quest|wizard/i.test(text);
      case 'Animazione':
        return g.genre === 'Sandbox' || g.genre === 'Cozy' || /pixel|anime|cartoon|2d|retro|arcade|platformer|voxel|lego/i.test(text);
      default:
        return true;
    }
  }

  function getFilteredGamesForCatalog() {
    if (activePlatform !== 'all') return [];
    if (activeCategory === 'Film' || activeCategory === 'Serie TV') return [];

    let list = [...games];
    if (currentView === 'saved') {
      list = list.filter(g => savedIds.has(g.id));
    }
    if (activeCategory !== 'Tutti') {
      list = list.filter(g => gameMatchesCategory(g, activeCategory));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(g => getGameSearchText(g).toLowerCase().includes(q));
    }

    list.sort((a, b) => {
      if (sortBy === 'title') return (a.name || '').localeCompare(b.name || '');
      return (a.editorialRank || 9999) - (b.editorialRank || 9999);
    });

    return list;
  }

  function interleaveItems(filmList, gameList, maxTotal = Infinity) {
    const result = [];
    let fi = 0;
    let gi = 0;
    while ((fi < filmList.length || gi < gameList.length) && result.length < maxTotal) {
      if (fi < filmList.length) {
        result.push(filmList[fi++]);
      }
      if (gi < gameList.length && result.length < maxTotal) {
        result.push({ ...gameList[gi++], _isGame: true });
      }
    }
    return result;
  }

  // ==================== CARDS & ROWS ====================
  function createFilmCard(film) {
    const isSaved = savedIds.has(film.id);
    const card = document.createElement('article');
    card.className = 'film-card';
    card.innerHTML = `
      <div class="card-thumb-wrap">
        <img class="card-thumb" src="${film.thumbnail}" alt="${film.title}" loading="lazy" />
        <div class="card-top-badges">
          <span class="platform-pill ${getPlatformClass(film.platform)}">${film.platform}</span>
          <span class="card-duration">${film.duration}</span>
        </div>
        <div class="card-thumb-overlay">
          <a href="${film.url}" target="_blank" rel="noopener noreferrer" class="card-play-btn" title="Guarda su ${film.platform}" aria-label="Guarda ${film.title} su ${film.platform}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>
          </a>
        </div>
        <button class="card-save-btn ${isSaved ? 'saved' : ''}" title="${isSaved ? 'Rimuovi dalla lista' : 'Salva nella lista'}" aria-label="Salva">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      </div>
      <div class="card-body">
        <div class="card-meta-line">
          <span class="card-category">${film.type === 'Serie TV' ? 'Serie TV · ' : 'Film · '}${film.category}</span>
          <span>★ ${film.rating} · ${film.year}</span>
        </div>
        <h3 class="card-title">${film.title}</h3>
        <p class="card-desc">${film.description}</p>
        <div class="card-footer">
          <span class="card-views">👁 ${formatViews(film.views)}</span>
          <span class="card-ai-tag" title="${film.aiModel}">${film.aiModel}</span>
        </div>
      </div>
    `;

    // Play link should not open detail modal
    const playLink = card.querySelector('.card-play-btn');
    playLink.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    // Save button
    const saveBtn = card.querySelector('.card-save-btn');
    saveBtn.addEventListener('click', (e) => toggleSave(film.id, e));

    // Clicking card opens detail modal
    card.addEventListener('click', () => openDetailModal(film));

    return card;
  }

  function renderRows() {
    rowsContainer.innerHTML = '';

    const sortedGames = [...games].sort((a, b) => (a.editorialRank || 9999) - (b.editorialRank || 9999));

    const sections = [
      {
        title: '🔥 Di tendenza questa settimana',
        subtitle: 'I film, le serie AI e i videogiochi più visti su tutte le piattaforme',
        items: interleaveItems(
          [...films].sort((a, b) => b.views - a.views).slice(0, 10),
          sortedGames.slice(0, 10)
        )
      },
      {
        title: '💥 Azione & Cyberpunk',
        subtitle: 'Adrenalina, distopie urbane, futuri sintetici e giochi d’azione',
        items: interleaveItems(
          films.filter(f => f.category === 'Azione' || f.category === 'Cyberpunk' || /action|azione/i.test((f.tags || []).join(' ') + ' ' + f.description)),
          sortedGames.filter(g => gameMatchesCategory(g, 'Azione') || gameMatchesCategory(g, 'Cyberpunk')).slice(0, 20)
        )
      },
      {
        title: '🚀 Sci-Fi',
        subtitle: 'Spazio, intelligenze artificiali, mondi futuri e giochi sci-fi',
        items: interleaveItems(
          films.filter(f => f.category === 'Sci-Fi'),
          sortedGames.filter(g => gameMatchesCategory(g, 'Sci-Fi')).slice(0, 20)
        )
      },
      {
        title: '😂 Commedia & Surreale',
        subtitle: 'Satira, action-comedy, visioni oniriche e giochi cozy/puzzle',
        items: interleaveItems(
          films.filter(f => f.category === 'Commedia' || f.category === 'Surreale' || /comedy|commedia/i.test((f.tags || []).join(' ') + ' ' + f.description)),
          sortedGames.filter(g => gameMatchesCategory(g, 'Commedia') || gameMatchesCategory(g, 'Surreale')).slice(0, 20)
        )
      },
      {
        title: '🎭 Drama & Horror',
        subtitle: 'Storie intense, thriller psicologici, suspense e giochi horror',
        items: interleaveItems(
          films.filter(f => f.category === 'Drama' || f.category === 'Horror' || /drama|dramma|thriller/i.test((f.tags || []).join(' ') + ' ' + f.description)),
          sortedGames.filter(g => gameMatchesCategory(g, 'Drama') || gameMatchesCategory(g, 'Horror')).slice(0, 20)
        )
      },
      {
        title: '🐉 Fantasy & Animazione',
        subtitle: 'Mondi fantastici, anime AI, avventure epiche e giochi fantasy',
        items: interleaveItems(
          films.filter(f => f.category === 'Fantasy' || f.category === 'Animazione'),
          sortedGames.filter(g => gameMatchesCategory(g, 'Fantasy') || gameMatchesCategory(g, 'Animazione')).slice(0, 20)
        )
      },
      {
        title: '📺 Serie TV AI',
        subtitle: 'Serie antologiche e miniserie generate con l’IA',
        items: films.filter(f => f.type === 'Serie TV')
      },
      {
        title: '✨ Higgsfield Originals & Selezioni',
        subtitle: 'Direttamente da higgsfield.ai',
        items: films.filter(f => f.platform === 'Higgsfield')
      },
      {
        title: '🎞️ SinemAI Originals & Serie',
        subtitle: 'Direttamente da sinemai.tv',
        items: films.filter(f => f.platform === 'SinemAI')
      },
      {
        title: '🎥 Zero1Cine Must Watch',
        subtitle: 'Direttamente da zero1cine.com',
        items: films.filter(f => f.platform === 'Zero1Cine')
      },
      {
        title: '🎬 YouTube & Runway AIFF',
        subtitle: 'Cortometraggi virali e premiati',
        items: films.filter(f => f.platform === 'YouTube' || f.platform === 'Runway')
      }
    ];

    sections.forEach(sec => {
      if (!sec.items.length) return;

      const sectionEl = document.createElement('section');
      sectionEl.className = 'row-section';
      sectionEl.innerHTML = `
        <div class="row-header">
          <div>
            <h2 class="row-title">${sec.title} <span class="row-subtitle">${sec.subtitle}</span></h2>
          </div>
          <div class="row-controls">
            <button class="btn-show-all" type="button">Show all</button>
            <button class="row-arrow prev" aria-label="Scorri a sinistra">‹</button>
            <button class="row-arrow next" aria-label="Scorri a destra">›</button>
          </div>
        </div>
        <div class="row-track"></div>
      `;

      const track = sectionEl.querySelector('.row-track');
      sec.items.forEach(item => track.appendChild(item._isGame ? createGameCard(item) : createFilmCard(item)));

      sectionEl.querySelector('.btn-show-all').addEventListener('click', () => {
        openShowAll(sec);
      });
      sectionEl.querySelector('.prev').addEventListener('click', () => {
        track.scrollBy({ left: -680, behavior: 'smooth' });
      });
      sectionEl.querySelector('.next').addEventListener('click', () => {
        track.scrollBy({ left: 680, behavior: 'smooth' });
      });

      rowsContainer.appendChild(sectionEl);
    });

    // Featured Games Row from Neon Gamewall
    if (games.length > 0) {
      const featuredGames = games.slice(0, 12);
      const gamesSectionEl = document.createElement('section');
      gamesSectionEl.className = 'row-section';
      gamesSectionEl.innerHTML = `
        <div class="row-header">
          <div>
            <h2 class="row-title">🎮 Games · Neon Gamewall <span class="row-subtitle">${games.length} giochi browser gratuiti AI-made e classici</span></h2>
          </div>
          <div class="row-controls">
            <button class="btn-show-all" type="button">Show all (${games.length})</button>
            <button class="row-arrow prev" aria-label="Scorri a sinistra">‹</button>
            <button class="row-arrow next" aria-label="Scorri a destra">›</button>
          </div>
        </div>
        <div class="row-track"></div>
      `;
      const track = gamesSectionEl.querySelector('.row-track');
      featuredGames.forEach(g => track.appendChild(createGameCard(g)));

      gamesSectionEl.querySelector('.btn-show-all').addEventListener('click', () => {
        currentView = 'games';
        activeShowAllSection = null;
        navLinks.forEach(b => b.classList.toggle('active', b.dataset.view === 'games'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderContent();
      });
      gamesSectionEl.querySelector('.prev').addEventListener('click', () => {
        track.scrollBy({ left: -680, behavior: 'smooth' });
      });
      gamesSectionEl.querySelector('.next').addEventListener('click', () => {
        track.scrollBy({ left: 680, behavior: 'smooth' });
      });

      rowsContainer.appendChild(gamesSectionEl);
    }
  }

  function createPrimeCard(film) {
    const card = document.createElement('article');
    card.className = 'prime-card';
    const topLabel = film.type === 'Serie TV' ? 'SERIE TV' : (film.year >= 2026 ? 'NUOVO FILM' : '');
    card.innerHTML = `
      <div class="prime-poster-wrap">
        <img class="prime-poster" src="${film.thumbnail}" alt="${film.title}" loading="lazy" />
        ${topLabel ? `<span class="prime-top-badge">${topLabel}</span>` : ''}
        <span class="prime-plat-badge platform-pill ${getPlatformClass(film.platform)}">${film.platform}</span>
        <div class="prime-play-overlay">
          <a href="${film.url}" target="_blank" rel="noopener noreferrer" class="card-play-btn" title="Guarda su ${film.platform}" aria-label="Guarda ${film.title}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>
          </a>
        </div>
      </div>
      <div class="prime-meta">
        <h3 class="prime-title">${film.title}</h3>
        <div class="prime-info-row">
          <span class="prime-age-pill">★ ${film.rating}</span>
          <span>${film.year}</span>
        </div>
        <div class="prime-sub-row">${film.duration} · 👁 ${formatViews(film.views)}</div>
      </div>
    `;

    const playLink = card.querySelector('.card-play-btn');
    playLink.addEventListener('click', (e) => e.stopPropagation());
    card.addEventListener('click', () => openDetailModal(film));
    return card;
  }

  function createPrimeGameCard(game) {
    const card = document.createElement('article');
    card.className = 'prime-card';
    card.innerHTML = `
      <div class="prime-poster-wrap">
        <img class="prime-poster" src="${game.cover}" alt="${game.name}" loading="lazy" />
        <span class="prime-top-badge">GIOCO</span>
        <span class="prime-plat-badge platform-pill plat-neongamewall">${game.source || 'Neon Gamewall'}</span>
        <div class="prime-play-overlay">
          <a href="${game.url}" target="_blank" rel="noopener noreferrer" class="card-play-btn" title="Gioca a ${game.name}" aria-label="Gioca a ${game.name}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>
          </a>
        </div>
      </div>
      <div class="prime-meta">
        <h3 class="prime-title">${game.name}</h3>
        <div class="prime-info-row">
          <span class="prime-age-pill">${game.genre}</span>
          <span>${game.mobile === 'yes' ? 'Mobile & PC' : 'Browser'}</span>
        </div>
        <div class="prime-sub-row">${game.creator || 'Indie'}</div>
      </div>
    `;

    const playLink = card.querySelector('.card-play-btn');
    playLink.addEventListener('click', (e) => e.stopPropagation());
    card.addEventListener('click', () => openGameDetailModal(game));
    return card;
  }

  function openShowAll(section) {
    activeShowAllSection = section;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderContent();
  }

  function renderContent() {
    if (currentView === 'games') {
      heroSection.hidden = true;
      filtersBar.hidden = true;
      rowsContainer.hidden = true;
      gridContainer.hidden = true;
      showAllContainer.hidden = true;
      gamesContainer.hidden = false;
      searchInput.placeholder = 'Cerca giochi, generi, creatori, tag...';
      renderGamesView();
      return;
    }

    gamesContainer.hidden = true;
    filtersBar.hidden = false;
    searchInput.placeholder = 'Cerca film, giochi, registi, modelli AI...';

    const isFiltering = activeCategory !== 'Tutti' || activePlatform !== 'all' || searchQuery.trim() !== '';
    const filtered = getFilteredFilms();
    const filteredGames = getFilteredGamesForCatalog();

    const filteredSeries = filtered.filter(f => f.type === 'Serie TV').length;
    const filteredMovies = filtered.length - filteredSeries;
    const totalCount = filtered.length + filteredGames.length;
    resultsCounter.textContent = filteredGames.length > 0
      ? `${totalCount} titoli (${filteredMovies} Film · ${filteredSeries} Serie TV · ${filteredGames.length} Giochi)`
      : `${filtered.length} titoli (${filteredMovies} Film · ${filteredSeries} Serie TV)`;

    if (activeShowAllSection && currentView === 'home' && !isFiltering) {
      heroSection.hidden = true;
      rowsContainer.hidden = true;
      gridContainer.hidden = true;
      showAllContainer.hidden = false;

      showAllTitle.textContent = activeShowAllSection.title;
      showAllSubtitle.textContent = `${activeShowAllSection.items.length} titoli · ${activeShowAllSection.subtitle}`;
      primeGrid.innerHTML = '';
      activeShowAllSection.items.forEach(item => {
        primeGrid.appendChild(item._isGame ? createPrimeGameCard(item) : createPrimeCard(item));
      });
      return;
    }

    showAllContainer.hidden = true;

    // Show hero only on Home without active filters
    heroSection.hidden = currentView !== 'home' || isFiltering;

    if (currentView === 'home' && !isFiltering) {
      rowsContainer.hidden = false;
      gridContainer.hidden = true;
      renderRows();
    } else {
      rowsContainer.hidden = true;
      gridContainer.hidden = false;

      if (currentView === 'saved') {
        gridTitle.textContent = 'La mia lista salvata';
      } else if (searchQuery.trim()) {
        gridTitle.textContent = `Risultati per "${searchQuery.trim()}"`;
      } else if (activePlatform !== 'all' || activeCategory !== 'Tutti') {
        const parts = [];
        if (activeCategory !== 'Tutti') parts.push(activeCategory);
        if (activePlatform !== 'all') parts.push(activePlatform);
        gridTitle.textContent = filteredGames.length > 0
          ? `Film & Giochi · ${parts.join(' · ')}`
          : `Film AI · ${parts.join(' · ')}`;
      } else {
        gridTitle.textContent = 'Esplora tutto il catalogo';
      }

      resetFiltersBtn.hidden = !isFiltering;
      filmsGrid.innerHTML = '';

      const combinedItems = interleaveItems(filtered, filteredGames);

      if (combinedItems.length === 0) {
        emptyState.hidden = false;
      } else {
        emptyState.hidden = true;
        combinedItems.forEach(item => {
          filmsGrid.appendChild(item._isGame ? createGameCard(item) : createFilmCard(item));
        });
      }
    }
  }

  function updateCatalogStats() {
    const totalSeries = films.filter(f => f.type === 'Serie TV').length;
    const totalMovies = films.length - totalSeries;
    if (totalFilmsCountEl) totalFilmsCountEl.textContent = totalMovies;
    if (totalSeriesCountEl) totalSeriesCountEl.textContent = totalSeries;
    if (totalGamesCountEl) totalGamesCountEl.textContent = games.length;
    if (navGamesCountEl) navGamesCountEl.textContent = games.length;
    if (catalogStatsEl) {
      catalogStatsEl.title = `${films.length} titoli video (${totalMovies} Film, ${totalSeries} Serie TV) · ${games.length} Games`;
    }
  }

  // ==================== GAMES SECTION ====================
  function createGameCard(game) {
    const isSaved = savedIds.has(game.id);
    const card = document.createElement('article');
    card.className = 'film-card';
    card.innerHTML = `
      <div class="card-thumb-wrap">
        <img class="card-thumb" src="${game.cover}" alt="${game.name}" loading="lazy" />
        <div class="card-top-badges">
          <span class="platform-pill plat-neongamewall">${game.source || 'Neon Gamewall'}</span>
          <span class="card-duration">${game.mobile === 'yes' ? 'Mobile & PC' : 'Browser'}</span>
        </div>
        <div class="card-thumb-overlay">
          <a href="${game.url}" target="_blank" rel="noopener noreferrer" class="card-play-btn" title="Gioca a ${game.name} su ${game.source || 'Neon Gamewall'}" aria-label="Gioca a ${game.name}">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg>
          </a>
        </div>
        <button class="card-save-btn ${isSaved ? 'saved' : ''}" title="${isSaved ? 'Rimuovi dalla lista' : 'Salva nella lista'}" aria-label="Salva">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      </div>
      <div class="card-body">
        <div class="card-meta-line">
          <span class="card-category">Gioco · ${game.genre}</span>
          <span>${game.editorialRank ? `#${game.editorialRank}` : 'Indie'} · ${game.mobile === 'yes' ? 'Mobile' : 'PC'}</span>
        </div>
        <h3 class="card-title">${game.name}</h3>
        <p class="card-desc">${game.short}</p>
        <div class="card-footer">
          <span class="card-views">${game.players || 'Browser Game'}</span>
          <span class="card-ai-tag" title="${game.creator || 'Neon Gamewall'}">${game.creator || 'Neon Gamewall'}</span>
        </div>
      </div>
    `;

    const playLink = card.querySelector('.card-play-btn');
    playLink.addEventListener('click', (e) => e.stopPropagation());

    const saveBtn = card.querySelector('.card-save-btn');
    saveBtn.addEventListener('click', (e) => toggleSave(game.id, e));

    card.addEventListener('click', () => openGameDetailModal(game));
    return card;
  }

  function renderGameGenreChips() {
    if (!gameGenreChipsEl) return;
    const genreCounts = {};
    games.forEach(g => {
      const gen = g.genre || 'Other';
      genreCounts[gen] = (genreCounts[gen] || 0) + 1;
    });
    const sortedGenres = Object.keys(genreCounts).sort((a, b) => genreCounts[b] - genreCounts[a]);
    const allGenres = ['Tutti', ...sortedGenres];

    gameGenreChipsEl.innerHTML = allGenres.map(gen => {
      const count = gen === 'Tutti' ? games.length : genreCounts[gen];
      return `
        <button class="chip ${activeGameGenre === gen ? 'active' : ''}" data-genre="${gen}">
          ${gen} <span class="chip-count">${count}</span>
        </button>
      `;
    }).join('');

    gameGenreChipsEl.querySelectorAll('.chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activeGameGenre = btn.dataset.genre;
        renderGameGenreChips();
        renderGamesView();
      });
    });
  }

  function getFilteredGames() {
    let list = [...games];

    if (activeGameGenre !== 'Tutti') {
      list = list.filter(g => g.genre === activeGameGenre);
    }

    if (gameMobileOnly) {
      list = list.filter(g => g.mobile === 'yes');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(g =>
        g.name.toLowerCase().includes(q) ||
        g.short.toLowerCase().includes(q) ||
        (g.ourTake && g.ourTake.toLowerCase().includes(q)) ||
        (g.creator && g.creator.toLowerCase().includes(q)) ||
        (g.genre && g.genre.toLowerCase().includes(q)) ||
        (g.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => {
      if (gameSortBy === 'title') return a.name.localeCompare(b.name);
      if (gameSortBy === 'genre') return a.genre.localeCompare(b.genre) || a.editorialRank - b.editorialRank;
      return a.editorialRank - b.editorialRank;
    });

    return list;
  }

  function renderGamesView() {
    if (!gamesGrid) return;
    const filtered = getFilteredGames();
    const isFiltering = activeGameGenre !== 'Tutti' || gameMobileOnly || searchQuery.trim() !== '';

    if (gamesResultsCounter) {
      gamesResultsCounter.textContent = `${filtered.length} di ${games.length} giochi`;
    }
    if (resetGameFiltersBtn) {
      resetGameFiltersBtn.hidden = !isFiltering;
    }
    if (gameMobileOnlyBtn) {
      gameMobileOnlyBtn.classList.toggle('active', gameMobileOnly);
    }

    gamesGrid.innerHTML = '';
    if (filtered.length === 0) {
      gamesEmptyState.hidden = false;
    } else {
      gamesEmptyState.hidden = true;
      const frag = document.createDocumentFragment();
      filtered.forEach(g => frag.appendChild(createGameCard(g)));
      gamesGrid.appendChild(frag);
    }
  }

  function openGameDetailModal(game) {
    activeModalFilm = game;
    modalHero.style.backgroundImage = `url('${game.cover}')`;
    modalPlatform.textContent = game.source || 'Neon Gamewall';
    modalPlatform.className = 'platform-pill plat-neongamewall';
    modalCategory.textContent = game.genre;
    modalCenterPlay.href = game.url;

    modalTitle.textContent = game.name;
    modalCreator.textContent = game.creator ? `Creato da ${game.creator}` : 'Browser Game';
    modalRating.textContent = game.check ? game.check : `Rank #${game.editorialRank}`;

    const mobileLabel = game.mobile === 'yes' ? 'Sì (Mobile Ready)' : game.mobile === 'limited' ? 'Limitato' : 'Desktop';
    const accountLabel = game.account === 'optional' ? 'Opzionale' : game.account === 'required' ? 'Richiesto' : 'Nessuno';

    modalMetaGrid.innerHTML = `
      <div class="meta-box">
        <div class="meta-box-label">Genere</div>
        <div class="meta-box-value">${game.genre}</div>
      </div>
      <div class="meta-box">
        <div class="meta-box-label">Giocatori</div>
        <div class="meta-box-value">${game.players || 'Single player'}</div>
      </div>
      <div class="meta-box">
        <div class="meta-box-label">Mobile</div>
        <div class="meta-box-value">${mobileLabel}</div>
      </div>
      <div class="meta-box">
        <div class="meta-box-label">Account</div>
        <div class="meta-box-value">${accountLabel}</div>
      </div>
    `;

    modalDescription.innerHTML = game.ourTake
      ? `${game.short}<br><br><strong style="color:#c8ff00;">Neon Gamewall Take:</strong> ${game.ourTake}`
      : game.short;
    modalTags.innerHTML = (game.tags || []).map(t => `<span class="tag-pill">#${t}</span>`).join('');

    modalPlayBtn.href = game.url;
    modalPlayText.textContent = 'Gioca su Neon Gamewall';
    modalSaveBtn.style.display = '';
    updateModalSaveState(game.id);

    modalSaveBtn.onclick = (e) => toggleSave(game.id, e);
    modalCopyBtn.onclick = () => {
      navigator.clipboard?.writeText(game.url).then(() => {
        modalCopyLabel.textContent = 'Copiato!';
        showToast('Link del gioco copiato negli appunti');
        setTimeout(() => (modalCopyLabel.textContent = 'Copia Link'), 1800);
      });
    };

    detailModal.classList.add('open');
    detailModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function renderAll() {
    updateCatalogStats();
    renderHero();
    renderFilterChips();
    renderContent();
  }

  // ==================== DETAIL MODAL ====================
  function openDetailModal(film) {
    activeModalFilm = film;
    modalHero.style.backgroundImage = `url('${film.thumbnail}')`;
    modalPlatform.textContent = film.platform;
    modalPlatform.className = `platform-pill ${getPlatformClass(film.platform)}`;
    modalCategory.textContent = film.category;
    modalCenterPlay.href = film.url;

    modalTitle.textContent = film.title;
    modalCreator.textContent = `Creato da ${film.creator}`;
    modalRating.textContent = `★ ${film.rating} / 10`;

    modalMetaGrid.innerHTML = `
      <div class="meta-box">
        <div class="meta-box-label">Sorgente</div>
        <div class="meta-box-value">${film.platform}</div>
      </div>
      <div class="meta-box">
        <div class="meta-box-label">Visualizzazioni</div>
        <div class="meta-box-value">${formatViews(film.views)}</div>
      </div>
      <div class="meta-box">
        <div class="meta-box-label">Durata</div>
        <div class="meta-box-value">${film.duration}</div>
      </div>
      <div class="meta-box">
        <div class="meta-box-label">Modello AI</div>
        <div class="meta-box-value">${film.aiModel}</div>
      </div>
    `;

    modalDescription.textContent = film.description;
    modalTags.innerHTML = (film.tags || []).map(t => `<span class="tag-pill">#${t}</span>`).join('');

    modalPlayBtn.href = film.url;
    modalPlayText.textContent = `Guarda su ${film.platform}`;
    modalSaveBtn.style.display = '';
    updateModalSaveState(film.id);

    modalSaveBtn.onclick = (e) => toggleSave(film.id, e);
    modalCopyBtn.onclick = () => {
      navigator.clipboard?.writeText(film.url).then(() => {
        modalCopyLabel.textContent = 'Copiato!';
        showToast('Link copiato negli appunti');
        setTimeout(() => (modalCopyLabel.textContent = 'Copia Link'), 1800);
      });
    };

    detailModal.classList.add('open');
    detailModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function updateModalSaveState(filmId) {
    const saved = savedIds.has(filmId);
    modalSaveLabel.textContent = saved ? 'Salvato' : 'Salva';
  }

  function closeDetail() {
    detailModal.classList.remove('open');
    detailModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeModalFilm = null;
  }

  // ==================== ADD FILM & GITHUB LOGIN MODALS ====================
  function openAdd() {
    if (!ghUser || ghUser.login.toLowerCase() !== ALLOWED_ADMIN) {
      showToast('Solo @wox76 può pubblicare contenuti.');
      return;
    }
    addModal.classList.add('open');
    addModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAdd() {
    addModal.classList.remove('open');
    addModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openLogin() {
    loginError.hidden = true;
    gmailLoginError.hidden = true;
    githubTokenInput.value = '';
    githubLoginModal.classList.add('open');
    githubLoginModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLogin() {
    githubLoginModal.classList.remove('open');
    githubLoginModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.authTab;
      authTabs.forEach(t => {
        const active = t.dataset.authTab === target;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      authPanels.forEach(p => {
        p.hidden = p.dataset.authPanel !== target;
      });
    });
  });

  cancelGmailLogin.addEventListener('click', closeLogin);

  gmailLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = gmailEmailInput.value.trim().toLowerCase();
    const nameInput = gmailNameInput.value.trim();

    if (!email.endsWith('@gmail.com') && !email.endsWith('@googlemail.com')) {
      gmailLoginError.textContent = 'Inserisci un indirizzo Gmail valido (@gmail.com).';
      gmailLoginError.hidden = false;
      return;
    }

    const displayName = nameInput || email.split('@')[0];
    currentUser = {
      provider: 'gmail',
      id: email,
      name: displayName,
      email,
      avatar: makeInitialAvatar(displayName)
    };
    ghUser = null;
    localStorage.setItem(STORAGE_USER, JSON.stringify(currentUser));
    updateAuthUI();
    renderAll();
    closeLogin();
    gmailLoginForm.reset();
    showToast(`Benvenuto ${displayName}! Ora puoi salvare i tuoi preferiti.`);
  });

  githubLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = githubTokenInput.value.trim();
    if (!token) return;

    loginError.hidden = true;
    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = 'Verifica in corso...';

    try {
      const user = await verifyGitHubToken(token);
      ghToken = token;
      ghUser = user;
      currentUser = {
        provider: 'github',
        id: user.login,
        name: user.name || user.login,
        avatar: user.avatar_url
      };
      localStorage.setItem(STORAGE_GH_TOKEN, token);
      localStorage.setItem(STORAGE_USER, JSON.stringify(currentUser));
      updateAuthUI();
      renderAll();
      closeLogin();

      if (user.login.toLowerCase() === ALLOWED_ADMIN) {
        showToast(`Benvenuto @${user.login}! Ora puoi pubblicare su GitHub e salvare preferiti.`);
      } else {
        showToast(`Connesso come @${user.login}! Ora puoi salvare i tuoi preferiti.`);
      }
    } catch (err) {
      loginError.textContent = err.message || 'Errore di autenticazione GitHub.';
      loginError.hidden = false;
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = 'Accedi con GitHub';
    }
  });

  logoutBtn.addEventListener('click', () => {
    ghToken = '';
    ghUser = null;
    currentUser = null;
    localStorage.removeItem(STORAGE_GH_TOKEN);
    localStorage.removeItem(STORAGE_USER);
    updateAuthUI();
    renderAll();
    showToast('Disconnesso');
  });

  addFilmForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = document.getElementById('filmTypeInput').value;
    const episode = document.getElementById('filmEpisodeInput').value.trim();
    const rawTitle = document.getElementById('filmTitleInput').value.trim();
    const fullTitle = episode ? `${rawTitle} — ${episode}` : rawTitle;
    const url = document.getElementById('filmUrlInput').value.trim();
    const ytId = extractYouTubeId(url);
    const customThumb = document.getElementById('filmThumbInput').value.trim();
    const thumbnail = customThumb || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80');
    const category = document.getElementById('filmCategoryInput').value;

    const newFilm = {
      id: ytId || ('gh-' + Date.now()),
      title: fullTitle,
      creator: document.getElementById('filmCreatorInput').value.trim() || 'wox76',
      url,
      platform: document.getElementById('filmPlatformInput').value,
      category,
      type,
      aiModel: document.getElementById('filmModelInput').value.trim() || 'AI Video Model',
      duration: document.getElementById('filmDurationInput').value.trim() || (type === 'Serie TV' ? '1 Episodio' : '5:00'),
      year: new Date().getFullYear(),
      views: 1,
      rating: 9.0,
      featured: false,
      thumbnail,
      description: document.getElementById('filmDescInput').value.trim(),
      tags: [type, category, ...(episode ? [episode] : [])]
    };

    publishSubmitBtn.disabled = true;
    publishSubmitBtn.textContent = 'Pubblicazione su GitHub...';

    try {
      await publishFilmToGitHub(newFilm);
      addFilmForm.reset();
      closeAdd();
      showToast(`"${newFilm.title}" pubblicato su GitHub!`);
      renderAll();
    } catch (err) {
      showToast(err.message || 'Errore durante la pubblicazione su GitHub');
    } finally {
      publishSubmitBtn.disabled = false;
      publishSubmitBtn.textContent = 'Pubblica su GitHub';
    }
  });

  // ==================== EVENTS ====================
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  });

  showAllBackBtn.addEventListener('click', () => {
    activeShowAllSection = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderContent();
  });

  navLinks.forEach(btn => {
    btn.addEventListener('click', () => {
      activeShowAllSection = null;
      navLinks.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentView = btn.dataset.view;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderContent();
    });
  });

  logoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    activeShowAllSection = null;
    resetAllFilters();
    currentView = 'home';
    navLinks.forEach(b => b.classList.toggle('active', b.dataset.view === 'home'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderAll();
  });

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    searchClear.hidden = !searchQuery;
    renderContent();
  });

  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    searchClear.hidden = true;
    renderContent();
  });

  sortSelect.addEventListener('change', () => {
    sortBy = sortSelect.value;
    renderContent();
  });

  if (gameSortSelect) {
    gameSortSelect.addEventListener('change', () => {
      gameSortBy = gameSortSelect.value;
      renderGamesView();
    });
  }

  if (gameMobileOnlyBtn) {
    gameMobileOnlyBtn.addEventListener('click', () => {
      gameMobileOnly = !gameMobileOnly;
      renderGamesView();
    });
  }

  function resetGameFilters() {
    activeGameGenre = 'Tutti';
    gameMobileOnly = false;
    searchQuery = '';
    searchInput.value = '';
    searchClear.hidden = true;
    renderGameGenreChips();
    renderGamesView();
  }

  if (resetGameFiltersBtn) resetGameFiltersBtn.addEventListener('click', resetGameFilters);
  if (gamesEmptyResetBtn) gamesEmptyResetBtn.addEventListener('click', resetGameFilters);

  function resetAllFilters() {
    activeCategory = 'Tutti';
    activePlatform = 'all';
    searchQuery = '';
    searchInput.value = '';
    searchClear.hidden = true;
    renderFilterChips();
    renderContent();
  }

  resetFiltersBtn.addEventListener('click', resetAllFilters);
  emptyResetBtn.addEventListener('click', () => {
    currentView = 'explore';
    navLinks.forEach(b => b.classList.toggle('active', b.dataset.view === 'explore'));
    resetAllFilters();
  });

  closeDetailModal.addEventListener('click', closeDetail);
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) closeDetail();
  });

  openAddModalBtn.addEventListener('click', openAdd);
  closeAddModal.addEventListener('click', closeAdd);
  cancelAddModal.addEventListener('click', closeAdd);
  addModal.addEventListener('click', (e) => {
    if (e.target === addModal) closeAdd();
  });

  openLoginModalBtn.addEventListener('click', openLogin);
  closeLoginModal.addEventListener('click', closeLogin);
  cancelLoginModal.addEventListener('click', closeLogin);
  githubLoginModal.addEventListener('click', (e) => {
    if (e.target === githubLoginModal) closeLogin();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDetail();
      closeAdd();
      closeLogin();
    }
  });

  // ==================== INIT ====================
  updateSavedCount();
  renderAll();
  restartHeroTimer();
  fetchRemoteCatalog();
  fetchGamesCatalog();

  if (ghToken) {
    verifyGitHubToken(ghToken)
      .then(user => {
        ghUser = user;
        updateAuthUI();
      })
      .catch(() => {
        ghToken = '';
        localStorage.removeItem(STORAGE_GH_TOKEN);
        updateAuthUI();
      });
  } else {
    updateAuthUI();
  }
})();
