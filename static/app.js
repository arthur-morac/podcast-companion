const state = {
  activeTab: "continue",
  library: [],
  history: [],
  suggestions: [],
  categories: [],
  discoverLoaded: false,
  notes: [],
  takeaways: {},
  friendsActivity: [],
  myRecommendations: [],
  openPodcastDrawers: {},
  openEpisodeDrawers: {},
  selectedPodcast: null,
  selectedEpisodes: [],
  currentEpisode: null,
  currentPodcast: null,
  currentEpisodeList: [],
  queue: [],
  previousStack: [],
  actionTarget: null,
  isQueueOpen: false,
  isDraggingQueue: false,
  pendingMetaHandler: null,
  artworkColorCache: {},
  detailThemeColor: "#FAF9F6",
  detailStickyBg: "rgba(250, 249, 246, 0.94)",
  detailStickyHex: "#FAF9F6",
  detailStickyIsDark: false,
  playerThemeColor: "#FAF9F6",
  ignorePopoverDismissUntil: 0,
  playbackRates: [1, 1.25, 1.5, 2],
  playbackRateIndex: 0,
  isSeeking: false,
  wasPlayingBeforeSheet: false,
  pendingTimestampSeconds: 0,
  sheetMode: "note",
  speechRecognition: null,
  voiceHistory: [],
  followupTimerId: null,
  voiceSessionActive: false,
  voicePhase: "idle",
  speechPauseTimerId: null,
  consumedResultIndex: 0,
  latestResultCount: 0,
  isAssistantSpeaking: false,
  currentReplyNormalized: "",
  ttsBlobUrl: null,
  soundContext: null,
  recDraftPodcast: null,
  recDraftRating: 5
};

const audioElement = document.getElementById("audio-element");
const ttsAudioElement = new Audio();
ttsAudioElement.playsInline = true;
const toastElement = document.getElementById("toast");
const themeColorMeta = document.getElementById("theme-color-meta");
const statusBarScrim = document.getElementById("status-bar-scrim");
const stickyTopNav = document.getElementById("sticky-top-nav");
const stickyNavTitle = document.getElementById("sticky-nav-title");

const TAB_TITLES = {
  continue: "Accueil",
  discover: "Découvrir",
  notes: "Notes",
  share: "Partager"
};

const homeHeroRow = document.getElementById("home-hero-row");
const topShowsSwipeRow = document.getElementById("top-shows-swipe-row");
const librarySwipeRow = document.getElementById("library-swipe-row");

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.getElementById("clear-search-btn");
const closeSearchBtn = document.getElementById("close-search-btn");
const searchSection = document.getElementById("search-section");
const searchResultsList = document.getElementById("search-results-list");
const discoverFeaturedSection = document.getElementById("discover-featured-section");
const discoverFeaturedRow = document.getElementById("discover-featured-row");
const categoriesContainer = document.getElementById("categories-container");

const podcastDetailOverlay = document.getElementById("podcast-detail-overlay");
const detailColorBackdrop = document.getElementById("detail-color-backdrop");
const detailStickyHeader = document.getElementById("detail-sticky-header");
const detailStickyTitle = document.getElementById("detail-sticky-title");
const backFromDetailBtn = document.getElementById("back-from-detail-btn");
const recommendPodcastBtn = document.getElementById("recommend-podcast-btn");
const toggleSavePodcastBtn = document.getElementById("toggle-save-podcast-btn");
const detailArtwork = document.getElementById("detail-artwork");
const detailTitle = document.getElementById("detail-title");
const detailAuthor = document.getElementById("detail-author");
const detailDescription = document.getElementById("detail-description");
const detailDescToggle = document.getElementById("detail-desc-toggle");
const playLatestBtn = document.getElementById("play-latest-btn");
const episodeCountLabel = document.getElementById("episode-count-label");
const episodesList = document.getElementById("episodes-list");

const playerOverlay = document.getElementById("player-overlay");
const ambientBackdrop = document.getElementById("ambient-backdrop");
const collapsePlayerBtn = document.getElementById("collapse-player-btn");
const playerShareBtn = document.getElementById("player-share-btn");
const playerArtwork = document.getElementById("player-artwork");
const playerEpisodeTitle = document.getElementById("player-episode-title");
const playerPodcastTitle = document.getElementById("player-podcast-title");
const speedBtn = document.getElementById("speed-btn");
const progressSlider = document.getElementById("progress-slider");
const currentTimeLabel = document.getElementById("current-time-label");
const remainingTimeLabel = document.getElementById("remaining-time-label");
const prevBtn = document.getElementById("prev-btn");
const rewindBtn = document.getElementById("rewind-btn");
const forwardBtn = document.getElementById("forward-btn");
const nextBtn = document.getElementById("next-btn");
const playPauseBtn = document.getElementById("play-pause-btn");
const iconPlay = document.getElementById("icon-play");
const iconPause = document.getElementById("icon-pause");
const playerMicCircleBtn = document.getElementById("player-mic-circle-btn");
const playerWriteNoteBtn = document.getElementById("player-write-note-btn");
const queueToggleBtn = document.getElementById("queue-toggle-btn");
const queueCountBadge = document.getElementById("queue-count-badge");
const queueDrawerBackdrop = document.getElementById("queue-drawer-backdrop");
const queueDrawer = document.getElementById("queue-drawer");
const closeQueueDrawerBtn = document.getElementById("close-queue-drawer-btn");
const queueDrawerCount = document.getElementById("queue-drawer-count");
const queueNowArtwork = document.getElementById("queue-now-artwork");
const queueNowTitle = document.getElementById("queue-now-title");
const queueNowPodcast = document.getElementById("queue-now-podcast");
const clearQueueBtn = document.getElementById("clear-queue-btn");
const playerQueueList = document.getElementById("player-queue-list");
const queueTitlePopoverBackdrop = document.getElementById("queue-title-popover-backdrop");
const queueTitlePopover = document.getElementById("queue-title-popover");
const queuePopoverPodcast = document.getElementById("queue-popover-podcast");
const queuePopoverTitle = document.getElementById("queue-popover-title");
const queuePopoverMeta = document.getElementById("queue-popover-meta");

const miniPlayer = document.getElementById("mini-player");
const miniOpenPlayerArea = document.getElementById("mini-open-player-area");
const miniArtwork = document.getElementById("mini-artwork");
const miniEpisodeTitle = document.getElementById("mini-episode-title");
const miniPlayBtn = document.getElementById("mini-play-btn");
const miniIconPlay = document.getElementById("mini-icon-play");
const miniIconPause = document.getElementById("mini-icon-pause");
const miniForwardBtn = document.getElementById("mini-forward-btn");

const notesEmptyState = document.getElementById("notes-empty-state");
const notesContainer = document.getElementById("notes-container");

const friendsList = document.getElementById("friends-list");
const myRecsList = document.getElementById("my-recs-list");
const addRecOpenBtn = document.getElementById("add-rec-open-btn");

const voiceSheetBackdrop = document.getElementById("voice-sheet-backdrop");
const voiceTimestampBadge = document.getElementById("voice-timestamp-badge");
const voiceStatusTitle = document.getElementById("voice-status-title");
const closeVoiceSheetBtn = document.getElementById("close-voice-sheet-btn");
const voiceEpisodeSubtitle = document.getElementById("voice-episode-subtitle");
const voiceStopSendBtn = document.getElementById("voice-stop-send-btn");
const voiceLiveTranscript = document.getElementById("voice-live-transcript");
const voiceReplyBox = document.getElementById("voice-reply-box");

const writtenSheetBackdrop = document.getElementById("written-sheet-backdrop");
const writtenTimestampBadge = document.getElementById("written-timestamp-badge");
const closeWrittenSheetBtn = document.getElementById("close-written-sheet-btn");
const writtenEpisodeSubtitle = document.getElementById("written-episode-subtitle");
const writtenNoteTextarea = document.getElementById("written-note-textarea");
const saveWrittenNoteBtn = document.getElementById("save-written-note-btn");

const recSheetBackdrop = document.getElementById("rec-sheet-backdrop");
const closeRecSheetBtn = document.getElementById("close-rec-sheet-btn");
const recRecentRow = document.getElementById("rec-recent-row");
const recSearchForm = document.getElementById("rec-search-form");
const recSearchInput = document.getElementById("rec-search-input");
const recSearchResults = document.getElementById("rec-search-results");
const recSelectedPreview = document.getElementById("rec-selected-preview");
const recSelectedArt = document.getElementById("rec-selected-art");
const recSelectedTitle = document.getElementById("rec-selected-title");
const recSelectedLink = document.getElementById("rec-selected-link");
const recStarPicker = document.getElementById("rec-star-picker");
const recCommentInput = document.getElementById("rec-comment-input");
const saveRecBtn = document.getElementById("save-rec-btn");

const episodeActionBackdrop = document.getElementById("episode-action-backdrop");
const actionSheetEpTitle = document.getElementById("action-sheet-ep-title");
const closeActionSheetBtn = document.getElementById("close-action-sheet-btn");
const actionPlayNextBtn = document.getElementById("action-play-next-btn");
const actionPlayLastBtn = document.getElementById("action-play-last-btn");

const tabButtons = document.querySelectorAll(".tab-btn");
const tabViews = document.querySelectorAll(".tab-view");


function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.remove("hidden");
  setTimeout(function () {
    toastElement.classList.add("hidden");
  }, 2400);
}


function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "0:00";
  }
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  const secStr = seconds < 10 ? "0" + seconds : String(seconds);
  if (hours > 0) {
    const minStr = minutes < 10 ? "0" + minutes : String(minutes);
    return hours + ":" + minStr + ":" + secStr;
  }
  return minutes + ":" + secStr;
}


function formatDateLabel(rawDate) {
  if (!rawDate) {
    return "";
  }
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return rawDate;
  }
  return parsed.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}


function updateStickyNav() {
  const activeTitle = document.querySelector(".tab-view.active .large-title");
  let isScrolled = false;
  if (activeTitle) {
    const rect = activeTitle.getBoundingClientRect();
    isScrolled = rect.top < 14;
  } else {
    const scrollPos = window.scrollY || document.documentElement.scrollTop || 0;
    isScrolled = scrollPos > 34;
  }

  if (isScrolled) {
    stickyTopNav.classList.add("scrolled");
  } else {
    stickyTopNav.classList.remove("scrolled");
  }

  const allLargeTitles = document.querySelectorAll(".tab-view .large-title");
  for (let i = 0; i < allLargeTitles.length; i++) {
    if (isScrolled) {
      allLargeTitles[i].classList.add("faded");
    } else {
      allLargeTitles[i].classList.remove("faded");
    }
  }
}


function switchTab(tabName) {
  state.activeTab = tabName;
  podcastDetailOverlay.classList.add("hidden");
  stickyNavTitle.textContent = TAB_TITLES[tabName] || "Accueil";

  for (let i = 0; i < tabButtons.length; i++) {
    const btn = tabButtons[i];
    if (btn.dataset.tab === tabName) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  }
  for (let j = 0; j < tabViews.length; j++) {
    const view = tabViews[j];
    if (view.id === "view-" + tabName) {
      view.classList.add("active");
    } else {
      view.classList.remove("active");
    }
  }

  window.scrollTo(0, 0);
  updateStickyNav();

  if (tabName === "discover" && !state.discoverLoaded) {
    loadDiscoverCategories();
  }
}


function buildArtworkColorRgb(artworkUrl) {
  return new Promise(function (resolve) {
    if (!artworkUrl) {
      resolve(null);
      return;
    }
    if (state.artworkColorCache[artworkUrl]) {
      resolve(state.artworkColorCache[artworkUrl]);
      return;
    }

    const img = new Image();
    img.onload = function () {
      try {
        const size = 28;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const pixelData = ctx.getImageData(0, 0, size, size).data;

        const buckets = {};
        let bestBucketKey = "";
        let bestScore = -1;
        let fallbackR = 0;
        let fallbackG = 0;
        let fallbackB = 0;
        let fallbackCount = 0;

        for (let i = 0; i < pixelData.length; i += 4) {
          const r = pixelData[i];
          const g = pixelData[i + 1];
          const b = pixelData[i + 2];
          const a = pixelData[i + 3];
          if (a < 180) {
            continue;
          }

          fallbackR = fallbackR + r;
          fallbackG = fallbackG + g;
          fallbackB = fallbackB + b;
          fallbackCount = fallbackCount + 1;

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const lum = (0.299 * r + 0.587 * g + 0.114 * b);
          if (lum > 238 || lum < 18) {
            continue;
          }

          const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
          const qr = Math.round(r / 24) * 24;
          const qg = Math.round(g / 24) * 24;
          const qb = Math.round(b / 24) * 24;
          const key = qr + "," + qg + "," + qb;

          if (!buckets[key]) {
            buckets[key] = { sumR: 0, sumG: 0, sumB: 0, count: 0, weight: 0 };
          }
          const bucket = buckets[key];
          bucket.sumR = bucket.sumR + r;
          bucket.sumG = bucket.sumG + g;
          bucket.sumB = bucket.sumB + b;
          bucket.count = bucket.count + 1;
          bucket.weight = bucket.weight + (0.4 + sat * 2.2);

          if (bucket.weight > bestScore) {
            bestScore = bucket.weight;
            bestBucketKey = key;
          }
        }

        let resultColor = null;
        if (bestBucketKey && buckets[bestBucketKey] && buckets[bestBucketKey].count > 0) {
          const winner = buckets[bestBucketKey];
          resultColor = {
            r: Math.round(winner.sumR / winner.count),
            g: Math.round(winner.sumG / winner.count),
            b: Math.round(winner.sumB / winner.count)
          };
        } else if (fallbackCount > 0) {
          resultColor = {
            r: Math.round(fallbackR / fallbackCount),
            g: Math.round(fallbackG / fallbackCount),
            b: Math.round(fallbackB / fallbackCount)
          };
        }

        if (resultColor) {
          state.artworkColorCache[artworkUrl] = resultColor;
        }
        resolve(resultColor);
      } catch (e) {
        resolve(null);
      }
    };
    img.onerror = function () {
      resolve(null);
    };
    img.src = "/api/artwork-proxy?url=" + encodeURIComponent(artworkUrl);
  });
}


function toTwoDigitHex(value) {
  const clamped = Math.max(0, Math.min(255, Math.round(value)));
  const hex = clamped.toString(16);
  if (hex.length === 1) {
    return "0" + hex;
  }
  return hex;
}


function rgbToHex(r, g, b) {
  return "#" + toTwoDigitHex(r) + toTwoDigitHex(g) + toTwoDigitHex(b);
}


function blendRgbOverCream(r, g, b, alpha) {
  const inv = 1 - alpha;
  const outR = Math.round(250 * inv + r * alpha);
  const outG = Math.round(249 * inv + g * alpha);
  const outB = Math.round(246 * inv + b * alpha);
  return { r: outR, g: outG, b: outB };
}


function computeHexLuminance(hexColor) {
  if (!hexColor || hexColor.charAt(0) !== "#" || hexColor.length !== 7) {
    return 250;
  }
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}


function setPageThemeColor(hexColor) {
  const color = hexColor || "#FAF9F6";
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", color);
  }
  document.documentElement.style.backgroundColor = color;
  document.body.style.backgroundColor = color;
  if (statusBarScrim) {
    const lum = computeHexLuminance(color);
    if (lum > 180) {
      statusBarScrim.style.opacity = color === "#FAF9F6" ? "1" : "0.75";
    } else if (lum > 120) {
      statusBarScrim.style.opacity = "0.45";
    } else {
      statusBarScrim.style.opacity = "0";
    }
  }
}


function syncActiveOverlayThemeColor() {
  if (!playerOverlay.classList.contains("hidden")) {
    setPageThemeColor(state.playerThemeColor || "#FAF9F6");
    return;
  }
  if (!podcastDetailOverlay.classList.contains("hidden")) {
    if (detailStickyHeader && detailStickyHeader.classList.contains("scrolled")) {
      setPageThemeColor(state.detailStickyHex || "#FAF9F6");
    } else if (podcastDetailOverlay.scrollTop > 220) {
      setPageThemeColor("#FAF9F6");
    } else {
      setPageThemeColor(state.detailThemeColor || "#FAF9F6");
    }
    return;
  }
  setPageThemeColor("#FAF9F6");
}


