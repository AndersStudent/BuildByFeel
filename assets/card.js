(async function () {
  const $ = (id) => document.getElementById(id);
  const fmt = (s) => {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    return m + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  };

  const id = new URLSearchParams(location.search).get("id");
  let cards = [];
  try {
    const res = await fetch("cards.json", { cache: "no-cache" });
    cards = await res.json();
  } catch (e) {
    /* handled below */
  }

  const card = cards.find((c) => c.id === id);
  if (!card) {
    $("player").classList.add("hidden");
    $("title").textContent = "Card not found";
    $("text").innerHTML = 'We couldn\'t find that card. <a href="./">See all cards</a>.';
    return;
  }

  document.title = card.title + " · BuildByFeel";
  $("subtitle").textContent = card.subtitle || "";
  $("title").textContent = card.title;
  $("text").textContent = card.text || "";

  const audio = $("audio");
  const wrap = $("player");
  const hint = $("hint");
  audio.src = card.audio;

  audio.addEventListener("error", () => {
    hint.textContent = "The audio for this card isn't available yet.";
    hint.classList.add("error");
    $("play").disabled = true;
  });
  audio.addEventListener("loadedmetadata", () => ($("total").textContent = fmt(audio.duration)));
  audio.addEventListener("timeupdate", () => {
    $("current").textContent = fmt(audio.currentTime);
    $("bar").style.width = (audio.duration ? (audio.currentTime / audio.duration) * 100 : 0) + "%";
  });
  audio.addEventListener("play", () => {
    wrap.classList.add("playing");
    $("play").setAttribute("aria-label", "Pause");
    hint.textContent = "Listening…";
  });
  const stopped = () => {
    wrap.classList.remove("playing");
    $("play").setAttribute("aria-label", "Play");
  };
  audio.addEventListener("pause", () => {
    stopped();
    if (!audio.ended && !audio.error) hint.textContent = "Paused";
  });
  audio.addEventListener("ended", () => {
    stopped();
    hint.textContent = "Tap to listen again";
  });

  $("play").addEventListener("click", () => {
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });

  $("seek").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (audio.duration) audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
  });

  // Browsers usually block autoplay without a gesture, so retry on the first
  // interaction anywhere on the page (the play button handles its own clicks).
  const events = ["pointerdown", "touchstart", "keydown", "wheel"];
  const removeGestureStart = () => events.forEach((t) => document.removeEventListener(t, onGesture, true));
  function onGesture(e) {
    removeGestureStart();
    if (e.target.closest && e.target.closest("#play, #seek, a")) return;
    if (audio.paused && !audio.ended && !audio.error) audio.play().catch(() => {});
  }

  hint.textContent = "Tap to listen";
  audio.play().then(removeGestureStart, () => {
    events.forEach((t) => document.addEventListener(t, onGesture, { capture: true, passive: true }));
  });
})();
