document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "https://cors-anywhere.herokuapp.com/https://api.deezer.com/search?q=lofi";

  const songsFallback = [
    {
      title: "Lofi Chill",
      artist: "DJ Relax",
      preview: "https://cdns-preview-0.dzcdn.net/stream/c-0.mp3",
      cover: "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='100%25' height='100%25' fill='%231e293b'/%3E%3Ctext x='50%25' y='50%25' fill='white' font-size='34' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3ELofi Chill%3C/text%3E%3C/svg%3E"
    },
    {
      title: "Night Vibes",
      artist: "Moon Beats",
      preview: "https://cdns-preview-1.dzcdn.net/stream/c-1.mp3",
      cover: "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='100%25' height='100%25' fill='%231e293b'/%3E%3Ctext x='50%25' y='50%25' fill='white' font-size='34' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3ENight Vibes%3C/text%3E%3C/svg%3E"
    },
    {
      title: "Deep Focus",
      artist: "Study Flow",
      preview: "https://cdns-preview-2.dzcdn.net/stream/c-2.mp3",
      cover: "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='100%25' height='100%25' fill='%231e293b'/%3E%3Ctext x='50%25' y='50%25' fill='white' font-size='34' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3EDeep Focus%3C/text%3E%3C/svg%3E"
    },
    {
      title: "Soft Beats",
      artist: "Calm Studio",
      preview: "https://cdns-preview-3.dzcdn.net/stream/c-3.mp3",
      cover: "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='100%25' height='100%25' fill='%231e293b'/%3E%3Ctext x='50%25' y='50%25' fill='white' font-size='34' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3ESoft Beats%3C/text%3E%3C/svg%3E"
    },
    {
      title: "Dream Flow",
      artist: "Night Waves",
      preview: "https://cdns-preview-4.dzcdn.net/stream/c-4.mp3",
      cover: "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600'%3E%3Crect width='100%25' height='100%25' fill='%231e293b'/%3E%3Ctext x='50%25' y='50%25' fill='white' font-size='34' text-anchor='middle' dominant-baseline='middle' font-family='Arial'%3EDream Flow%3C/text%3E%3C/svg%3E"
    }
  ];

  let songs = [];
  let currentIndex = 0;
  let isPlaying = false;
  const audio = new Audio();
  let progressFrameId = null;

  const titleEl = document.getElementById("song-title");
  const artistEl = document.getElementById("artist-name");
  const coverEl = document.getElementById("cover-image");
  const playBtn = document.getElementById("play-btn");
  const nextBtn = document.getElementById("next-btn");
  const prevBtn = document.getElementById("prev-btn");
  const progressBar = document.getElementById("progress-bar");
  const timeDisplay = document.getElementById("time-display");
  const tracksContainer = document.getElementById("tracks-container");

  function formatTime(time) {
    if (!isFinite(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function updateTimeDisplay() {
    timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
  }

  function loadSong(index) {
    const song = songs[index];
    if (!song) return;

    titleEl.textContent = song.title || "Titre inconnu";
    artistEl.textContent = song.artist || "Artiste inconnu";
    coverEl.src = song.cover || coverEl.src;
    audio.src = song.preview || "";
    progressBar.value = 0;
    updateTimeDisplay();
  }

  function startProgressLoop() {
    cancelAnimationFrame(progressFrameId);

    const tick = () => {
      if (!audio.paused && audio.duration) {
        const progress = (audio.currentTime / audio.duration) * 100;
        progressBar.value = progress;
        updateTimeDisplay();
      }
      progressFrameId = requestAnimationFrame(tick);
    };

    progressFrameId = requestAnimationFrame(tick);
  }

  function setPlayState(playing) {
    isPlaying = playing;
    playBtn.textContent = playing ? "⏸" : "▶";
  }

  playBtn.addEventListener("click", async () => {
    if (!audio.src) return;

    try {
      if (isPlaying) {
        audio.pause();
        setPlayState(false);
      } else {
        await audio.play();
        setPlayState(true);
      }
    } catch (error) {
      console.error("Lecture impossible :", error);
    }
  });

  nextBtn.addEventListener("click", async () => {
    if (!songs.length) return;
    currentIndex = (currentIndex + 1) % songs.length;
    loadSong(currentIndex);

    try {
      await audio.play();
      setPlayState(true);
    } catch (error) {
      console.error("Lecture suivante impossible :", error);
      setPlayState(false);
    }
  });

  prevBtn.addEventListener("click", async () => {
    if (!songs.length) return;
    currentIndex = (currentIndex - 1 + songs.length) % songs.length;
    loadSong(currentIndex);

    try {
      await audio.play();
      setPlayState(true);
    } catch (error) {
      console.error("Lecture précédente impossible :", error);
      setPlayState(false);
    }
  });

  progressBar.addEventListener("input", () => {
    if (!audio.duration) return;
    audio.currentTime = (progressBar.value / 100) * audio.duration;
    updateTimeDisplay();
  });

  audio.addEventListener("ended", async () => {
    if (!songs.length) return;
    currentIndex = (currentIndex + 1) % songs.length;
    loadSong(currentIndex);

    try {
      await audio.play();
      setPlayState(true);
    } catch (error) {
      console.error("Lecture automatique impossible :", error);
      setPlayState(false);
    }
  });

  audio.addEventListener("loadedmetadata", updateTimeDisplay);

  function displayTopTracks() {
    tracksContainer.innerHTML = "";

    songs.slice(0, 5).forEach((song, index) => {
      const item = document.createElement("div");
      item.className = "track-item";
      item.id = `track-item-${index}`;

      const img = document.createElement("img");
      img.id = `track-image-${index}`;
      img.src = song.cover;
      img.alt = `${song.title} - ${song.artist}`;

      const label = document.createElement("p");
      label.id = `track-label-${index}`;
      label.textContent = song.title;

      item.appendChild(img);
      item.appendChild(label);

      item.addEventListener("click", async () => {
        currentIndex = index;
        loadSong(index);

        try {
          await audio.play();
          setPlayState(true);
        } catch (error) {
          console.error("Impossible de lancer le morceau :", error);
          setPlayState(false);
        }
      });

      tracksContainer.appendChild(item);
    });
  }

  async function initSongs() {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (data?.data?.length) {
        songs = data.data.map(track => ({
          title: track.title,
          artist: track.artist?.name || "Artiste inconnu",
          preview: track.preview,
          cover: track.album?.cover_medium || track.album?.cover || songsFallback[0].cover
        }));
      } else {
        songs = songsFallback;
      }
    } catch (error) {
      console.error("Erreur API, utilisation des chansons locales :", error);
      songs = songsFallback;
    }

    loadSong(currentIndex);
    displayTopTracks();

    updateTimeDisplay();
    startProgressLoop();
  }

  initSongs();
});