function updateDetailStickyHeader() {
  if (!detailStickyHeader || podcastDetailOverlay.classList.contains("hidden")) {
    return;
  }
  const headerRect = detailStickyHeader.getBoundingClientRect();
  const titleRect = detailTitle.getBoundingClientRect();
  const isScrolled = podcastDetailOverlay.scrollTop > 10 && titleRect.bottom <= headerRect.bottom + 4;

  if (isScrolled) {
    detailStickyHeader.classList.add("scrolled");
    detailStickyHeader.style.backgroundColor = state.detailStickyBg;
    detailStickyHeader.classList.toggle("light-text", state.detailStickyIsDark);
    detailStickyHeader.classList.toggle("dark-text", !state.detailStickyIsDark);
  } else {
    detailStickyHeader.classList.remove("scrolled", "light-text", "dark-text");
    detailStickyHeader.style.backgroundColor = "";
  }
  syncActiveOverlayThemeColor();
}


function applyDetailArtworkTheme(artworkUrl, expectedFeedUrl) {
  detailColorBackdrop.style.background = "";
  detailColorBackdrop.style.opacity = "0";
  detailArtwork.style.boxShadow = "";
  state.detailThemeColor = "#FAF9F6";
  state.detailStickyBg = "rgba(250, 249, 246, 0.94)";
  state.detailStickyHex = "#FAF9F6";
  state.detailStickyIsDark = false;
  updateDetailStickyHeader();

  if (!artworkUrl) {
    return;
  }

  buildArtworkColorRgb(artworkUrl).then(function (rgb) {
    if (!rgb) {
      return;
    }
    if (expectedFeedUrl && state.selectedPodcast && state.selectedPodcast.feed_url !== expectedFeedUrl) {
      return;
    }
    const r = rgb.r;
    const g = rgb.g;
    const b = rgb.b;
    const topWash = "rgba(" + r + ", " + g + ", " + b + ", 0.38)";
    const midWash = "rgba(" + r + ", " + g + ", " + b + ", 0.16)";
    const glowWash = "rgba(" + r + ", " + g + ", " + b + ", 0.42)";
    detailColorBackdrop.style.background =
      "radial-gradient(circle at 50% 130px, " + glowWash + " 0%, rgba(" + r + ", " + g + ", " + b + ", 0) 68%), " +
      "linear-gradient(180deg, " + topWash + " 0%, " + midWash + " 58%, rgba(250, 249, 246, 0) 100%)";
    detailColorBackdrop.style.opacity = "1";
    detailArtwork.style.boxShadow = "0 16px 36px -10px rgba(" + r + ", " + g + ", " + b + ", 0.45)";

    const blended = blendRgbOverCream(r, g, b, 0.38);
    state.detailThemeColor = rgbToHex(blended.r, blended.g, blended.b);

    const stickyLum = 0.299 * r + 0.587 * g + 0.114 * b;
    state.detailStickyBg = "rgba(" + r + ", " + g + ", " + b + ", 0.92)";
    state.detailStickyHex = rgbToHex(r, g, b);
    state.detailStickyIsDark = stickyLum < 165;
    updateDetailStickyHeader();
  });
}


function applyPlayerAmbientTheme(artworkUrl) {
  ambientBackdrop.style.background = "";
  ambientBackdrop.style.opacity = "0";
  state.playerThemeColor = "#FAF9F6";
  syncActiveOverlayThemeColor();

  if (!artworkUrl) {
    return;
  }
  buildArtworkColorRgb(artworkUrl).then(function (rgb) {
    if (!rgb) {
      return;
    }
    const r = rgb.r;
    const g = rgb.g;
    const b = rgb.b;
    ambientBackdrop.style.background =
      "radial-gradient(circle at 50% 24%, rgba(" + r + ", " + g + ", " + b + ", 0.32) 0%, rgba(" + r + ", " + g + ", " + b + ", 0.12) 46%, rgba(250, 249, 246, 0) 78%), " +
      "linear-gradient(180deg, rgba(" + r + ", " + g + ", " + b + ", 0.34) 0%, rgba(" + r + ", " + g + ", " + b + ", 0.12) 34%, rgba(250, 249, 246, 0) 72%)";
    ambientBackdrop.style.opacity = "1";

    const blended = blendRgbOverCream(r, g, b, 0.34);
    state.playerThemeColor = rgbToHex(blended.r, blended.g, blended.b);
    syncActiveOverlayThemeColor();
  });
}


function buildRichDarkGradientFromRgb(rgb) {
  const lum = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  const maxLum = 118;
  let scale = 1;
  if (lum > maxLum && lum > 0) {
    scale = maxLum / lum;
  }
  const r1 = Math.max(18, Math.round(rgb.r * scale));
  const g1 = Math.max(18, Math.round(rgb.g * scale));
  const b1 = Math.max(24, Math.round(rgb.b * scale));
  const r2 = Math.max(12, Math.round(r1 * 0.62));
  const g2 = Math.max(12, Math.round(g1 * 0.62));
  const b2 = Math.max(16, Math.round(b1 * 0.62));
  return "linear-gradient(135deg, rgb(" + r1 + ", " + g1 + ", " + b1 + ") 0%, rgb(" + r2 + ", " + g2 + ", " + b2 + ") 100%)";
}


function applyRichCardBackground(cardElement, artworkUrl, fallbackGradient) {
  if (fallbackGradient) {
    cardElement.style.background = fallbackGradient;
  }
  if (!artworkUrl) {
    return;
  }
  buildArtworkColorRgb(artworkUrl).then(function (rgb) {
    if (!rgb) {
      return;
    }
    cardElement.style.background = buildRichDarkGradientFromRgb(rgb);
  });
}


function openFullPlayer() {
  if (!state.currentEpisode) {
    return;
  }
  playerOverlay.style.transition = "";
  playerOverlay.style.transform = "";
  playerOverlay.scrollTop = 0;
  playerOverlay.classList.remove("hidden");
  const art = state.currentEpisode.artwork || (state.currentPodcast ? state.currentPodcast.artwork : "");
  applyPlayerAmbientTheme(art);
}


function closeFullPlayer() {
  closeQueueDrawer();
  hideQueueTitlePopover();
  playerOverlay.style.transition = "";
  playerOverlay.style.transform = "";
  playerOverlay.classList.add("hidden");
  syncActiveOverlayThemeColor();
}


function updateProgressSliderFill(pctValue) {
  const safePct = Math.max(0, Math.min(100, Number(pctValue) || 0));
  progressSlider.style.setProperty("--progress-pct", safePct + "%");
}


function closePodcastDetail() {
  podcastDetailOverlay.style.transition = "";
  podcastDetailOverlay.style.transform = "";
  podcastDetailOverlay.classList.add("hidden");
  syncActiveOverlayThemeColor();
}


function attachSwipeGesture(element, options) {
  if (!element) {
    return;
  }
  const direction = options.direction || "down";
  const threshold = options.threshold || 80;
  const edgeStartMaxX = options.edgeStartMaxX || 0;
  const ignoreSelector = options.ignoreSelector || "";
  const animateElement = options.animateElement || null;
  const canStart = options.canStart || null;
  const onTrigger = options.onTrigger;

  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let currentDelta = 0;
  let isTracking = false;
  let isSwiping = false;

  element.addEventListener("touchstart", function (event) {
    if (event.touches.length !== 1) {
      isTracking = false;
      return;
    }
    if (canStart && !canStart()) {
      isTracking = false;
      return;
    }
    if (ignoreSelector && event.target && event.target.closest(ignoreSelector)) {
      isTracking = false;
      return;
    }
    const clientX = event.touches[0].clientX;
    if (edgeStartMaxX > 0) {
      const rect = element.getBoundingClientRect();
      if (clientX - rect.left > edgeStartMaxX) {
        isTracking = false;
        return;
      }
    }
    startX = clientX;
    startY = event.touches[0].clientY;
    startTime = Date.now();
    currentDelta = 0;
    isTracking = true;
    isSwiping = false;
  }, { passive: true });

  element.addEventListener("touchmove", function (event) {
    if (!isTracking || event.touches.length !== 1) {
      return;
    }
    const touch = event.touches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;

    let primary = 0;
    let secondary = 0;
    if (direction === "down") {
      primary = dy;
      secondary = Math.abs(dx);
    } else if (direction === "up") {
      primary = -dy;
      secondary = Math.abs(dx);
    } else if (direction === "right") {
      primary = dx;
      secondary = Math.abs(dy);
    }

    if (!isSwiping) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        return;
      }
      if (primary > 0 && primary > secondary * 1.25) {
        isSwiping = true;
        if (animateElement) {
          animateElement.style.transition = "none";
        }
      } else {
        isTracking = false;
        return;
      }
    }

    currentDelta = Math.max(0, primary);
    if (animateElement) {
      if (direction === "right") {
        animateElement.style.transform = "translateX(" + currentDelta + "px)";
      } else if (direction === "down") {
        animateElement.style.transform = "translateY(" + currentDelta + "px)";
      }
    }
    if (event.cancelable) {
      event.preventDefault();
    }
  }, { passive: false });

  function finishSwipe() {
    if (!isTracking) {
      return;
    }
    isTracking = false;
    if (!isSwiping) {
      return;
    }
    isSwiping = false;
    const elapsed = Date.now() - startTime;
    const isFastFlick = elapsed < 260 && currentDelta > 36;
    const shouldTrigger = currentDelta > threshold || isFastFlick;

    if (!animateElement) {
      if (shouldTrigger && onTrigger) {
        onTrigger();
      }
      return;
    }

    animateElement.style.transition = "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)";
    if (shouldTrigger) {
      if (direction === "right") {
        animateElement.style.transform = "translateX(100%)";
      } else {
        animateElement.style.transform = "translateY(100%)";
      }
      setTimeout(function () {
        animateElement.style.transition = "";
        animateElement.style.transform = "";
        if (onTrigger) {
          onTrigger();
        }
      }, 200);
    } else {
      animateElement.style.transform = "translate3d(0, 0, 0)";
    }
  }

  element.addEventListener("touchend", finishSwipe);
  element.addEventListener("touchcancel", finishSwipe);
}


function setupNavigationSwipes() {
  attachSwipeGesture(playerOverlay, {
    direction: "down",
    threshold: 85,
    ignoreSelector: "#progress-slider, input, button, .queue-drag-handle, .queue-list, .queue-drawer",
    animateElement: playerOverlay,
    canStart: function () {
      return !playerOverlay.classList.contains("hidden") && !state.isQueueOpen && playerOverlay.scrollTop <= 4;
    },
    onTrigger: closeFullPlayer
  });

  attachSwipeGesture(queueDrawer, {
    direction: "down",
    threshold: 70,
    ignoreSelector: ".queue-drag-handle, button",
    animateElement: queueDrawer,
    canStart: function () {
      return !state.isDraggingQueue && state.isQueueOpen && playerQueueList.scrollTop <= 2;
    },
    onTrigger: closeQueueDrawer
  });

  attachSwipeGesture(podcastDetailOverlay, {
    direction: "right",
    threshold: 80,
    edgeStartMaxX: 32,
    ignoreSelector: "button, a, input",
    animateElement: podcastDetailOverlay,
    canStart: function () {
      return !podcastDetailOverlay.classList.contains("hidden");
    },
    onTrigger: closePodcastDetail
  });

  attachSwipeGesture(miniPlayer, {
    direction: "up",
    threshold: 32,
    ignoreSelector: "button",
    canStart: function () {
      return !miniPlayer.classList.contains("hidden") && Boolean(state.currentEpisode);
    },
    onTrigger: openFullPlayer
  });

  const voiceSheet = voiceSheetBackdrop.querySelector(".bottom-sheet");
  attachSwipeGesture(voiceSheet, {
    direction: "down",
    threshold: 70,
    ignoreSelector: "button, input, textarea",
    animateElement: voiceSheet,
    canStart: function () {
      return !voiceSheetBackdrop.classList.contains("hidden");
    },
    onTrigger: function () {
      closeVoiceSheet(true);
    }
  });

  const writtenSheet = writtenSheetBackdrop.querySelector(".bottom-sheet");
  attachSwipeGesture(writtenSheet, {
    direction: "down",
    threshold: 70,
    ignoreSelector: "button, input, textarea",
    animateElement: writtenSheet,
    canStart: function () {
      return !writtenSheetBackdrop.classList.contains("hidden");
    },
    onTrigger: function () {
      closeWrittenNoteSheet(true);
    }
  });

  const recSheet = recSheetBackdrop.querySelector(".bottom-sheet");
  attachSwipeGesture(recSheet, {
    direction: "down",
    threshold: 70,
    ignoreSelector: "button, input, textarea, .rec-recent-row, .rec-search-results",
    animateElement: recSheet,
    canStart: function () {
      return !recSheetBackdrop.classList.contains("hidden");
    },
    onTrigger: function () {
      recSheetBackdrop.classList.add("hidden");
    }
  });

  const actionGroup = episodeActionBackdrop.querySelector(".glass-action-container");
  attachSwipeGesture(actionGroup, {
    direction: "down",
    threshold: 55,
    ignoreSelector: "button",
    animateElement: actionGroup,
    canStart: function () {
      return !episodeActionBackdrop.classList.contains("hidden");
    },
    onTrigger: function () {
      episodeActionBackdrop.classList.add("hidden");
    }
  });
}


function updatePlayButtonsUI() {
  const isPlaying = !audioElement.paused && !audioElement.ended;
  if (isPlaying) {
    iconPlay.classList.add("hidden");
    iconPause.classList.remove("hidden");
    miniIconPlay.classList.add("hidden");
    miniIconPause.classList.remove("hidden");
    playerArtwork.classList.add("is-playing");
  } else {
    iconPlay.classList.remove("hidden");
    iconPause.classList.add("hidden");
    miniIconPlay.classList.remove("hidden");
    miniIconPause.classList.add("hidden");
    playerArtwork.classList.remove("is-playing");
  }
}


function updateMediaSession() {
  if (!("mediaSession" in navigator) || !state.currentEpisode) {
    return;
  }
  const artworkUrl = state.currentEpisode.artwork || (state.currentPodcast ? state.currentPodcast.artwork : "");
  const artworkList = artworkUrl ? [{ src: artworkUrl, sizes: "512x512", type: "image/jpeg" }] : [];
  navigator.mediaSession.metadata = new MediaMetadata({
    title: state.currentEpisode.title,
    artist: state.currentPodcast ? state.currentPodcast.title : "Podcast",
    album: state.currentPodcast ? state.currentPodcast.author : "",
    artwork: artworkList
  });
  navigator.mediaSession.setActionHandler("play", function () {
    audioElement.play();
  });
  navigator.mediaSession.setActionHandler("pause", function () {
    audioElement.pause();
  });
  navigator.mediaSession.setActionHandler("seekbackward", function () {
    seekRelative(-15);
  });
  navigator.mediaSession.setActionHandler("seekforward", function () {
    seekRelative(15);
  });
  navigator.mediaSession.setActionHandler("previoustrack", function () {
    handlePrevTrack();
  });
  navigator.mediaSession.setActionHandler("nexttrack", function () {
    handleNextTrack();
  });
}


function findNextEpisodeForCurrent() {
  if (state.queue.length > 0 && state.queue[0] && state.queue[0].episode) {
    return state.queue[0].episode;
  }
  if (!state.currentEpisode || state.currentEpisodeList.length === 0) {
    return null;
  }
  for (let i = 0; i < state.currentEpisodeList.length; i++) {
    if (state.currentEpisodeList[i].audio_url === state.currentEpisode.audio_url) {
      if (i + 1 < state.currentEpisodeList.length) {
        return state.currentEpisodeList[i + 1];
      }
      if (i > 0) {
        return state.currentEpisodeList[i - 1];
      }
    }
  }
  return null;
}


