# PizzaPlaceFinder

Browse pizza outlets in a list or on a Leaflet map. Select a store to zoom
to its marker and see the address and phone link. If you select another
store while the map is moving, only the latest selection opens a popup.

## Run locally

From the repository root, start a local web server with Python 3.

```sh
python3 -m http.server 8088 --bind 127.0.0.1
```

Open [the locator](http://127.0.0.1:8088/) in a browser. The site uses
Leaflet 1.7.1 from unpkg, OpenStreetMap tiles and a Google font, so the full
map needs an internet connection. Press Ctrl+C to stop the server.

## Check rapid store selection

Open [the browser test](http://127.0.0.1:8088/store-selection.test.html)
with the same server running. It loads Leaflet and uses two fictional stores
on a blank map. It makes no tile requests and does not load the store dataset.

The test selects Oak Street Pizza, selects Sunset Slice 450 milliseconds
later, then resizes the map mid-flight. It records every popup so even a
brief appearance of the first store is caught. In a browser with map
animation enabled, the expected result is

```text
PASS — opened Sunset Slice
```

## How it works

- [stores.js](stores.js) supplies GeoJSON points in longitude, latitude order.
- [app.js](app.js) creates the markers and links each list entry to its marker.
  When Leaflet reports `moveend`, the locator checks that the map reached
  the selected marker before opening its popup.
- The base map uses tiles from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
