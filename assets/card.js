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
    $("message").classList.remove("hidden");
    $("message-title").textContent = "Card not found";
    $("message-text").innerHTML = 'We couldn\'t find that card. <a href="./">See all cards</a>.';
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

  const setLabel = (action) => $("play").setAttribute("aria-label", action + " " + card.title);
  setLabel("Play");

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
    setLabel("Pause");
    hint.textContent = "Playing – tap anywhere to pause";
  });
  const stopped = () => {
    wrap.classList.remove("playing");
    setLabel("Play");
  };
  audio.addEventListener("pause", () => {
    stopped();
    if (!audio.ended && !audio.error) hint.textContent = "Paused – tap anywhere to continue";
  });
  audio.addEventListener("ended", () => {
    stopped();
    hint.textContent = "Tap anywhere to listen again";
  });

  $("play").addEventListener("click", () => {
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });

  // Browsers usually block autoplay without a gesture, so retry on the first
  // interaction anywhere on the page (the play button handles its own clicks).
  const events = ["pointerdown", "touchstart", "keydown", "wheel"];
  const removeGestureStart = () => events.forEach((t) => document.removeEventListener(t, onGesture, true));
  function onGesture(e) {
    removeGestureStart();
    if (e.target.closest && e.target.closest("#play, a")) return;
    if (audio.paused && !audio.ended && !audio.error) audio.play().catch(() => {});
  }

  hint.textContent = "Tap anywhere to listen";
  audio.play().then(removeGestureStart, () => {
    events.forEach((t) => document.addEventListener(t, onGesture, { capture: true, passive: true }));
  });
})();