async function syncHistoryToServer(isCompleted, snapshot) {
  const ep = snapshot && snapshot.episode ? snapshot.episode : state.currentEpisode;
  const pod = snapshot && snapshot.podcast ? snapshot.podcast : state.currentPodcast;
  if (!ep || !ep.audio_url) {
    return;
  }
  const rawPos = snapshot && typeof snapshot.position === "number" ? snapshot.position : audioElement.currentTime;
  const rawDur = snapshot && typeof snapshot.duration === "number" ? snapshot.duration : audioElement.duration;
  const pos = Math.floor(rawPos || 0);
  const dur = Number.isFinite(rawDur) ? Math.floor(rawDur) : 0;
  const completedFlag = Boolean(isCompleted) || (dur > 0 && pos / dur >= 0.95);
  const nextEp = findNextEpisodeForCurrent();

  const payload = {
    audio_url: ep.audio_url,
    episode_title: ep.title,
    podcast_title: pod ? pod.title : "Podcast",
    podcast_author: pod ? pod.author : "",
    podcast_artwork: ep.artwork || (pod ? pod.artwork : ""),
    feed_url: pod ? pod.feed_url : "",
    position_seconds: pos,
    duration_seconds: dur,
    completed: completedFlag,
    next_episode: nextEp
  };

  try {
    await fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    await loadHistory();
  } catch (e) {}
}


async function loadQueue() {
  try {
    const response = await fetch("/api/queue");
    const data = await response.json();
    state.queue = data.items || [];
    renderQueue();
  } catch (e) {}
}


async function saveQueue() {
  renderQueue();
  try {
    await fetch("/api/queue", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: state.queue })
    });
  } catch (e) {}
}


function buildQueueEntry(episode, podcast) {
  return {
    episode: {
      title: episode.title,
      audio_url: episode.audio_url,
      artwork: episode.artwork || (podcast ? podcast.artwork : ""),
      duration: episode.duration || "",
      pub_date: episode.pub_date || "",
      transcript_url: episode.transcript_url || ""
    },
    podcast: {
      title: podcast ? podcast.title : "Podcast",
      author: podcast ? podcast.author : "",
      artwork: podcast ? podcast.artwork : "",
      feed_url: podcast ? podcast.feed_url : ""
    }
  };
}


function replaceQueueWithEpisodesAfter(clickedIndex, episodeList, podcast) {
  const nextQueue = [];
  if (episodeList && episodeList.length > 0 && clickedIndex >= 0) {
    for (let k = clickedIndex + 1; k < episodeList.length; k++) {
      nextQueue.push(buildQueueEntry(episodeList[k], podcast));
    }
  }
  state.queue = nextQueue;
  saveQueue();
}


async function addToQueue(episode, podcast, positionMode) {
  const queueEntry = buildQueueEntry(episode, podcast);

  if (positionMode === "top") {
    state.queue.unshift(queueEntry);
    showToast("Ajouté en haut de la file");
  } else {
    state.queue.push(queueEntry);
    showToast("Ajouté en fin de file");
  }
  await saveQueue();
}


function updateQueueNowCard() {
  if (!state.currentEpisode) {
    queueNowTitle.textContent = "Aucun épisode";
    queueNowPodcast.textContent = "";
    queueNowArtwork.src = "/static/icon.svg";
    return;
  }
  const art = state.currentEpisode.artwork || (state.currentPodcast ? state.currentPodcast.artwork : "") || "/static/icon.svg";
  queueNowArtwork.src = art;
  queueNowTitle.textContent = state.currentEpisode.title || "Épisode";
  queueNowPodcast.textContent = state.currentPodcast ? state.currentPodcast.title : "Podcast";
}


function openQueueDrawer() {
  if (!state.currentEpisode) {
    return;
  }
  state.isQueueOpen = true;
  updateQueueNowCard();
  queueDrawer.style.transition = "";
  queueDrawer.style.transform = "";
  playerQueueList.scrollTop = 0;
  queueDrawerBackdrop.classList.remove("hidden");
  queueToggleBtn.classList.add("active");
  queueToggleBtn.setAttribute("aria-expanded", "true");
}


function closeQueueDrawer() {
  state.isQueueOpen = false;
  hideQueueTitlePopover();
  queueDrawer.style.transition = "";
  queueDrawer.style.transform = "";
  queueDrawerBackdrop.classList.add("hidden");
  queueToggleBtn.classList.remove("active");
  queueToggleBtn.setAttribute("aria-expanded", "false");
}


function toggleQueueDrawer() {
  if (state.isQueueOpen) {
    closeQueueDrawer();
  } else {
    openQueueDrawer();
  }
}


function showQueueTitlePopover(entry, anchorElement) {
  if (!entry || !entry.episode) {
    return;
  }
  queuePopoverPodcast.textContent = entry.podcast ? entry.podcast.title : "Podcast";
  queuePopoverTitle.textContent = entry.episode.title || "";
  const parts = [];
  if (entry.episode.pub_date) {
    parts.push(formatDateLabel(entry.episode.pub_date));
  }
  if (entry.episode.duration) {
    parts.push(entry.episode.duration);
  }
  queuePopoverMeta.textContent = parts.join(" • ");
  if (parts.length === 0) {
    queuePopoverMeta.classList.add("hidden");
  } else {
    queuePopoverMeta.classList.remove("hidden");
  }

  state.ignorePopoverDismissUntil = Date.now() + 260;
  queueTitlePopoverBackdrop.classList.remove("hidden");

  if (anchorElement) {
    const rect = anchorElement.getBoundingClientRect();
    const popRect = queueTitlePopover.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    let targetTop = rect.top - popRect.height - 10;
    if (targetTop < 24) {
      targetTop = rect.bottom + 10;
    }
    if (targetTop + popRect.height > viewportHeight - 24) {
      targetTop = Math.max(24, Math.floor((viewportHeight - popRect.height) / 2));
    }
    queueTitlePopover.style.top = targetTop + "px";
  }
}


function hideQueueTitlePopover() {
  queueTitlePopoverBackdrop.classList.add("hidden");
  queueTitlePopover.style.top = "";
}


function attachQueueDragHandler(handle, row) {
  handle.addEventListener("touchstart", function (touchEvent) {
    if (touchEvent.cancelable) {
      touchEvent.preventDefault();
    }
    touchEvent.stopPropagation();
  }, { passive: false });

  handle.addEventListener("pointerdown", function (startEvent) {
    if (startEvent.button && startEvent.button !== 0) {
      return;
    }
    if (state.isDraggingQueue) {
      return;
    }
    startEvent.preventDefault();
    startEvent.stopPropagation();

    const rowNodeList = playerQueueList.querySelectorAll(".queue-item");
    const rows = Array.prototype.slice.call(rowNodeList);
    const startIndex = rows.indexOf(row);
    if (startIndex < 0) {
      return;
    }

    state.isDraggingQueue = true;
    const startY = startEvent.clientY;
    const startScrollTop = playerQueueList.scrollTop;
    const listRect = playerQueueList.getBoundingClientRect();

    const rects = [];
    for (let i = 0; i < rows.length; i++) {
      const rect = rows[i].getBoundingClientRect();
      rects.push({
        top: rect.top,
        height: rect.height,
        centerY: rect.top + rect.height / 2
      });
    }

    let rowStep = rects[startIndex].height + 8;
    if (rows.length > 1) {
      rowStep = rects[1].top - rects[0].top;
    }

    const dropSlot = document.createElement("div");
    dropSlot.className = "queue-drop-slot";
    const firstRowTopOffset = rects[0].top - listRect.top + startScrollTop;
    dropSlot.style.top = firstRowTopOffset + "px";
    dropSlot.style.height = rects[startIndex].height + "px";
    dropSlot.style.transform = "translate3d(0, " + (startIndex * rowStep) + "px, 0)";
    playerQueueList.appendChild(dropSlot);

    for (let j = 0; j < rows.length; j++) {
      if (j !== startIndex) {
        rows[j].classList.add("queue-item-shifting");
      }
    }

    row.classList.add("dragging");
    row.style.transform = "translate3d(0, 0px, 0) scale(1.03)";

    if (navigator.vibrate) {
      try {
        navigator.vibrate(10);
      } catch (e) {}
    }

    let targetIndex = startIndex;
    let latestClientY = startY;
    let autoScrollRaf = null;
    let isFinished = false;

    function updatePositions() {
      const scrollDelta = playerQueueList.scrollTop - startScrollTop;
      const rawDy = latestClientY - startY + scrollDelta;
      const minDy = (0 - startIndex) * rowStep - 12;
      const maxDy = (rows.length - 1 - startIndex) * rowStep + 12;
      const clampedDy = Math.max(minDy, Math.min(maxDy, rawDy));

      row.style.transform = "translate3d(0, " + clampedDy + "px, 0) scale(1.03)";

      const dragCenterY = rects[startIndex].centerY + clampedDy;
      let nextTarget = startIndex;
      if (clampedDy < 0) {
        for (let k = startIndex - 1; k >= 0; k--) {
          if (dragCenterY < rects[k].centerY) {
            nextTarget = k;
          }
        }
      } else if (clampedDy > 0) {
        for (let k = startIndex + 1; k < rows.length; k++) {
          if (dragCenterY > rects[k].centerY) {
            nextTarget = k;
          }
        }
      }

      if (nextTarget !== targetIndex) {
        targetIndex = nextTarget;
        dropSlot.style.transform = "translate3d(0, " + (targetIndex * rowStep) + "px, 0)";

        for (let k = 0; k < rows.length; k++) {
          if (k === startIndex) {
            continue;
          }
          if (targetIndex < startIndex && k >= targetIndex && k < startIndex) {
            rows[k].style.transform = "translate3d(0, " + rowStep + "px, 0)";
          } else if (targetIndex > startIndex && k > startIndex && k <= targetIndex) {
            rows[k].style.transform = "translate3d(0, " + (-rowStep) + "px, 0)";
          } else {
            rows[k].style.transform = "translate3d(0, 0px, 0)";
          }
        }
      }
    }

    function stepAutoScroll() {
      if (isFinished) {
        return;
      }
      const currentListRect = playerQueueList.getBoundingClientRect();
      const edgeZone = 38;
      let scrollStep = 0;
      if (latestClientY < currentListRect.top + edgeZone) {
        scrollStep = -6;
      } else if (latestClientY > currentListRect.bottom - edgeZone) {
        scrollStep = 6;
      }
      if (scrollStep !== 0) {
        const beforeTop = playerQueueList.scrollTop;
        playerQueueList.scrollTop = beforeTop + scrollStep;
        if (playerQueueList.scrollTop !== beforeTop) {
          updatePositions();
        }
        autoScrollRaf = requestAnimationFrame(stepAutoScroll);
      } else {
        autoScrollRaf = null;
      }
    }

    function onPointerMove(moveEvent) {
      if (isFinished) {
        return;
      }
      latestClientY = moveEvent.clientY;
      updatePositions();

      const currentListRect = playerQueueList.getBoundingClientRect();
      const nearTop = latestClientY < currentListRect.top + 38;
      const nearBottom = latestClientY > currentListRect.bottom - 38;
      if ((nearTop || nearBottom) && !autoScrollRaf) {
        autoScrollRaf = requestAnimationFrame(stepAutoScroll);
      }
    }

    async function onPointerUp() {
      if (isFinished) {
        return;
      }
      isFinished = true;

      if (autoScrollRaf) {
        cancelAnimationFrame(autoScrollRaf);
        autoScrollRaf = null;
      }

      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);

      const landingDy = (targetIndex - startIndex) * rowStep;
      row.style.transition = "transform 0.17s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.17s ease";
      row.style.transform = "translate3d(0, " + landingDy + "px, 0) scale(1)";
      row.classList.remove("dragging");

      setTimeout(async function () {
        state.isDraggingQueue = false;
        if (dropSlot.parentNode) {
          dropSlot.parentNode.removeChild(dropSlot);
        }
        for (let k = 0; k < rows.length; k++) {
          rows[k].classList.remove("queue-item-shifting");
          rows[k].style.transform = "";
          rows[k].style.transition = "";
        }

        if (targetIndex !== startIndex && state.queue[startIndex]) {
          const movedItem = state.queue.splice(startIndex, 1)[0];
          state.queue.splice(targetIndex, 0, movedItem);
          await saveQueue();
        }
      }, 175);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  });
}


function renderQueue() {
  playerQueueList.innerHTML = "";
  updateQueueNowCard();

  const count = state.queue.length;
  if (count > 0) {
    queueCountBadge.textContent = count > 99 ? "99+" : String(count);
    queueCountBadge.classList.remove("hidden");
    queueDrawerCount.textContent = count === 1 ? "1 épisode" : count + " épisodes";
  } else {
    queueCountBadge.classList.add("hidden");
    queueDrawerCount.textContent = "";
  }

  if (count === 0) {
    clearQueueBtn.classList.add("hidden");
    const empty = document.createElement("div");
    empty.className = "queue-empty-state muted-label";
    empty.textContent = "Aucun épisode à suivre. Glissez un épisode ou touchez ••• pour l'ajouter.";
    playerQueueList.appendChild(empty);
    return;
  }

  clearQueueBtn.classList.remove("hidden");
  for (let i = 0; i < state.queue.length; i++) {
    const entry = state.queue[i];
    const row = document.createElement("div");
    row.className = "queue-item";
    row.dataset.queueIndex = String(i);

    const handle = document.createElement("div");
    handle.className = "queue-drag-handle";
    handle.setAttribute("aria-label", "Maintenir et glisser pour réorganiser");
    handle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="16" x2="20" y2="16"></line></svg>';
    attachQueueDragHandler(handle, row);

    const img = document.createElement("img");
    img.src = entry.episode.artwork || entry.podcast.artwork || "/static/icon.svg";
    img.alt = entry.episode.title;

    const meta = document.createElement("div");
    meta.className = "queue-item-meta";
    const title = document.createElement("div");
    title.className = "queue-item-title";
    title.textContent = entry.episode.title;
    const sub = document.createElement("div");
    sub.className = "queue-item-sub";
    sub.textContent = entry.podcast.title;
    meta.appendChild(title);
    meta.appendChild(sub);

    let pressTimer = null;
    let pressStartX = 0;
    let pressStartY = 0;
    let didLongPress = false;

    function clearLongPressTimer() {
      if (pressTimer) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
      row.classList.remove("pressing");
    }

    meta.addEventListener("pointerdown", function (ev) {
      if (ev.button && ev.button !== 0) {
        return;
      }
      pressStartX = ev.clientX;
      pressStartY = ev.clientY;
      didLongPress = false;
      row.classList.add("pressing");
      pressTimer = setTimeout(function () {
        pressTimer = null;
        didLongPress = true;
        row.classList.remove("pressing");
        showQueueTitlePopover(entry, row);
      }, 420);
    });

    meta.addEventListener("pointermove", function (ev) {
      if (!pressTimer) {
        return;
      }
      const dx = Math.abs(ev.clientX - pressStartX);
      const dy = Math.abs(ev.clientY - pressStartY);
      if (dx > 10 || dy > 10) {
        clearLongPressTimer();
      }
    });

    meta.addEventListener("pointerup", function () {
      if (didLongPress) {
        state.ignorePopoverDismissUntil = Date.now() + 260;
      }
      clearLongPressTimer();
    });

    meta.addEventListener("pointercancel", clearLongPressTimer);
    meta.addEventListener("contextmenu", function (ev) {
      ev.preventDefault();
    });

    meta.addEventListener("click", function () {
      if (didLongPress) {
        didLongPress = false;
        return;
      }
      const picked = state.queue.splice(i, 1)[0];
      playEpisode(picked.episode, picked.podcast, 0, undefined, {
        keepOverlayClosed: playerOverlay.classList.contains("hidden")
      });
      saveQueue();
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "queue-ctrl-btn";
    removeBtn.setAttribute("aria-label", "Retirer de la file");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", async function (event) {
      event.stopPropagation();
      state.queue.splice(i, 1);
      await saveQueue();
    });

    row.appendChild(img);
    row.appendChild(meta);
    row.appendChild(removeBtn);
    row.appendChild(handle);
    playerQueueList.appendChild(row);
  }
}


function handlePrevTrack() {
  if (!state.currentEpisode) {
    return;
  }
  if (audioElement.currentTime > 3) {
    audioElement.currentTime = 0;
    return;
  }
  if (state.previousStack.length > 0) {
    const prevItem = state.previousStack.pop();
    playEpisode(prevItem.episode, prevItem.podcast, prevItem.position, undefined, {
      skipPrevPush: true,
      keepOverlayClosed: playerOverlay.classList.contains("hidden")
    });
    return;
  }
  audioElement.currentTime = 0;
}


