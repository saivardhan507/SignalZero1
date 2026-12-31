# The building

These scripts build the 3D pictures of the site in Blender. Nothing here runs on the website.

- `lib.py` is the kit: walls, people, plants, lamps, camera, lights.
- `roof.py` and `r9.py` to `r0.py` are the floors, one file each. The number is the floor.
- `make.sh` renders everything and writes the files the site serves. The first lines say what to install.
- `shape.py` works out where the letters and the people are, so that the signals on the first screen can bounce off them (`lib/signals.js`). Run it again after `roof.py` changes.
- To try an idea quickly, render one floor small: `art/venv/bin/python art/r9.py 900 16`, then open `art/out/r9.png`.

`photos.py` gives the photos their night colours. The photos come from Pexels and are free to use on a company site:

| File | Photo | By |
| --- | --- | --- |
| `metro.png` | pexels.com/photo/2430972 | Ajay Singh |
| `window.png` | pexels.com/photo/30051929 | Hrishav Jha |
| `tunnel.png` | pexels.com/photo/20379508 | Sairam Rasa |
| `trader.png` | pexels.com/photo/35296233 | Mehedi Hasan |
| `stock.png` | pexels.com/photo/6170407 | Tima Miroshnichenko |
| `doctor.png` | pexels.com/photo/4266943 | Cedric Fauntleroy |

The lettering is Anek by Ek Type, under the SIL Open Font License (`fonts/OFL.txt`).
