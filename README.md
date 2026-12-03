# Preschool Games

Two classroom games for preschoolers, made to run in any web browser:

- **Animal Picture Match** (`memory-game.html`): a memory game with cartoon animals, for one player or Red Team vs. Blue Team.
- **Letter Review** (`letter-review.html`): big, easy-to-read letter flash cards. The teacher chooses letters or letter sets first.
- **Letter Picture Cards** (`letter-picture-cards.html`): the same letter game using the classroom's Fundations picture cards.
- **Find the Gingerbread Friend** (`gingerbread.html`): 26 lettered gingerbread houses with twinkling lights. Children guess which house the gingerbread friend is hiding behind; the teacher picks the hiding letter (or a random one).

`index.html` is the home page that links to both.

Everything is plain HTML in single files with nothing to install. The drawings and the letter font are built into the files, so the games also work offline once they have loaded.

## Usage stats

Page visits and play time are counted with [GoatCounter](https://www.goatcounter.com) (no cookies, no personal data). `usage.js` sends one event per play session, named `play/<game>/<classroom>/<length>`, for example `play/gingerbread/room-4-board/5-10-min`.

- A play session is time when someone is tapping the game. Three quiet minutes end it, so a board left open doesn't count.
- The classroom name belongs to the device, not to a child. Set it at the bottom of the home page, or open a link ending in `?room=room-4` once on that device.
- If GoatCounter is blocked or offline, the games work the same.