function handleNextTrack(options) {
  const opts = options || {};
  if (state.queue.length > 0) {
    const nextItem = state.queue.shift();
    playEpisode(nextItem.episode, nextItem.podcast, 0, undefined, {
      keepOverlayClosed: playerOverlay.classList.contains("hidden")
    });
    saveQueue();
    return true;
  }
  if (!opts.silentIfEmpty) {
    showToast("File d'attente vide");
  }
  return false;
}


function prepareEpisodeTranscript(episode, podcast) {
  if (!episode || !episode.audio_url) {
    return;
  }
  fetch("/api/transcript/prepare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      audio_url: episode.audio_url,
      episode_title: episode.title || "",
      podcast_title: podcast ? podcast.title : "",
      transcript_url: episode.transcript_url || ""
    })
  }).catch(function () {});
}


function ensureSoundContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!state.soundContext) {
    state.soundContext = new AudioCtx();
  }
  if (state.soundContext.state === "suspended") {
    state.soundContext.resume().catch(function () {});
  }
  return state.soundContext;
}


function playNoteCheckSound() {
  const ctx = ensureSoundContext();
  if (!ctx) {
    return;
  }
  const now = ctx.currentTime;

  function playTone(freq, startOffset, durationSec) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(0.18, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + durationSec + 0.01);
  }

  playTone(659.25, 0.0, 0.09);
  playTone(880.0, 0.075, 0.13);
}


