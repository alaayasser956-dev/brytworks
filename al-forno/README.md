# Al Forno, Norwich

New website for alfornorestaurant.co.uk. Plain HTML, CSS and JavaScript: no build step, no libraries, no cookies.
To put it online, upload this folder to any web host.

- `index.html`: the home page, with the scroll scenes.
- `menu.html`: the full menu. Edit dishes and prices here.
- `rooms.html`: the list of rooms. `room-1.html` to `room-12.html`: one page per room, with its photos, price and details. A price change goes in both the list and the room's page.
- `book.html`: the request form, which opens an email. `book.html?room=5` opens it with Room 5 chosen.
- `contact.html`: phone, email, address, hours, parking and a message form, which also opens an email.
- The header and footer are repeated in every page, so change them in each one.
- `styles.css`: colours and sizes are named at the top.
- `script.js`: scroll effects, menu tabs, and the booking request.
- `img/` (room photos in `img/rooms/`), `fonts/`: IM Fell French Canon and Libre Caslon Text (SIL Open Font Licence). Photos of the rooms and dining room are from the current site.

The engravings: the bottle, glass, fork and candle are drawn in SVG inside `index.html` and moved by `script.js` as you scroll. The `plate-*` pictures are free Pexels photos (5907577, 4079522, 921374, 35233318) redrawn as line engravings, so they are illustrations and not Al Forno's own dishes. `plate-evening` is the restaurant's own dining room photo, redrawn the same way.
