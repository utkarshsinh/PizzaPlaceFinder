// const myMap = L.map('map').setView([22.9074872, 79.07306671], 5);
const myMap = L.map('map').setView([37.0902, -95.7129], 4.4);

const tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Coded by Utkarsh with ❤️';
const tileLayer = L.tileLayer(tileUrl, { attribution });
tileLayer.addTo(myMap);


function generateList(shops) {
  const ul = document.querySelector('.list');
  shops.eachLayer((marker) => {
    const shop = marker.feature;
    const li = document.createElement('li');
    const div = document.createElement('div');
    const a = document.createElement('a');
    const p = document.createElement('p');
    a.addEventListener('click', (event) => {
        event.preventDefault();
        flyToStore(marker);
    });
    div.classList.add('shop-item');
    a.innerText = shop.properties.name;
    a.href = '#';
    p.innerText = shop.properties.address;

    div.appendChild(a);
    div.appendChild(p);
    li.appendChild(div);
    ul.appendChild(li);
  });
}

function makePopupContent(shop) {
  return `
    <div>
        <h4>${shop.properties.name}</h4>
        <p>${shop.properties.address}</p>
        <div class="phone-number">
            <a href="tel:${shop.properties.phone}">${shop.properties.phone}</a>
        </div>
    </div>
  `;
}
function onEachFeature(feature, layer) {
    layer.bindPopup(makePopupContent(feature), { closeButton: false, offset: L.point(0, -8) });
}

var myIcon = L.icon({
    iconUrl: 'marker.png',
    iconSize: [30, 40]
});

const shopsLayer = L.geoJSON(storeList, {
    onEachFeature: onEachFeature,
    pointToLayer: function(feature, latlng) {
        return L.marker(latlng, { icon: myIcon });
    }
});
shopsLayer.addTo(myMap);
generateList(shopsLayer);

const storeZoom = 14;
let pendingMarker = null;

function flyToStore(marker) {
    myMap.closePopup();
    myMap.flyTo(marker.getLatLng(), storeZoom, { duration: 3 });
    pendingMarker = marker;
    // With animation disabled, flyTo can finish before it returns.
    openPopupOnArrival();
}

function openPopupOnArrival() {
    if (!pendingMarker || myMap.getZoom() !== storeZoom) return;

    // Resizing also fires moveend. Check the destination, allowing for pixel rounding.
    const target = myMap.latLngToContainerPoint(pendingMarker.getLatLng());
    if (target.distanceTo(myMap.getSize().divideBy(2)) <= 2) {
        const marker = pendingMarker;
        pendingMarker = null;
        marker.openPopup();
    }
}

// A new flight, pan or zoom supersedes the previous selection.
myMap.on('movestart', () => {
    pendingMarker = null;
});
myMap.on('moveend', openPopupOnArrival);

// A directly opened marker may auto-pan into view before popupopen fires.
myMap.on('autopanstart popupopen', () => {
    if (!pendingMarker) return;
    pendingMarker = null;
    myMap.stop();
});