function normalizeSpeechText(text) {
  return (text || "").toLowerCase().replace(/[.,!?;:'"«»\-]/g, " ").replace(/\s+/g, " ").trim();
}


function isLikelyAssistantEcho(heardText, replyNormalized) {
  const normHeard = normalizeSpeechText(heardText);
  if (!normHeard || !replyNormalized) {
    return false;
  }
  if (replyNormalized.includes(normHeard)) {
    return true;
  }
  const heardWords = normHeard.split(" ");
  const significantWords = [];
  for (let i = 0; i < heardWords.length; i++) {
    if (heardWords[i].length >= 2) {
      significantWords.push(heardWords[i]);
    }
  }
  if (significantWords.length === 0) {
    return false;
  }
  const replyWords = replyNormalized.split(" ");
  let matchCount = 0;
  for (let j = 0; j < significantWords.length; j++) {
    if (replyWords.indexOf(significantWords[j]) !== -1) {
      matchCount = matchCount + 1;
    }
  }
  return (matchCount / significantWords.length) >= 0.4;
}


function stopAllTts() {
  state.isAssistantSpeaking = false;
  try {
    ttsAudioElement.pause();
    ttsAudioElement.onplaying = null;
    ttsAudioElement.onended = null;
    ttsAudioElement.onerror = null;
    ttsAudioElement.removeAttribute("src");
  } catch (e) {}
  if (state.ttsBlobUrl) {
    URL.revokeObjectURL(state.ttsBlobUrl);
    state.ttsBlobUrl = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}


function speakWithBrowserFallback(text, onFinished, onStarted) {
  if (!("speechSynthesis" in window) || !text) {
    if (onFinished) {
      onFinished();
    }
    return;
  }
  let done = false;
  function completeOnce() {
    if (!done) {
      done = true;
      if (onFinished) {
        onFinished();
      }
    }
  }
  const safetyMs = Math.max(2500, text.length * 85);
  const safetyTimer = setTimeout(completeOnce, safetyMs);

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fr-FR";
  utterance.rate = 1.1;
  utterance.onstart = function () {
    if (onStarted) {
      onStarted();
    }
  };
  utterance.onend = function () {
    clearTimeout(safetyTimer);
    completeOnce();
  };
  utterance.onerror = function () {
    clearTimeout(safetyTimer);
    completeOnce();
  };
  window.speechSynthesis.speak(utterance);
}


async function speakReply(text, onFinished, onStarted) {
  stopAllTts();
  const cleaned = (text || "").trim();
  if (!cleaned) {
    if (onFinished) {
      onFinished();
    }
    return;
  }

  let finishedCalled = false;
  let startedCalled = false;
  let maxWaitTimer = null;

  function startOnce() {
    if (!startedCalled) {
      startedCalled = true;
      if (onStarted) {
        onStarted();
      }
    }
  }

  function finishOnce() {
    if (maxWaitTimer) {
      clearTimeout(maxWaitTimer);
      maxWaitTimer = null;
    }
    if (!finishedCalled) {
      finishedCalled = true;
      if (onFinished) {
        onFinished();
      }
    }
  }

  maxWaitTimer = setTimeout(finishOnce, 14000);

  try {
    const streamUrl = "/api/tts?text=" + encodeURIComponent(cleaned) + "&t=" + Date.now();
    ttsAudioElement.src = streamUrl;
    ttsAudioElement.onplaying = startOnce;
    ttsAudioElement.onended = finishOnce;
    ttsAudioElement.onerror = function () {
      speakWithBrowserFallback(cleaned, finishOnce, startOnce);
    };
    await ttsAudioElement.play();
    startOnce();
  } catch (e) {
    speakWithBrowserFallback(cleaned, finishOnce, startOnce);
  }
}


function playEpisode(episode, podcast, startSeconds, episodeList, options) {
  const opts = options || {};
  if (
    !opts.skipPrevPush &&
    state.currentEpisode &&
    state.currentEpisode.audio_url !== episode.audio_url
  ) {
    state.previousStack.push({
      episode: state.currentEpisode,
      podcast: state.currentPodcast,
      position: Math.floor(audioElement.currentTime || 0)
    });
    if (state.previousStack.length > 15) {
      state.previousStack.shift();
    }
  }

  state.currentEpisode = episode;
  state.currentPodcast = podcast;
  if (episodeList && episodeList.length > 0) {
    state.currentEpisodeList = episodeList;
  }

  const artworkUrl = episode.artwork || (podcast ? podcast.artwork : "") || "/static/icon.svg";
  playerArtwork.src = artworkUrl;
  miniArtwork.src = artworkUrl;
  playerEpisodeTitle.textContent = episode.title;
  miniEpisodeTitle.textContent = episode.title;
  const podcastName = podcast ? podcast.title : "Podcast";
  playerPodcastTitle.textContent = podcastName;

  miniPlayer.classList.remove("hidden");

  const targetTime = typeof startSeconds === "number" ? startSeconds : 0;
  if (state.pendingMetaHandler) {
    audioElement.removeEventListener("loadedmetadata", state.pendingMetaHandler);
    state.pendingMetaHandler = null;
  }

  if (audioElement.src !== episode.audio_url) {
    progressSlider.value = "0";
    updateProgressSliderFill(0);
    currentTimeLabel.textContent = "0:00";
    remainingTimeLabel.textContent = "-0:00";
    audioElement.src = episode.audio_url;
    audioElement.load();
    audioElement.playbackRate = state.playbackRates[state.playbackRateIndex];

    const onMeta = function () {
      audioElement.removeEventListener("loadedmetadata", onMeta);
      if (state.pendingMetaHandler === onMeta) {
        state.pendingMetaHandler = null;
      }
      if (targetTime > 0 && Number.isFinite(audioElement.duration) && targetTime < audioElement.duration) {
        audioElement.currentTime = targetTime;
        const pct = (targetTime / audioElement.duration) * 100;
        progressSlider.value = String(pct);
        updateProgressSliderFill(pct);
      }
      audioElement.playbackRate = state.playbackRates[state.playbackRateIndex];
      if (audioElement.paused) {
        audioElement.play().catch(function () {
          showToast("Appuyez sur Lecture pour démarrer");
        });
      }
      syncHistoryToServer(false);
    };
    state.pendingMetaHandler = onMeta;
    audioElement.addEventListener("loadedmetadata", onMeta);

    const playPromise = audioElement.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {});
    }
  } else {
    if (typeof startSeconds === "number") {
      audioElement.currentTime = startSeconds;
    }
    audioElement.playbackRate = state.playbackRates[state.playbackRateIndex];
    audioElement.play().catch(function () {});
    syncHistoryToServer(false);
  }

  applyPlayerAmbientTheme(artworkUrl);
  updateMediaSession();
  updatePlayButtonsUI();
  renderEpisodesList();
  renderQueue();
  prepareEpisodeTranscript(episode, podcast);
  if (!opts.keepOverlayClosed) {
    openFullPlayer();
  }
}


function seekRelative(deltaSeconds) {
  if (!audioElement.src) {
    return;
  }
  const nextTime = Math.max(0, audioElement.currentTime + deltaSeconds);
  if (Number.isFinite(audioElement.duration)) {
    audioElement.currentTime = Math.min(audioElement.duration, nextTime);
  } else {
    audioElement.currentTime = nextTime;
  }
}


function createPodcastSwipeCard(item, subText) {
  const card = document.createElement("div");
  card.className = "swipe-card";

  const img = document.createElement("img");
  img.className = "swipe-card-art";
  img.src = item.artwork || "/static/icon.svg";
  img.alt = item.title;

  const title = document.createElement("p");
  title.className = "swipe-card-title";
  title.textContent = item.title;

  const sub = document.createElement("p");
  sub.className = "swipe-card-sub";
  sub.textContent = subText || item.author || "";

  card.appendChild(img);
  card.appendChild(title);
  card.appendChild(sub);

  card.addEventListener("click", function () {
    openAnyPodcast(item);
  });

  return card;
}


async function openAnyPodcast(item) {
  if (item.feed_url) {
    openPodcastDetail(item);
    return;
  }
  if (!item.id) {
    showToast("Flux introuvable pour ce podcast");
    return;
  }
  state.selectedPodcast = item;
  state.selectedEpisodes = [];
  podcastDetailOverlay.style.transition = "";
  podcastDetailOverlay.style.transform = "";
  podcastDetailOverlay.scrollTop = 0;
  podcastDetailOverlay.classList.remove("hidden");

  detailArtwork.src = item.artwork || "/static/apple-touch-icon.png";
  detailTitle.textContent = item.title || "Podcast";
  detailStickyTitle.textContent = item.title || "Podcast";
  detailStickyHeader.classList.remove("scrolled", "light-text", "dark-text");
  detailStickyHeader.style.backgroundColor = "";
  applyDetailArtworkTheme(item.artwork || "", "");
  detailAuthor.textContent = item.author || "";
  detailDescription.classList.remove("expanded");
  detailDescription.textContent = "Chargement des épisodes…";
  detailDescToggle.classList.add("hidden");
  detailDescToggle.textContent = "Plus…";
  episodesList.innerHTML = "";
  episodeCountLabel.textContent = "";
  updateSaveButtonLabel();

  try {
    const response = await fetch("/api/resolve-podcast?podcast_id=" + encodeURIComponent(item.id));
    const data = await response.json();
    if (data.podcast && data.podcast.feed_url) {
      openPodcastDetail(data.podcast);
    } else {
      detailDescription.textContent = "Flux masqué par Apple : collez son lien Radio France ou RSS dans Découvrir.";
    }
  } catch (e) {
    detailDescription.textContent = "Impossible de résoudre le flux de ce podcast.";
  }
}


const HERO_CARD_FALLBACKS = [
  "linear-gradient(135deg, #1E3A5F 0%, #0F233C 100%)",
  "linear-gradient(135deg, #4B2E39 0%, #2B1820 100%)",
  "linear-gradient(135deg, #214E3E 0%, #122E24 100%)",
  "linear-gradient(135deg, #543C24 0%, #302112 100%)",
  "linear-gradient(135deg, #35305C 0%, #1D1A36 100%)",
  "linear-gradient(135deg, #5C2824 0%, #341513 100%)"
];

const DISCOVER_CATEGORY_HOOKS = {
  "Actualités": "L'essentiel de l'actualité décrypté chaque matin.",
  "Histoire": "Plongez dans les grands récits qui ont façonné le monde.",
  "Sport": "Analyses, coulisses et grands moments de sport.",
  "Philosophie & Société": "Des idées fortes pour prendre du recul au quotidien.",
  "Arts": "Création, cinéma, musique et culture vivante.",
  "Sommeil & Bien-être": "Prenez un moment calme pour souffler et récupérer.",
  "Humour": "De quoi sourire dès les premières minutes."
};


function formatHeroAgeLabel(rawIso) {
  if (!rawIso) {
    return "";
  }
  const timestamp = Date.parse(rawIso);
  if (!Number.isFinite(timestamp)) {
    return "";
  }
  const diffDays = Math.floor((Date.now() - timestamp) / 86400000);
  if (diffDays <= 0) {
    return "Aujourd'hui";
  }
  if (diffDays === 1) {
    return "Hier";
  }
  return "Il y a " + diffDays + " j";
}


function createHomeHeroResumeCard(entry, cardIndex) {
  const showNext = Boolean(entry.completed && entry.next_episode);
  const displayEpisode = showNext ? entry.next_episode : {
    title: entry.episode_title,
    audio_url: entry.audio_url,
    artwork: entry.podcast_artwork
  };
  const displayStart = showNext ? 0 : (entry.position_seconds || 0);
  const artUrl = displayEpisode.artwork || entry.podcast_artwork || "/static/icon.svg";

  const card = document.createElement("div");
  card.className = "home-hero-card";
  const fallback = HERO_CARD_FALLBACKS[cardIndex % HERO_CARD_FALLBACKS.length];
  applyRichCardBackground(card, artUrl, fallback);

  const top = document.createElement("div");
  top.className = "home-hero-top";

  const artWrap = document.createElement("div");
  artWrap.className = "home-hero-art-wrap";

  const img = document.createElement("img");
  img.className = "home-hero-art";
  img.src = artUrl;
  img.alt = entry.podcast_title || "Podcast";

  const headerMeta = document.createElement("div");
  headerMeta.style.minWidth = "0";

  const pill = document.createElement("span");
  pill.className = "home-hero-pill";
  const ageLabel = formatHeroAgeLabel(entry.updated_at);
  if (showNext) {
    pill.textContent = "Épisode suivant";
  } else if (ageLabel && ageLabel !== "Aujourd'hui") {
    pill.textContent = "Reprendre · " + ageLabel;
  } else {
    pill.textContent = "Reprendre";
  }

  const podTitle = document.createElement("div");
  podTitle.className = "home-hero-podcast";
  podTitle.textContent = entry.podcast_title || "Podcast";

  headerMeta.appendChild(pill);
  headerMeta.appendChild(podTitle);
  artWrap.appendChild(img);
  artWrap.appendChild(headerMeta);

  const playBtn = document.createElement("div");
  playBtn.className = "home-hero-play-btn";
  playBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"></polygon></svg>';

  top.appendChild(artWrap);
  top.appendChild(playBtn);

  const body = document.createElement("div");
  body.className = "home-hero-body";

  const epTitle = document.createElement("div");
  epTitle.className = "home-hero-title";
  epTitle.textContent = displayEpisode.title || "Épisode";

  const desc = document.createElement("div");
  desc.className = "home-hero-desc";
  if (showNext) {
    desc.textContent = "Prêt à démarrer dès le début";
  } else if (entry.duration_seconds > 0) {
    const remainingSec = Math.max(0, entry.duration_seconds - displayStart);
    const minLeft = Math.ceil(remainingSec / 60);
    desc.textContent = "Il reste " + minLeft + " min sur cet épisode";
  } else {
    desc.textContent = entry.podcast_author || "Reprendre l'écoute";
  }

  body.appendChild(epTitle);
  body.appendChild(desc);

  const footer = document.createElement("div");
  footer.className = "home-hero-footer";

  const track = document.createElement("div");
  track.className = "home-hero-progress-track";
  const fill = document.createElement("div");
  fill.className = "home-hero-progress-fill";
  let pct = 0;
  if (!showNext && entry.duration_seconds > 0) {
    pct = Math.min(100, Math.round((displayStart / entry.duration_seconds) * 100));
  }
  fill.style.width = pct + "%";
  track.appendChild(fill);

  const timeLabel = document.createElement("span");
  timeLabel.className = "home-hero-time";
  const minsDone = Math.floor(displayStart / 60);
  timeLabel.textContent = minsDone + " min";

  footer.appendChild(track);
  footer.appendChild(timeLabel);

  card.appendChild(top);
  card.appendChild(body);
  card.appendChild(footer);

  card.addEventListener("click", function () {
    const podObj = {
      title: entry.podcast_title,
      author: entry.podcast_author,
      artwork: entry.podcast_artwork,
      feed_url: entry.feed_url
    };
    playEpisode(displayEpisode, podObj, displayStart);
  });

  return card;
}


function createHomeHeroSuggestionCard(item, cardIndex) {
  const artUrl = item.artwork || "/static/icon.svg";
  const card = document.createElement("div");
  card.className = "home-hero-card";
  const fallback = HERO_CARD_FALLBACKS[cardIndex % HERO_CARD_FALLBACKS.length];
  applyRichCardBackground(card, artUrl, fallback);

  const top = document.createElement("div");
  top.className = "home-hero-top";

  const artWrap = document.createElement("div");
  artWrap.className = "home-hero-art-wrap";

  const img = document.createElement("img");
  img.className = "home-hero-art";
  img.src = artUrl;
  img.alt = item.title || "Podcast";

  const headerMeta = document.createElement("div");
  headerMeta.style.minWidth = "0";

  const pill = document.createElement("span");
  pill.className = "home-hero-pill";
  pill.textContent = "Pour vous";

  const podAuthor = document.createElement("div");
  podAuthor.className = "home-hero-podcast";
  podAuthor.textContent = item.author || "Suggestion";

  headerMeta.appendChild(pill);
  headerMeta.appendChild(podAuthor);
  artWrap.appendChild(img);
  artWrap.appendChild(headerMeta);

  const openIcon = document.createElement("div");
  openIcon.className = "home-hero-play-btn";
  openIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polyline points="9 6 15 12 9 18"></polyline></svg>';

  top.appendChild(artWrap);
  top.appendChild(openIcon);

  const body = document.createElement("div");
  body.className = "home-hero-body";

  const title = document.createElement("div");
  title.className = "home-hero-title";
  title.textContent = item.title || "Podcast";

  const desc = document.createElement("div");
  desc.className = "home-hero-desc";
  desc.textContent = item.reason || "Recommandation selon vos goûts";

  body.appendChild(title);
  body.appendChild(desc);

  const footer = document.createElement("div");
  footer.className = "home-hero-footer";

  const track = document.createElement("div");
  track.className = "home-hero-progress-track";
  const fill = document.createElement("div");
  fill.className = "home-hero-progress-fill";
  fill.style.width = "0%";
  track.appendChild(fill);

  const timeLabel = document.createElement("span");
  timeLabel.className = "home-hero-time";
  timeLabel.textContent = "0 min";

  footer.appendChild(track);
  footer.appendChild(timeLabel);

  card.appendChild(top);
  card.appendChild(body);
  card.appendChild(footer);

  card.addEventListener("click", function () {
    openAnyPodcast(item);
  });

  return card;
}


function renderHomeHeroRow() {
  homeHeroRow.innerHTML = "";
  const inProgressItems = [];
  const nextEpisodeItems = [];

  for (let i = 0; i < state.history.length; i++) {
    const entry = state.history[i];
    if (!entry.completed) {
      inProgressItems.push(entry);
    } else if (entry.next_episode) {
      nextEpisodeItems.push(entry);
    }
  }

  const orderedResume = inProgressItems.concat(nextEpisodeItems).slice(0, 6);
  let cardIndex = 0;

  for (let j = 0; j < orderedResume.length; j++) {
    homeHeroRow.appendChild(createHomeHeroResumeCard(orderedResume[j], cardIndex));
    cardIndex = cardIndex + 1;
  }

  for (let k = 0; k < state.suggestions.length; k++) {
    homeHeroRow.appendChild(createHomeHeroSuggestionCard(state.suggestions[k], cardIndex));
    cardIndex = cardIndex + 1;
  }

  if (homeHeroRow.children.length === 0) {
    const emptyMsg = document.createElement("div");
    emptyMsg.className = "muted-label";
    emptyMsg.textContent = "Lancez un épisode pour retrouver vos reprises et recommandations ici.";
    homeHeroRow.appendChild(emptyMsg);
  }
}


function renderTopShows() {
  topShowsSwipeRow.innerHTML = "";
  const seenKeys = {};
  const shows = [];

  function addUniqueShow(item) {
    if (!item || !item.title) {
      return;
    }
    const key = (item.feed_url || item.title).toLowerCase();
    if (seenKeys[key]) {
      return;
    }
    seenKeys[key] = true;
    shows.push(item);
  }

  for (let i = 0; i < state.history.length; i++) {
    const h = state.history[i];
    addUniqueShow({
      title: h.podcast_title,
      author: h.podcast_author || "",
      artwork: h.podcast_artwork || "",
      feed_url: h.feed_url || ""
    });
  }

  for (let j = 0; j < state.library.length; j++) {
    addUniqueShow(state.library[j]);
  }

  if (shows.length < 5) {
    for (let k = 0; k < state.suggestions.length; k++) {
      addUniqueShow(state.suggestions[k]);
      if (shows.length >= 8) {
        break;
      }
    }
  }

  const capped = shows.slice(0, 10);
  if (capped.length === 0) {
    const empty = document.createElement("div");
    empty.className = "muted-label";
    empty.textContent = "Vos émissions préférées apparaîtront ici.";
    topShowsSwipeRow.appendChild(empty);
    return;
  }

  for (let m = 0; m < capped.length; m++) {
    const showItem = capped[m];
    topShowsSwipeRow.appendChild(createPodcastSwipeCard(showItem, showItem.author || ""));
  }
}


async function loadHistory() {
  const response = await fetch("/api/history");
  const data = await response.json();
  state.history = data.items || [];
  renderHomeHeroRow();
  renderTopShows();
}


async function loadSuggestions() {
  try {
    const response = await fetch("/api/suggestions");
    const data = await response.json();
    state.suggestions = data.suggestions || [];
    renderHomeHeroRow();
    renderTopShows();
  } catch (e) {}
}


async function loadLibrary() {
  const response = await fetch("/api/library");
  const data = await response.json();
  state.library = data.items || [];
  renderLibrary();
  renderTopShows();
}


function renderLibrary() {
  librarySwipeRow.innerHTML = "";
  for (let i = 0; i < state.library.length; i++) {
    const item = state.library[i];
    const card = createPodcastSwipeCard(item, item.author || item.source || "");
    librarySwipeRow.appendChild(card);
  }
}


function isPodcastSaved(feedUrl) {
  for (let i = 0; i < state.library.length; i++) {
    if (state.library[i].feed_url === feedUrl) {
      return state.library[i];
    }
  }
  return null;
}


function renderDiscoverFeaturedRow() {
  discoverFeaturedRow.innerHTML = "";
  let cardCount = 0;

  for (let i = 0; i < state.categories.length; i++) {
    const cat = state.categories[i];
    if (!cat.items || cat.items.length === 0) {
      continue;
    }
    const leadItem = cat.items[0];
    const wrapper = document.createElement("div");
    wrapper.className = "discover-featured-item";

    const eyebrow = document.createElement("div");
    eyebrow.className = "discover-featured-eyebrow";
    eyebrow.textContent = cat.name + " · À la une";

    const hook = document.createElement("div");
    hook.className = "discover-featured-hook";
    hook.textContent = DISCOVER_CATEGORY_HOOKS[cat.name] || ("Découvrez les meilleurs podcasts " + cat.name + ".");

    const card = document.createElement("div");
    card.className = "discover-featured-card";
    const fallback = HERO_CARD_FALLBACKS[cardCount % HERO_CARD_FALLBACKS.length];
    applyRichCardBackground(card, leadItem.artwork || "", fallback);

    const textCol = document.createElement("div");
    textCol.className = "discover-featured-text";

    const badge = document.createElement("span");
    badge.className = "discover-featured-badge";
    badge.textContent = cat.name;

    const titlesWrap = document.createElement("div");
    titlesWrap.className = "discover-featured-titles";

    const title = document.createElement("div");
    title.className = "discover-featured-title";
    title.textContent = leadItem.title || "Podcast";

    const author = document.createElement("div");
    author.className = "discover-featured-author";
    author.textContent = leadItem.author || "";

    titlesWrap.appendChild(title);
    titlesWrap.appendChild(author);
    textCol.appendChild(badge);
    textCol.appendChild(titlesWrap);

    const art = document.createElement("img");
    art.className = "discover-featured-art";
    art.src = leadItem.artwork || "/static/icon.svg";
    art.alt = leadItem.title || "Podcast";

    card.appendChild(textCol);
    card.appendChild(art);

    wrapper.appendChild(eyebrow);
    wrapper.appendChild(hook);
    wrapper.appendChild(card);

    wrapper.addEventListener("click", function () {
      openAnyPodcast(leadItem);
    });

    discoverFeaturedRow.appendChild(wrapper);
    cardCount = cardCount + 1;
  }

  if (cardCount > 0 && searchSection.classList.contains("hidden")) {
    discoverFeaturedSection.classList.remove("hidden");
  } else {
    discoverFeaturedSection.classList.add("hidden");
  }
}


async function loadDiscoverCategories() {
  categoriesContainer.innerHTML = '<div class="muted-label">Chargement des catégories…</div>';
  discoverFeaturedSection.classList.add("hidden");
  try {
    const response = await fetch("/api/discover");
    const data = await response.json();
    state.categories = data.categories || [];
    state.discoverLoaded = true;
    renderDiscoverFeaturedRow();
    renderDiscoverCategories();
  } catch (e) {
    categoriesContainer.innerHTML = '<div class="muted-label">Impossible de charger les catégories.</div>';
  }
}


function renderDiscoverCategories() {
  categoriesContainer.innerHTML = "";
  for (let i = 0; i < state.categories.length; i++) {
    const cat = state.categories[i];
    if (!cat.items || cat.items.length === 0) {
      continue;
    }
    const block = document.createElement("div");

    const header = document.createElement("div");
    header.className = "section-header";
    const h2 = document.createElement("h2");
    h2.textContent = cat.name;
    header.appendChild(h2);

    const row = document.createElement("div");
    row.className = "swipe-row";
    for (let j = 0; j < cat.items.length; j++) {
      const item = cat.items[j];
      row.appendChild(createPodcastSwipeCard(item, item.author));
    }

    block.appendChild(header);
    block.appendChild(row);
    categoriesContainer.appendChild(block);
  }
}


let searchDebounceTimer = null;
let searchAbortController = null;
let searchRequestCounter = 0;

async function performSearch(query) {
  const cleaned = (query || "").trim();
  if (!cleaned) {
    searchSection.classList.add("hidden");
    if (discoverFeaturedRow.children.length > 0) {
      discoverFeaturedSection.classList.remove("hidden");
    }
    return;
  }
  searchRequestCounter += 1;
  const requestId = searchRequestCounter;

  if (searchAbortController) {
    searchAbortController.abort();
  }
  searchAbortController = new AbortController();

  searchSection.classList.remove("hidden");
  discoverFeaturedSection.classList.add("hidden");
  if (searchResultsList.children.length === 0) {
    searchResultsList.innerHTML = '<div class="muted-label">Recherche en cours…</div>';
  }
  try {
    const response = await fetch("/api/search?q=" + encodeURIComponent(cleaned), {
      signal: searchAbortController.signal
    });
    const data = await response.json();
    if (requestId !== searchRequestCounter) {
      return;
    }
    renderSearchResults(data.results || []);
  } catch (error) {
    if (error && error.name === "AbortError") {
      return;
    }
    if (requestId === searchRequestCounter) {
      searchResultsList.innerHTML = '<div class="muted-label">Impossible de charger les résultats.</div>';
    }
  }
}


function renderSearchResults(results) {
  searchResultsList.innerHTML = "";
  if (results.length === 0) {
    searchResultsList.innerHTML = '<div class="muted-label">Aucun résultat. Essayez de coller un lien Radio France ou RSS.</div>';
    return;
  }

  for (let i = 0; i < results.length; i++) {
    const item = results[i];
    const row = document.createElement("div");
    row.className = "search-row";

    const img = document.createElement("img");
    img.src = item.artwork || "/static/apple-touch-icon.png";
    img.alt = item.title;

    const info = document.createElement("div");
    info.className = "search-row-info";

    const title = document.createElement("div");
    title.className = "search-row-title";
    title.textContent = item.title;

    const sub = document.createElement("div");
    sub.className = "search-row-sub";
    sub.textContent = item.author || item.source || "";

    info.appendChild(title);
    info.appendChild(sub);

    row.appendChild(img);
    row.appendChild(info);

    row.addEventListener("click", function () {
      openAnyPodcast(item);
    });

    searchResultsList.appendChild(row);
  }
}


async function openPodcastDetail(podcast) {
  state.selectedPodcast = podcast;
  state.selectedEpisodes = [];
  podcastDetailOverlay.style.transition = "";
  podcastDetailOverlay.style.transform = "";
  podcastDetailOverlay.scrollTop = 0;
  podcastDetailOverlay.classList.remove("hidden");

  detailArtwork.src = podcast.artwork || "/static/apple-touch-icon.png";
  detailTitle.textContent = podcast.title || "Podcast";
  detailStickyTitle.textContent = podcast.title || "Podcast";
  detailStickyHeader.classList.remove("scrolled", "light-text", "dark-text");
  detailStickyHeader.style.backgroundColor = "";
  applyDetailArtworkTheme(podcast.artwork || "", podcast.feed_url);
  detailAuthor.textContent = podcast.author || "";
  detailDescription.classList.remove("expanded");
  detailDescription.textContent = "Chargement des épisodes…";
  detailDescToggle.classList.add("hidden");
  detailDescToggle.textContent = "Plus…";
  episodesList.innerHTML = "";
  episodeCountLabel.textContent = "";
  updateSaveButtonLabel();

  try {
    const url = "/api/episodes?feed_url=" + encodeURIComponent(podcast.feed_url);
    const response = await fetch(url);
    const data = await response.json();
    if (data.podcast) {
      if (data.podcast.title) {
        detailTitle.textContent = data.podcast.title;
        detailStickyTitle.textContent = data.podcast.title;
      }
      if (!podcast.artwork && data.podcast.artwork) {
        podcast.artwork = data.podcast.artwork;
        detailArtwork.src = data.podcast.artwork;
        applyDetailArtworkTheme(data.podcast.artwork, podcast.feed_url);
      }
      const descText = (data.podcast.description || "").trim();
      detailDescription.textContent = descText;
      if (descText) {
        detailDescToggle.classList.remove("hidden");
      } else {
        detailDescToggle.classList.add("hidden");
      }
    }
    state.selectedEpisodes = data.episodes || [];
    episodeCountLabel.textContent = state.selectedEpisodes.length + " épisodes";
    renderEpisodesList();
  } catch (error) {
    detailDescription.textContent = "Erreur lors du chargement du flux RSS.";
  }
}


function updateSaveButtonLabel() {
  if (!state.selectedPodcast) {
    return;
  }
  const savedItem = isPodcastSaved(state.selectedPodcast.feed_url);
  if (savedItem) {
    toggleSavePodcastBtn.textContent = "Enregistré ✓";
    toggleSavePodcastBtn.classList.add("saved");
  } else {
    toggleSavePodcastBtn.textContent = "+ Ajouter";
    toggleSavePodcastBtn.classList.remove("saved");
  }
}


function openEpisodeActionMenu(episode, podcast) {
  state.actionTarget = { episode: episode, podcast: podcast };
  actionSheetEpTitle.textContent = episode.title;
  episodeActionBackdrop.classList.remove("hidden");
}


function renderEpisodesList() {
  episodesList.innerHTML = "";
  for (let i = 0; i < state.selectedEpisodes.length; i++) {
    const ep = state.selectedEpisodes[i];

    const wrap = document.createElement("div");
    wrap.className = "episode-row-wrap";

    const swipeBg = document.createElement("div");
    swipeBg.className = "episode-swipe-bg";
    swipeBg.innerHTML = "<span>Lire ensuite</span><span>À la fin</span>";

    const row = document.createElement("div");
    row.className = "episode-row";
    if (state.currentEpisode && state.currentEpisode.audio_url === ep.audio_url) {
      row.classList.add("playing");
    }

    const main = document.createElement("div");
    main.className = "episode-row-main";

    const dateRow = document.createElement("div");
    dateRow.className = "episode-date";
    const dateText = formatDateLabel(ep.pub_date);
    dateRow.textContent = ep.duration ? dateText + " • " + ep.duration : dateText;

    const title = document.createElement("div");
    title.className = "episode-title";
    title.textContent = ep.title;

    const desc = document.createElement("div");
    desc.className = "episode-desc";
    desc.textContent = ep.description || "";

    main.appendChild(dateRow);
    main.appendChild(title);
    if (ep.description) {
      main.appendChild(desc);
    }

    const moreBtn = document.createElement("button");
    moreBtn.type = "button";
    moreBtn.className = "episode-more-btn";
    moreBtn.setAttribute("aria-label", "Options de file d'attente");
    moreBtn.textContent = "•••";
    moreBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      openEpisodeActionMenu(ep, state.selectedPodcast);
    });

    const playCircle = document.createElement("div");
    playCircle.className = "episode-play-circle";
    playCircle.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"></polygon></svg>';

    row.appendChild(main);
    row.appendChild(moreBtn);
    row.appendChild(playCircle);

    let touchStartX = 0;
    let touchStartY = 0;
    let touchDeltaX = 0;
    let canRowSwipe = false;
    let rowSwipeLocked = false;
    let didSwipe = false;

    row.addEventListener("touchstart", function (ev) {
      if (ev.touches.length !== 1) {
        canRowSwipe = false;
        return;
      }
      const clientX = ev.touches[0].clientX;
      const detailLeft = podcastDetailOverlay.getBoundingClientRect().left;
      if (clientX - detailLeft <= 32) {
        canRowSwipe = false;
        return;
      }
      touchStartX = clientX;
      touchStartY = ev.touches[0].clientY;
      touchDeltaX = 0;
      canRowSwipe = true;
      rowSwipeLocked = false;
      didSwipe = false;
    }, { passive: true });

    row.addEventListener("touchmove", function (ev) {
      if (!canRowSwipe || ev.touches.length !== 1) {
        return;
      }
      const dx = ev.touches[0].clientX - touchStartX;
      const dy = ev.touches[0].clientY - touchStartY;

      if (!rowSwipeLocked) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
          return;
        }
        if (Math.abs(dx) > Math.abs(dy) * 1.2) {
          rowSwipeLocked = true;
          didSwipe = true;
          row.style.transition = "none";
        } else {
          canRowSwipe = false;
          return;
        }
      }

      touchDeltaX = dx;
      const clamped = Math.max(-110, Math.min(110, touchDeltaX));
      row.style.transform = "translateX(" + clamped + "px)";
      swipeBg.style.opacity = "1";
      if (ev.cancelable) {
        ev.preventDefault();
      }
    }, { passive: false });

    function finishRowSwipe() {
      if (!canRowSwipe) {
        return;
      }
      canRowSwipe = false;
      rowSwipeLocked = false;
      row.style.transition = "transform 0.18s ease";
      row.style.transform = "translateX(0px)";
      swipeBg.style.opacity = "0";
      if (touchDeltaX > 68) {
        addToQueue(ep, state.selectedPodcast, "top");
      } else if (touchDeltaX < -68) {
        addToQueue(ep, state.selectedPodcast, "bottom");
      }
      touchDeltaX = 0;
    }

    row.addEventListener("touchend", finishRowSwipe);
    row.addEventListener("touchcancel", finishRowSwipe);

    row.addEventListener("click", function () {
      if (didSwipe) {
        didSwipe = false;
        return;
      }
      replaceQueueWithEpisodesAfter(i, state.selectedEpisodes, state.selectedPodcast);
      playEpisode(ep, state.selectedPodcast, undefined, state.selectedEpisodes);
    });

    wrap.appendChild(swipeBg);
    wrap.appendChild(row);
    episodesList.appendChild(wrap);
  }
}


