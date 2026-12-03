/*
  Play-time counts for the Preschool Games site.

  Sends one GoatCounter event per play session:
    play/<game>/<classroom>/<length>
  e.g. play/gingerbread/room-4-board/5-10-min

  - A session is time when someone is actually tapping or typing. After 3 minutes
    with no taps the session ends, so a board left open doesn't count as playing.
  - The classroom name belongs to the device (the board, an iPad), not to a child.
    Set it on the home page, or open any page once with ?room=room-4 in the link.
  - Nothing about children is recorded. If GoatCounter is blocked or offline,
    the games work exactly the same.
*/
(function () {
  "use strict";

  var ROOM_KEY = "prekgames.room";
  var IDLE_MS = 3 * 60 * 1000;      // a gap this long ends a play session
  var TAIL_MS = 30 * 1000;          // time after the last tap (looking, talking)

  var me = document.currentScript;
  var game = (me && me.getAttribute("data-game")) || "unknown";
  var gameTitle = (me && me.getAttribute("data-title")) || document.title;

  // ---------- classroom name (per device) ----------
  function cleanRoom(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
  }

  function getRoom() {
    try { return localStorage.getItem(ROOM_KEY) || ""; } catch (e) { return ""; }
  }

  function setRoom(text) {
    var room = cleanRoom(text);
    try {
      if (room) localStorage.setItem(ROOM_KEY, room);
      else localStorage.removeItem(ROOM_KEY);
    } catch (e) { /* storage blocked: stats just say "no-name" */ }
    return room;
  }

  // A shared link like .../games/?room=room-4 names this device once.
  try {
    var params = new URLSearchParams(location.search);
    if (params.has("room")) setRoom(params.get("room"));
  } catch (e) { /* old browser: ignore */ }

  window.prekUsage = { getRoom: getRoom, setRoom: setRoom, cleanRoom: cleanRoom };

  if (game === "home") return; // the home page only handles the classroom name

  // ---------- play sessions ----------
  var sessionStart = null;
  var lastActive = 0;

  function lengthBucket(ms) {
    var min = ms / 60000;
    if (min < 1) return ["under-1-min", "under 1 min"];
    if (min < 5) return ["1-5-min", "1-5 min"];
    if (min < 10) return ["5-10-min", "5-10 min"];
    if (min < 20) return ["10-20-min", "10-20 min"];
    if (min < 40) return ["20-40-min", "20-40 min"];
    return ["40-plus-min", "40+ min"];
  }

  function send(path, title) {
    var gc = window.goatcounter;
    if (gc && typeof gc.count === "function") {
      try { gc.count({ path: path, title: title, event: true }); } catch (e) { /* ignore */ }
    }
  }

  function endSession() {
    if (sessionStart === null) return;
    var ms = (lastActive - sessionStart) + TAIL_MS;
    sessionStart = null;
    var room = getRoom() || "no-name";
    var bucket = lengthBucket(ms);
    send(
      "play/" + game + "/" + room + "/" + bucket[0],
      gameTitle + " · " + room + " · " + bucket[1]
    );
  }

  function activity() {
    var now = Date.now();
    if (sessionStart !== null && now - lastActive > IDLE_MS) endSession();
    if (sessionStart === null) sessionStart = now;
    lastActive = now;
  }

  ["pointerdown", "keydown", "touchstart"].forEach(function (type) {
    window.addEventListener(type, activity, { capture: true, passive: true });
  });

  // end the session after 3 quiet minutes, or when the page is hidden or closed
  setInterval(function () {
    if (sessionStart !== null && Date.now() - lastActive > IDLE_MS) endSession();
  }, 30 * 1000);

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") endSession();
  });
  window.addEventListener("pagehide", endSession);
})();