async function loadNotes() {
  const response = await fetch("/api/notes");
  const data = await response.json();
  state.notes = data.notes || [];
  state.takeaways = data.takeaways || {};
  renderNotes();
}


function createChevronSvg(isOpen) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.4");
  svg.classList.add("notion-chevron");
  if (isOpen) {
    svg.classList.add("open");
  }
  const polyline = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
  polyline.setAttribute("points", "9 6 15 12 9 18");
  svg.appendChild(polyline);
  return svg;
}


function buildPodcastTree(notes, takeaways) {
  const podcastMap = {};
  const podcastOrder = [];

  for (let i = 0; i < notes.length; i++) {
    const note = notes[i];
    const podcastName = note.podcast_title || "Podcast";
    const episodeName = note.episode_title || "Épisode";

    if (!podcastMap[podcastName]) {
      podcastMap[podcastName] = {
        podcastTitle: podcastName,
        artwork: note.podcast_artwork || "/static/icon.svg",
        totalCount: 0,
        episodeMap: {},
        episodeOrder: []
      };
      podcastOrder.push(podcastName);
    }

    const podNode = podcastMap[podcastName];
    podNode.totalCount = podNode.totalCount + 1;

    if (!podNode.episodeMap[episodeName]) {
      podNode.episodeMap[episodeName] = {
        episodeTitle: episodeName,
        items: [],
        takeawayCount: 0
      };
      podNode.episodeOrder.push(episodeName);
    }

    podNode.episodeMap[episodeName].items.push(note);
  }

  const takeawayKeys = Object.keys(takeaways || {});
  for (let k = 0; k < takeawayKeys.length; k++) {
    const tk = takeaways[takeawayKeys[k]];
    const podcastName = tk.podcast_title || "Podcast";
    const episodeName = tk.episode_title || "Épisode";
    const hasPoints = Array.isArray(tk.points) && tk.points.length > 0;
    if (!podcastMap[podcastName]) {
      podcastMap[podcastName] = {
        podcastTitle: podcastName,
        artwork: tk.podcast_artwork || "/static/apple-touch-icon.png",
        totalCount: 0,
        episodeMap: {},
        episodeOrder: []
      };
      podcastOrder.push(podcastName);
    }
    const podNode = podcastMap[podcastName];
    if (!podNode.episodeMap[episodeName]) {
      podNode.episodeMap[episodeName] = {
        episodeTitle: episodeName,
        items: [],
        takeawayCount: 0
      };
      podNode.episodeOrder.push(episodeName);
    }
    if (hasPoints) {
      podNode.episodeMap[episodeName].takeawayCount = 1;
      podNode.totalCount = podNode.totalCount + 1;
    }
  }

  return {
    podcastMap: podcastMap,
    podcastOrder: podcastOrder
  };
}


function findAudioUrlForEpisode(podcastName, epName) {
  for (let i = 0; i < state.notes.length; i++) {
    const n = state.notes[i];
    if (n.podcast_title === podcastName && n.episode_title === epName && n.audio_url) {
      return n.audio_url;
    }
  }
  for (let j = 0; j < state.history.length; j++) {
    const h = state.history[j];
    if (h.podcast_title === podcastName && h.episode_title === epName && h.audio_url) {
      return h.audio_url;
    }
  }
  if (state.currentEpisode && state.currentEpisode.title === epName) {
    return state.currentEpisode.audio_url || "";
  }
  return "";
}


function renderTakeawaysBox(podcastName, epName, artwork) {
  const epKey = podcastName + "::" + epName;
  const existing = state.takeaways[epKey];
  const points = existing && existing.points ? existing.points.slice() : [];

  const box = document.createElement("div");
  box.className = "takeaways-box";

  const header = document.createElement("div");
  header.className = "takeaways-header";

  const title = document.createElement("span");
  title.className = "takeaways-title";
  title.textContent = "À retenir (3 points clés)";

  const aiBtn = document.createElement("button");
  aiBtn.type = "button";
  aiBtn.className = "takeaways-btn";
  aiBtn.textContent = "À retenir (IA)";
  aiBtn.addEventListener("click", async function () {
    const epAudioUrl = findAudioUrlForEpisode(podcastName, epName);
    if (!epAudioUrl) {
      showToast("Lancez d'abord cet épisode pour analyser son audio");
      return;
    }
    aiBtn.disabled = true;
    aiBtn.textContent = "Analyse…";
    try {
      const response = await fetch("/api/takeaways/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          episode_key: epKey,
          podcast_title: podcastName,
          podcast_artwork: artwork,
          episode_title: epName,
          audio_url: epAudioUrl,
          points: points
        })
      });
      const data = await response.json();
      if (!response.ok) {
        showToast(data.detail || "Erreur lors de l'analyse");
      } else if (!data.ai_ready) {
        showToast(data.message || "Clé Gemini requise pour générer automatiquement");
      } else {
        await loadNotes();
        showToast("3 points clés générés");
      }
    } catch (e) {
      showToast("Erreur réseau pendant l'analyse");
    } finally {
      aiBtn.disabled = false;
      aiBtn.textContent = "À retenir (IA)";
    }
  });

  header.appendChild(title);
  header.appendChild(aiBtn);
  box.appendChild(header);

  if (points.length > 0) {
    const ul = document.createElement("ul");
    ul.className = "takeaways-list";
    for (let i = 0; i < points.length; i++) {
      const li = document.createElement("li");
      li.textContent = points[i];
      li.addEventListener("click", async function () {
        const edited = window.prompt("Modifier ce point à retenir :", points[i]);
        if (edited === null) {
          return;
        }
        const nextPoints = points.slice();
        if (edited.trim()) {
          nextPoints[i] = edited.trim();
        } else {
          nextPoints.splice(i, 1);
        }
        await fetch("/api/takeaways", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            episode_key: epKey,
            podcast_title: podcastName,
            podcast_artwork: artwork,
            episode_title: epName,
            points: nextPoints
          })
        });
        await loadNotes();
      });
      ul.appendChild(li);
    }
    box.appendChild(ul);
  }

  const addRow = document.createElement("div");
  addRow.className = "takeaway-add-row";
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Ajouter / enrichir un point clé…";
  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "takeaways-btn";
  addBtn.textContent = "+";

  async function submitPoint() {
    const val = input.value.trim();
    if (!val) {
      return;
    }
    const nextPoints = points.concat([val]);
    await fetch("/api/takeaways", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        episode_key: epKey,
        podcast_title: podcastName,
        podcast_artwork: artwork,
        episode_title: epName,
        points: nextPoints
      })
    });
    await loadNotes();
    showToast("Point clé ajouté");
  }

  addBtn.addEventListener("click", submitPoint);
  input.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter") {
      ev.preventDefault();
      submitPoint();
    }
  });

  addRow.appendChild(input);
  addRow.appendChild(addBtn);
  box.appendChild(addRow);

  return box;
}


function renderNotes() {
  notesContainer.innerHTML = "";
  const tree = buildPodcastTree(state.notes, state.takeaways);
  if (tree.podcastOrder.length === 0) {
    notesEmptyState.classList.remove("hidden");
    return;
  }
  notesEmptyState.classList.add("hidden");

  for (let p = 0; p < tree.podcastOrder.length; p++) {
    const podcastName = tree.podcastOrder[p];
    const podNode = tree.podcastMap[podcastName];
    const isPodOpen = Boolean(state.openPodcastDrawers[podcastName]);

    const podDrawer = document.createElement("div");
    podDrawer.className = "notion-podcast-drawer";

    const podToggle = document.createElement("button");
    podToggle.type = "button";
    podToggle.className = "notion-drawer-toggle";

    const podChevron = createChevronSvg(isPodOpen);
    const podThumb = document.createElement("img");
    podThumb.className = "notion-podcast-thumb";
    podThumb.src = podNode.artwork;
    podThumb.alt = podcastName;

    const podLabel = document.createElement("span");
    podLabel.className = "notion-drawer-label";
    podLabel.textContent = podcastName;

    const podCount = document.createElement("span");
    podCount.className = "notion-count-pill";
    const podUnit = podNode.totalCount > 1 ? " notes" : " note";
    podCount.textContent = podNode.totalCount + podUnit;

    podToggle.appendChild(podChevron);
    podToggle.appendChild(podThumb);
    podToggle.appendChild(podLabel);
    podToggle.appendChild(podCount);

    podToggle.addEventListener("click", function () {
      state.openPodcastDrawers[podcastName] = !state.openPodcastDrawers[podcastName];
      renderNotes();
    });

    podDrawer.appendChild(podToggle);

    if (isPodOpen) {
      const podBody = document.createElement("div");
      podBody.className = "notion-podcast-body";

      for (let e = 0; e < podNode.episodeOrder.length; e++) {
        const epName = podNode.episodeOrder[e];
        const epNode = podNode.episodeMap[epName];
        const epKey = podcastName + "::" + epName;
        const isEpOpen = Boolean(state.openEpisodeDrawers[epKey]);

        const epDrawer = document.createElement("div");
        epDrawer.className = "notion-episode-drawer";

        const epToggle = document.createElement("button");
        epToggle.type = "button";
        epToggle.className = "notion-episode-toggle";

        const epChevron = createChevronSvg(isEpOpen);
        const epLabel = document.createElement("span");
        epLabel.className = "notion-episode-label";
        epLabel.textContent = epName;

        const epCount = document.createElement("span");
        epCount.className = "notion-count-pill";
        const epTotalCount = epNode.items.length + (epNode.takeawayCount || 0);
        epCount.textContent = String(epTotalCount);

        epToggle.appendChild(epChevron);
        epToggle.appendChild(epLabel);
        epToggle.appendChild(epCount);

        epToggle.addEventListener("click", function () {
          state.openEpisodeDrawers[epKey] = !state.openEpisodeDrawers[epKey];
          renderNotes();
        });

        epDrawer.appendChild(epToggle);

        if (isEpOpen) {
          const epBody = document.createElement("div");
          epBody.className = "notion-episode-body";

          epBody.appendChild(renderTakeawaysBox(podcastName, epName, podNode.artwork));

          const sortedNotes = epNode.items.slice().sort(function (a, b) {
            return (a.timestamp_seconds || 0) - (b.timestamp_seconds || 0);
          });

          for (let n = 0; n < sortedNotes.length; n++) {
            const note = sortedNotes[n];
            const itemRow = document.createElement("div");
            itemRow.className = "note-item";

            const badge = document.createElement("button");
            badge.type = "button";
            badge.className = "timestamp-badge";
            badge.textContent = note.timestamp_label || formatTime(note.timestamp_seconds);
            badge.addEventListener("click", function () {
              if (!note.audio_url) {
                return;
              }
              const ep = {
                title: note.episode_title,
                audio_url: note.audio_url,
                artwork: note.podcast_artwork
              };
              const pod = {
                title: note.podcast_title,
                artwork: note.podcast_artwork,
                feed_url: note.feed_url
              };
              playEpisode(ep, pod, note.timestamp_seconds);
            });

            const body = document.createElement("div");
            body.className = "note-text";
            body.textContent = note.text;
            body.addEventListener("click", async function () {
              const edited = window.prompt("Modifier la note :", note.text);
              if (edited === null || !edited.trim()) {
                return;
              }
              await fetch("/api/notes/" + note.id, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: edited.trim() })
              });
              await loadNotes();
              showToast("Note mise à jour");
            });

            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "note-delete-btn";
            delBtn.textContent = "×";
            delBtn.addEventListener("click", async function () {
              await fetch("/api/notes/" + note.id, { method: "DELETE" });
              await loadNotes();
              showToast("Note supprimée");
            });

            itemRow.appendChild(badge);
            itemRow.appendChild(body);
            itemRow.appendChild(delBtn);
            epBody.appendChild(itemRow);
          }

          epDrawer.appendChild(epBody);
        }

        podBody.appendChild(epDrawer);
      }

      podDrawer.appendChild(podBody);
    }

    notesContainer.appendChild(podDrawer);
  }
}


async function loadSharing() {
  const response = await fetch("/api/sharing");
  const data = await response.json();
  state.friendsActivity = data.friends_activity || [];
  state.myRecommendations = data.my_recommendations || [];
  renderSharing();
}


function renderSharing() {
  friendsList.innerHTML = "";
  if (state.friendsActivity.length === 0) {
    const emptyFriends = document.createElement("div");
    emptyFriends.className = "muted-label";
    emptyFriends.textContent = "Aucune écoute partagée par vos amis pour le moment.";
    friendsList.appendChild(emptyFriends);
  }
  for (let i = 0; i < state.friendsActivity.length; i++) {
    const item = state.friendsActivity[i];
    const card = document.createElement("div");
    card.className = "share-card";

    const img = document.createElement("img");
    img.src = item.artwork || "/static/icon.svg";
    img.alt = item.podcast_title;

    const body = document.createElement("div");
    body.className = "share-card-body";

    const who = document.createElement("div");
    who.className = "share-friend-name";
    who.textContent = item.friend_name + " a écouté";

    const title = document.createElement("div");
    title.className = "share-podcast-title";
    title.textContent = item.podcast_title;

    const comment = document.createElement("p");
    comment.className = "share-comment";
    comment.textContent = item.comment || "";

    const actions = document.createElement("div");
    actions.className = "share-card-actions";
    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "takeaways-btn";
    openBtn.textContent = "Écouter";
    openBtn.addEventListener("click", function () {
      openAnyPodcast({
        id: item.podcast_id,
        title: item.podcast_title,
        author: item.author,
        feed_url: item.feed_url,
        artwork: item.artwork
      });
    });
    actions.appendChild(openBtn);

    body.appendChild(who);
    body.appendChild(title);
    if (item.comment) {
      body.appendChild(comment);
    }
    body.appendChild(actions);

    card.appendChild(img);
    card.appendChild(body);
    friendsList.appendChild(card);
  }

  myRecsList.innerHTML = "";
  if (state.myRecommendations.length === 0) {
    const empty = document.createElement("div");
    empty.className = "muted-label";
    empty.textContent = "Appuyez sur « + Conseiller » pour partager un podcast avec vos amis.";
    myRecsList.appendChild(empty);
    return;
  }

  for (let j = 0; j < state.myRecommendations.length; j++) {
    const rec = state.myRecommendations[j];
    const card = document.createElement("div");
    card.className = "share-card";

    const img = document.createElement("img");
    img.src = rec.artwork || "/static/icon.svg";
    img.alt = rec.podcast_title;
    img.style.cursor = "pointer";
    img.addEventListener("click", function () {
      openAnyPodcast({
        id: rec.podcast_id,
        title: rec.podcast_title,
        author: rec.author,
        feed_url: rec.feed_url,
        artwork: rec.artwork
      });
    });

    const body = document.createElement("div");
    body.className = "share-card-body";

    const title = document.createElement("div");
    title.className = "share-podcast-title";
    title.textContent = rec.podcast_title;
    title.style.cursor = "pointer";
    title.addEventListener("click", function () {
      openAnyPodcast({
        id: rec.podcast_id,
        title: rec.podcast_title,
        author: rec.author,
        feed_url: rec.feed_url,
        artwork: rec.artwork
      });
    });

    const ratingVal = rec.rating || 5;
    let starsStr = "";
    for (let s = 1; s <= 5; s++) {
      starsStr += s <= ratingVal ? "★" : "☆";
    }
    const starsEl = document.createElement("div");
    starsEl.className = "share-stars";
    starsEl.textContent = starsStr;

    const comment = document.createElement("p");
    comment.className = "share-comment";
    comment.textContent = rec.comment || rec.episode_title || "";

    const actions = document.createElement("div");
    actions.className = "share-card-actions";

    const targetLink = rec.podcast_url || rec.feed_url || "";
    if (targetLink) {
      const linkBtn = document.createElement("a");
      linkBtn.className = "takeaways-btn share-link-pill";
      linkBtn.href = targetLink;
      linkBtn.target = "_blank";
      linkBtn.rel = "noopener";
      linkBtn.textContent = "Lien ↗";
      actions.appendChild(linkBtn);
    }

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "takeaways-btn";
    copyBtn.textContent = "Copier";
    copyBtn.addEventListener("click", async function () {
      let shareText = "Je te conseille « " + rec.podcast_title + " » (" + starsStr + ")";
      if (rec.comment) {
        shareText += " : " + rec.comment;
      }
      if (targetLink) {
        shareText += " — " + targetLink;
      }
      await navigator.clipboard.writeText(shareText);
      showToast("Conseil copié");
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "takeaways-btn";
    delBtn.textContent = "Retirer";
    delBtn.addEventListener("click", async function () {
      await fetch("/api/sharing/recommend/" + rec.id, { method: "DELETE" });
      await loadSharing();
    });

    actions.appendChild(copyBtn);
    actions.appendChild(delBtn);

    body.appendChild(title);
    body.appendChild(starsEl);
    if (comment.textContent) {
      body.appendChild(comment);
    }
    body.appendChild(actions);

    card.appendChild(img);
    card.appendChild(body);
    myRecsList.appendChild(card);
  }
}


function clearFollowupTimer() {
  if (state.followupTimerId) {
    clearTimeout(state.followupTimerId);
    state.followupTimerId = null;
  }
}


function clearSpeechPauseTimer() {
  if (state.speechPauseTimerId) {
    clearTimeout(state.speechPauseTimerId);
    state.speechPauseTimerId = null;
  }
}


function stopVoiceRecognition() {
  clearFollowupTimer();
  clearSpeechPauseTimer();
  if (state.speechRecognition) {
    try {
      state.speechRecognition.onend = null;
      state.speechRecognition.onerror = null;
      state.speechRecognition.onresult = null;
      state.speechRecognition.abort();
    } catch (e) {}
    state.speechRecognition = null;
  }
  voiceStopSendBtn.classList.remove("listening");
}


function flushSpokenUtterance() {
  clearSpeechPauseTimer();
  const textToSend = (state.liveTranscriptBuffer || "").trim();
  if (!textToSend || !state.voiceSessionActive) {
    return;
  }
  state.consumedResultIndex = state.latestResultCount;
  state.liveTranscriptBuffer = "";
  state.voicePhase = "thinking";
  submitSpokenTranscript(textToSend);
}


function scheduleEndOfSpeechFlush() {
  clearSpeechPauseTimer();
  state.speechPauseTimerId = setTimeout(function () {
    if (state.voiceSessionActive && state.voicePhase === "listening" && state.liveTranscriptBuffer) {
      flushSpokenUtterance();
    }
  }, 900);
}


function startFollowupWindow() {
  clearFollowupTimer();
  if (!state.voiceSessionActive || voiceSheetBackdrop.classList.contains("hidden")) {
    return;
  }
  state.voicePhase = "followup";
  state.liveTranscriptBuffer = "";
  state.consumedResultIndex = state.latestResultCount;
  voiceStatusTitle.textContent = "Une suite ? (1 s)";
  state.followupTimerId = setTimeout(function () {
    if (state.voiceSessionActive && state.voicePhase === "followup") {
      closeVoiceSheet(true);
    }
  }, 1000);
}


async function submitSpokenTranscript(transcriptText) {
  const cleaned = (transcriptText || "").trim();
  if (!cleaned) {
    state.voicePhase = "listening";
    voiceStatusTitle.textContent = "Écoute en cours…";
    return;
  }

  state.voicePhase = "thinking";
  voiceStatusTitle.textContent = "Réflexion…";
  const tsLabel = formatTime(state.pendingTimestampSeconds);
  const payload = {
    podcast_title: state.currentPodcast ? state.currentPodcast.title : "Podcast",
    podcast_artwork: state.currentPodcast ? state.currentPodcast.artwork : "",
    feed_url: state.currentPodcast ? state.currentPodcast.feed_url : "",
    episode_title: state.currentEpisode ? state.currentEpisode.title : "Épisode",
    audio_url: state.currentEpisode ? state.currentEpisode.audio_url : "",
    transcript_url: state.currentEpisode ? (state.currentEpisode.transcript_url || "") : "",
    timestamp_seconds: state.pendingTimestampSeconds,
    timestamp_label: tsLabel,
    transcript: cleaned,
    conversation_history: state.voiceHistory
  };

  try {
    const response = await fetch("/api/voice-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!state.voiceSessionActive) {
      return;
    }
    if (!response.ok) {
      voiceStatusTitle.textContent = "Erreur";
      voiceReplyBox.textContent = data.detail || "Erreur côté assistant.";
      voiceReplyBox.classList.remove("hidden");
      startFollowupWindow();
      return;
    }

    if (data.intent === "note") {
      state.openPodcastDrawers[payload.podcast_title] = true;
      state.openEpisodeDrawers[payload.podcast_title + "::" + payload.episode_title] = true;
      await loadNotes();
      showToast("Noté à " + tsLabel);
      voiceStatusTitle.textContent = "Noté à " + tsLabel;
      playNoteCheckSound();
      setTimeout(function () {
        if (state.voiceSessionActive) {
          closeVoiceSheet(true);
        }
      }, 220);
      return;
    }

    const replyText = data.reply || "";
    state.voiceHistory.push({ user: cleaned, assistant: replyText });
    state.currentReplyNormalized = normalizeSpeechText(replyText);
    state.consumedResultIndex = state.latestResultCount;
    state.liveTranscriptBuffer = "";
    state.voicePhase = "speaking";
    state.isAssistantSpeaking = true;

    voiceStatusTitle.textContent = "Réponse (micro ouvert)";
    voiceReplyBox.textContent = replyText;
    voiceReplyBox.classList.remove("hidden");

    speakReply(
      replyText,
      function onReplyEnd() {
        state.isAssistantSpeaking = false;
        if (!state.voiceSessionActive || state.voicePhase !== "speaking") {
          return;
        }
        startFollowupWindow();
      },
      function onReplyStart() {
        state.isAssistantSpeaking = true;
      }
    );
  } catch (e) {
    voiceStatusTitle.textContent = "Erreur";
    voiceReplyBox.textContent = "Impossible de joindre le serveur.";
    voiceReplyBox.classList.remove("hidden");
  }
}


function startContinuousVoiceSession() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    voiceStatusTitle.textContent = "Micro non supporté";
    voiceLiveTranscript.textContent = "Utilisez la note écrite ou ouvrez sur Chrome/Safari HTTPS.";
    voiceStopSendBtn.classList.remove("listening");
    return;
  }

  stopVoiceRecognition();
  state.consumedResultIndex = 0;
  state.latestResultCount = 0;
  state.liveTranscriptBuffer = "";

  const recognition = new SpeechRecognition();
  recognition.lang = "fr-FR";
  recognition.interimResults = true;
  recognition.continuous = true;

  recognition.onresult = function (event) {
    if (!state.voiceSessionActive) {
      return;
    }
    state.latestResultCount = event.results.length;

    if (state.voicePhase === "thinking") {
      state.consumedResultIndex = event.results.length;
      return;
    }

    let combined = "";
    let allFinal = true;
    for (let i = state.consumedResultIndex; i < event.results.length; i++) {
      combined += event.results[i][0].transcript + " ";
      if (!event.results[i].isFinal) {
        allFinal = false;
      }
    }

    const trimmed = combined.trim();
    if (!trimmed) {
      return;
    }
    const normHeard = normalizeSpeechText(trimmed);

    if (state.voicePhase === "speaking") {
      if (normHeard.length < 6) {
        return;
      }
      if (isLikelyAssistantEcho(trimmed, state.currentReplyNormalized)) {
        if (allFinal) {
          state.consumedResultIndex = event.results.length;
        }
        return;
      }
      stopAllTts();
      state.voicePhase = "listening";
      voiceStatusTitle.textContent = "Écoute en cours…";
      state.liveTranscriptBuffer = trimmed;
      voiceLiveTranscript.textContent = trimmed;
      scheduleEndOfSpeechFlush();
      return;
    }

    if (state.voicePhase === "followup") {
      if (normHeard.length < 2) {
        return;
      }
      if (isLikelyAssistantEcho(trimmed, state.currentReplyNormalized)) {
        if (allFinal) {
          state.consumedResultIndex = event.results.length;
        }
        return;
      }
      clearFollowupTimer();
      state.voicePhase = "listening";
      voiceStatusTitle.textContent = "Écoute en cours…";
      state.liveTranscriptBuffer = trimmed;
      voiceLiveTranscript.textContent = trimmed;
      scheduleEndOfSpeechFlush();
      return;
    }

    if (state.voicePhase === "listening") {
      state.liveTranscriptBuffer = trimmed;
      voiceLiveTranscript.textContent = trimmed;
      scheduleEndOfSpeechFlush();
    }
  };

  recognition.onerror = function (event) {
    if (!state.voiceSessionActive) {
      return;
    }
    const err = event && event.error ? event.error : "";
    if (err === "not-allowed" || err === "service-not-allowed") {
      stopVoiceRecognition();
      voiceStatusTitle.textContent = "Micro bloqué";
      voiceLiveTranscript.textContent = "Autorisez le micro dans votre navigateur.";
    }
  };

  recognition.onend = function () {
    state.speechRecognition = null;
    if (!state.voiceSessionActive) {
      voiceStopSendBtn.classList.remove("listening");
      return;
    }
    if (state.voicePhase === "listening" && state.liveTranscriptBuffer) {
      flushSpokenUtterance();
    }
    setTimeout(function () {
      if (state.voiceSessionActive && !state.speechRecognition) {
        startContinuousVoiceSession();
      }
    }, 80);
  };

  state.speechRecognition = recognition;
  voiceStopSendBtn.classList.add("listening");
  try {
    recognition.start();
  } catch (e) {
    voiceStopSendBtn.classList.remove("listening");
  }
}


function startInstantVoiceCapture() {
  if (!state.currentEpisode) {
    return;
  }
  ensureSoundContext();
  stopAllTts();
  state.voiceSessionActive = true;
  state.voicePhase = "listening";
  state.voiceHistory = [];
  state.wasPlayingBeforeSheet = !audioElement.paused;
  if (state.wasPlayingBeforeSheet) {
    audioElement.pause();
  }
  state.pendingTimestampSeconds = Math.floor(audioElement.currentTime || 0);

  voiceTimestampBadge.textContent = formatTime(state.pendingTimestampSeconds);
  voiceEpisodeSubtitle.textContent = state.currentEpisode.title;
  voiceStatusTitle.textContent = "Écoute en cours…";
  voiceLiveTranscript.textContent = "Parlez naturellement — question ou « Note… »";
  voiceReplyBox.classList.add("hidden");
  voiceReplyBox.textContent = "";
  voiceSheetBackdrop.classList.remove("hidden");

  startContinuousVoiceSession();
}


function closeVoiceSheet(resumeIfNeeded) {
  state.voiceSessionActive = false;
  state.voicePhase = "idle";
  stopVoiceRecognition();
  stopAllTts();
  voiceSheetBackdrop.classList.add("hidden");
  if (resumeIfNeeded && state.wasPlayingBeforeSheet) {
    audioElement.play().catch(function () {});
  }
}


function openWrittenNoteSheet() {
  if (!state.currentEpisode) {
    return;
  }
  state.wasPlayingBeforeSheet = !audioElement.paused;
  if (state.wasPlayingBeforeSheet) {
    audioElement.pause();
  }
  state.pendingTimestampSeconds = Math.floor(audioElement.currentTime || 0);
  writtenTimestampBadge.textContent = formatTime(state.pendingTimestampSeconds);
  writtenEpisodeSubtitle.textContent = state.currentEpisode.title;
  writtenNoteTextarea.value = "";
  writtenSheetBackdrop.classList.remove("hidden");
  setTimeout(function () {
    writtenNoteTextarea.focus();
  }, 80);
}


function closeWrittenNoteSheet(resumeIfNeeded) {
  writtenSheetBackdrop.classList.add("hidden");
  if (resumeIfNeeded && state.wasPlayingBeforeSheet) {
    audioElement.play().catch(function () {});
  }
}


function updateRecStarUI(rating) {
  state.recDraftRating = rating;
  const starButtons = recStarPicker.querySelectorAll(".star-btn");
  for (let i = 0; i < starButtons.length; i++) {
    const val = parseInt(starButtons[i].dataset.star, 10);
    if (val <= rating) {
      starButtons[i].classList.add("active");
    } else {
      starButtons[i].classList.remove("active");
    }
  }
}


function buildRecentPodcastPicks() {
  const seen = {};
  const picks = [];

  for (let i = 0; i < state.history.length; i++) {
    const h = state.history[i];
    const name = h.podcast_title || "";
    if (name && !seen[name]) {
      seen[name] = true;
      picks.push({
        id: "",
        title: name,
        author: h.podcast_author || "",
        artwork: h.podcast_artwork || "",
        feed_url: h.feed_url || "",
        apple_url: ""
      });
    }
  }

  for (let j = 0; j < state.library.length; j++) {
    const lib = state.library[j];
    const name = lib.title || "";
    if (name && !seen[name]) {
      seen[name] = true;
      picks.push(lib);
    }
  }

  return picks.slice(0, 10);
}


function selectRecPodcast(podcastObj) {
  state.recDraftPodcast = podcastObj;
  const linkUrl = podcastObj.apple_url || podcastObj.feed_url || "";
  recSelectedArt.src = podcastObj.artwork || "/static/icon.svg";
  recSelectedTitle.textContent = podcastObj.title;
  if (linkUrl) {
    recSelectedLink.href = linkUrl;
    recSelectedLink.classList.remove("hidden");
  } else {
    recSelectedLink.classList.add("hidden");
  }
  recSelectedPreview.classList.remove("hidden");
  renderRecRecentChips();
}


function renderRecRecentChips() {
  recRecentRow.innerHTML = "";
  const picks = buildRecentPodcastPicks();
  if (picks.length === 0) {
    const empty = document.createElement("div");
    empty.className = "muted-label";
    empty.textContent = "Aucun podcast écouté récemment.";
    recRecentRow.appendChild(empty);
    return;
  }

  for (let i = 0; i < picks.length; i++) {
    const item = picks[i];
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "rec-pick-chip";
    if (state.recDraftPodcast && state.recDraftPodcast.title === item.title) {
      chip.classList.add("selected");
    }

    const img = document.createElement("img");
    img.src = item.artwork || "/static/icon.svg";
    img.alt = item.title;

    const label = document.createElement("span");
    label.textContent = item.title;

    chip.appendChild(img);
    chip.appendChild(label);
    chip.addEventListener("click", function () {
      selectRecPodcast(item);
    });
    recRecentRow.appendChild(chip);
  }
}


async function searchRecPodcasts(query) {
  recSearchResults.classList.remove("hidden");
  recSearchResults.innerHTML = '<div class="muted-label">Recherche…</div>';
  try {
    const response = await fetch("/api/search?q=" + encodeURIComponent(query));
    const data = await response.json();
    const results = data.results || [];
    recSearchResults.innerHTML = "";
    if (results.length === 0) {
      recSearchResults.innerHTML = '<div class="muted-label">Aucun résultat.</div>';
      return;
    }

    for (let i = 0; i < results.length; i++) {
      const item = results[i];
      const row = document.createElement("div");
      row.className = "rec-search-item";

      const img = document.createElement("img");
      img.src = item.artwork || "/static/icon.svg";
      img.alt = item.title;

      const meta = document.createElement("div");
      meta.className = "rec-search-item-meta";
      const title = document.createElement("div");
      title.className = "rec-search-item-title";
      title.textContent = item.title;
      const sub = document.createElement("div");
      sub.className = "rec-search-item-sub";
      sub.textContent = item.author || item.source || "";
      meta.appendChild(title);
      meta.appendChild(sub);

      row.appendChild(img);
      row.appendChild(meta);

      row.addEventListener("click", function () {
        selectRecPodcast(item);
        recSearchResults.classList.add("hidden");
        const directUrl = item.apple_url || item.feed_url || "";
        if (directUrl) {
          window.open(directUrl, "_blank", "noopener");
        }
      });

      recSearchResults.appendChild(row);
    }
  } catch (e) {
    recSearchResults.innerHTML = '<div class="muted-label">Erreur de recherche.</div>';
  }
}


function openRecommendSheet(podcastObj) {
  recSearchInput.value = "";
  recSearchResults.classList.add("hidden");
  recSearchResults.innerHTML = "";
  recCommentInput.value = "";
  updateRecStarUI(5);

  if (podcastObj) {
    selectRecPodcast(podcastObj);
  } else {
    const picks = buildRecentPodcastPicks();
    if (picks.length > 0) {
      selectRecPodcast(picks[0]);
    } else {
      state.recDraftPodcast = null;
      recSelectedPreview.classList.add("hidden");
      renderRecRecentChips();
    }
  }
  recSheetBackdrop.classList.remove("hidden");
}


function setupEventListeners() {
  window.addEventListener("scroll", updateStickyNav, { passive: true });
  document.addEventListener("scroll", updateStickyNav, { passive: true });
  podcastDetailOverlay.addEventListener("scroll", updateDetailStickyHeader, { passive: true });
  detailStickyTitle.addEventListener("click", function () {
    podcastDetailOverlay.scrollTo({ top: 0, behavior: "smooth" });
  });
  stickyTopNav.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  for (let i = 0; i < tabButtons.length; i++) {
    tabButtons[i].addEventListener("click", function (event) {
      switchTab(event.currentTarget.dataset.tab);
    });
  }

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
    const query = searchInput.value.trim();
    if (query) {
      performSearch(query);
    }
  });

  searchInput.addEventListener("input", function () {
    const query = searchInput.value.trim();
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
    if (!query) {
      if (searchAbortController) {
        searchAbortController.abort();
      }
      clearSearchBtn.classList.add("hidden");
      searchSection.classList.add("hidden");
      if (discoverFeaturedRow.children.length > 0) {
        discoverFeaturedSection.classList.remove("hidden");
      }
      searchResultsList.innerHTML = "";
      return;
    }
    clearSearchBtn.classList.remove("hidden");
    if (query.length >= 2 || query.indexOf("http") === 0) {
      searchDebounceTimer = setTimeout(function () {
        performSearch(query);
      }, 280);
    }
  });

  clearSearchBtn.addEventListener("click", function () {
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
    if (searchAbortController) {
      searchAbortController.abort();
    }
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    searchSection.classList.add("hidden");
    if (discoverFeaturedRow.children.length > 0) {
      discoverFeaturedSection.classList.remove("hidden");
    }
    searchResultsList.innerHTML = "";
  });

  closeSearchBtn.addEventListener("click", function () {
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
    if (searchAbortController) {
      searchAbortController.abort();
    }
    searchSection.classList.add("hidden");
    if (discoverFeaturedRow.children.length > 0) {
      discoverFeaturedSection.classList.remove("hidden");
    }
  });

  backFromDetailBtn.addEventListener("click", closePodcastDetail);

  detailDescToggle.addEventListener("click", function () {
    const isExpanded = detailDescription.classList.toggle("expanded");
    detailDescToggle.textContent = isExpanded ? "Moins" : "Plus…";
  });

  toggleSavePodcastBtn.addEventListener("click", async function () {
    if (!state.selectedPodcast) {
      return;
    }
    const savedItem = isPodcastSaved(state.selectedPodcast.feed_url);
    if (savedItem) {
      await fetch("/api/library/" + encodeURIComponent(savedItem.id), { method: "DELETE" });
      showToast("Retiré de la bibliothèque");
    } else {
      await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state.selectedPodcast)
      });
      showToast("Ajouté à la bibliothèque");
    }
    await loadLibrary();
    await loadSuggestions();
    updateSaveButtonLabel();
  });

  recommendPodcastBtn.addEventListener("click", function () {
    openRecommendSheet(state.selectedPodcast);
  });

  playerShareBtn.addEventListener("click", function () {
    openRecommendSheet(state.currentPodcast);
  });

  addRecOpenBtn.addEventListener("click", function () {
    openRecommendSheet(null);
  });

  closeRecSheetBtn.addEventListener("click", function () {
    recSheetBackdrop.classList.add("hidden");
  });

  let recSearchTimer = null;
  recSearchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (recSearchTimer) {
      clearTimeout(recSearchTimer);
      recSearchTimer = null;
    }
    const q = recSearchInput.value.trim();
    if (q) {
      searchRecPodcasts(q);
    }
  });

  recSearchInput.addEventListener("input", function () {
    if (recSearchTimer) {
      clearTimeout(recSearchTimer);
      recSearchTimer = null;
    }
    const q = recSearchInput.value.trim();
    if (!q) {
      recSearchResults.classList.add("hidden");
      recSearchResults.innerHTML = "";
      return;
    }
    if (q.length >= 2) {
      recSearchTimer = setTimeout(function () {
        searchRecPodcasts(q);
      }, 280);
    }
  });

  const starButtons = recStarPicker.querySelectorAll(".star-btn");
  for (let s = 0; s < starButtons.length; s++) {
    starButtons[s].addEventListener("click", function (event) {
      const val = parseInt(event.currentTarget.dataset.star, 10);
      updateRecStarUI(val);
    });
  }

  saveRecBtn.addEventListener("click", async function () {
    if (!state.recDraftPodcast || !state.recDraftPodcast.title) {
      showToast("Sélectionnez ou cherchez un podcast d'abord");
      return;
    }
    const chosen = state.recDraftPodcast;
    const payload = {
      podcast_id: String(chosen.id || ""),
      podcast_title: chosen.title,
      episode_title: state.currentEpisode && state.currentPodcast && state.currentPodcast.title === chosen.title ? state.currentEpisode.title : "",
      author: chosen.author || "",
      artwork: chosen.artwork || "",
      feed_url: chosen.feed_url || "",
      podcast_url: chosen.apple_url || chosen.feed_url || "",
      rating: state.recDraftRating || 5,
      comment: recCommentInput.value.trim()
    };
    await fetch("/api/sharing/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    recSheetBackdrop.classList.add("hidden");
    await loadSharing();
    showToast("Ajouté dans Partager");
  });

  playLatestBtn.addEventListener("click", function () {
    if (state.selectedEpisodes.length > 0) {
      replaceQueueWithEpisodesAfter(0, state.selectedEpisodes, state.selectedPodcast);
      playEpisode(state.selectedEpisodes[0], state.selectedPodcast, undefined, state.selectedEpisodes);
    }
  });

  collapsePlayerBtn.addEventListener("click", closeFullPlayer);

  playPauseBtn.addEventListener("click", function () {
    if (!audioElement.src) {
      return;
    }
    if (audioElement.paused) {
      audioElement.play().catch(function () {});
    } else {
      audioElement.pause();
    }
  });

  miniPlayBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    if (audioElement.paused) {
      audioElement.play().catch(function () {});
    } else {
      audioElement.pause();
    }
  });

  miniForwardBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    seekRelative(15);
  });

  miniOpenPlayerArea.addEventListener("click", openFullPlayer);

  setupNavigationSwipes();

  prevBtn.addEventListener("click", handlePrevTrack);

  rewindBtn.addEventListener("click", function () {
    seekRelative(-15);
  });

  forwardBtn.addEventListener("click", function () {
    seekRelative(15);
  });

  nextBtn.addEventListener("click", function () {
    handleNextTrack({ silentIfEmpty: false });
  });

  queueToggleBtn.addEventListener("click", toggleQueueDrawer);
  closeQueueDrawerBtn.addEventListener("click", closeQueueDrawer);

  queueDrawerBackdrop.addEventListener("click", function (event) {
    if (event.target === queueDrawerBackdrop) {
      closeQueueDrawer();
    }
  });

  queueTitlePopoverBackdrop.addEventListener("click", function () {
    if (Date.now() < state.ignorePopoverDismissUntil) {
      return;
    }
    hideQueueTitlePopover();
  });

  clearQueueBtn.addEventListener("click", async function () {
    state.queue = [];
    await saveQueue();
    showToast("File d'attente vidée");
  });

  closeActionSheetBtn.addEventListener("click", function () {
    episodeActionBackdrop.classList.add("hidden");
  });

  episodeActionBackdrop.addEventListener("click", function (event) {
    if (event.target === episodeActionBackdrop) {
      episodeActionBackdrop.classList.add("hidden");
    }
  });

  actionPlayNextBtn.addEventListener("click", async function () {
    episodeActionBackdrop.classList.add("hidden");
    if (state.actionTarget) {
      await addToQueue(state.actionTarget.episode, state.actionTarget.podcast, "top");
    }
  });

  actionPlayLastBtn.addEventListener("click", async function () {
    episodeActionBackdrop.classList.add("hidden");
    if (state.actionTarget) {
      await addToQueue(state.actionTarget.episode, state.actionTarget.podcast, "bottom");
    }
  });

  speedBtn.addEventListener("click", function () {
    state.playbackRateIndex = (state.playbackRateIndex + 1) % state.playbackRates.length;
    const rate = state.playbackRates[state.playbackRateIndex];
    audioElement.playbackRate = rate;
    speedBtn.textContent = rate + "×";
  });

  progressSlider.addEventListener("input", function () {
    state.isSeeking = true;
    updateProgressSliderFill(progressSlider.value);
    const duration = audioElement.duration;
    if (Number.isFinite(duration) && duration > 0) {
      const previewTime = (Number(progressSlider.value) / 100) * duration;
      currentTimeLabel.textContent = formatTime(previewTime);
      remainingTimeLabel.textContent = "-" + formatTime(duration - previewTime);
    }
  });

  progressSlider.addEventListener("change", function () {
    const duration = audioElement.duration;
    if (Number.isFinite(duration) && duration > 0) {
      audioElement.currentTime = (Number(progressSlider.value) / 100) * duration;
      syncHistoryToServer(false);
    }
    state.isSeeking = false;
  });

  audioElement.addEventListener("timeupdate", function () {
    const current = audioElement.currentTime || 0;
    const duration = audioElement.duration;
    if (!state.isSeeking) {
      currentTimeLabel.textContent = formatTime(current);
      if (Number.isFinite(duration) && duration > 0) {
        const pct = (current / duration) * 100;
        progressSlider.value = String(pct);
        updateProgressSliderFill(pct);
        remainingTimeLabel.textContent = "-" + formatTime(duration - current);
      } else {
        updateProgressSliderFill(0);
        remainingTimeLabel.textContent = "-0:00";
      }
    }
    if (Math.floor(current) > 0 && Math.floor(current) % 10 === 0) {
      syncHistoryToServer(false);
    }
  });

  audioElement.addEventListener("play", updatePlayButtonsUI);
  audioElement.addEventListener("pause", function () {
    updatePlayButtonsUI();
    syncHistoryToServer(false);
  });
  audioElement.addEventListener("ended", function () {
    const completedSnapshot = {
      episode: state.currentEpisode,
      podcast: state.currentPodcast,
      position: Math.floor(audioElement.duration || audioElement.currentTime || 0),
      duration: Math.floor(audioElement.duration || 0)
    };
    updatePlayButtonsUI();
    if (state.queue.length > 0) {
      handleNextTrack({ silentIfEmpty: true });
    }
    syncHistoryToServer(true, completedSnapshot);
  });

  playerMicCircleBtn.addEventListener("click", startInstantVoiceCapture);
  playerWriteNoteBtn.addEventListener("click", openWrittenNoteSheet);

  closeVoiceSheetBtn.addEventListener("click", function () {
    closeVoiceSheet(true);
  });

  voiceStopSendBtn.addEventListener("click", function () {
    if (!state.voiceSessionActive) {
      startInstantVoiceCapture();
      return;
    }
    if (state.voicePhase === "speaking") {
      stopAllTts();
      state.voicePhase = "listening";
      voiceStatusTitle.textContent = "Écoute en cours…";
      return;
    }
    if (state.voicePhase === "listening" && state.liveTranscriptBuffer) {
      flushSpokenUtterance();
      return;
    }
    if (!state.speechRecognition) {
      startContinuousVoiceSession();
    }
  });

  closeWrittenSheetBtn.addEventListener("click", function () {
    closeWrittenNoteSheet(true);
  });

  saveWrittenNoteBtn.addEventListener("click", async function () {
    const text = writtenNoteTextarea.value.trim();
    if (!text) {
      showToast("Écrivez une note avant d'enregistrer");
      return;
    }

    const payload = {
      podcast_title: state.currentPodcast ? state.currentPodcast.title : "Podcast",
      podcast_artwork: state.currentPodcast ? state.currentPodcast.artwork : "",
      feed_url: state.currentPodcast ? state.currentPodcast.feed_url : "",
      episode_title: state.currentEpisode ? state.currentEpisode.title : "Épisode",
      audio_url: state.currentEpisode ? state.currentEpisode.audio_url : "",
      timestamp_seconds: state.pendingTimestampSeconds,
      timestamp_label: formatTime(state.pendingTimestampSeconds),
      text: text
    };
    await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    state.openPodcastDrawers[payload.podcast_title] = true;
    state.openEpisodeDrawers[payload.podcast_title + "::" + payload.episode_title] = true;
    await loadNotes();
    closeWrittenNoteSheet(true);
    showToast("Noté à " + payload.timestamp_label);
  });
}


async function initApp() {
  setupEventListeners();
  await loadLibrary();
  await loadHistory();
  await loadSuggestions();
  await loadNotes();
  await loadSharing();
  await loadQueue();
}

initApp();
