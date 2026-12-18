const map = L.map('map', {
  crs: L.CRS.Simple, minZoom: -2, maxZoom: 3, zoomSnap: 0.1, preferCanvas: true,
  maxBounds: [[-MAP_H - 300, -300], [300, MAP_W + 300]], maxBoundsViscosity: 0.8
});
const statusEl = document.getElementById('status');
const img = L.imageOverlay('assets/map.svg', MAP_BOUNDS).addTo(map);
img.on('load', () => { if (!statusEl.dataset.err) statusEl.textContent = ''; });
map.fitBounds(MAP_BOUNDS);

const load = name => fetch('data/' + name + '.geojson').then(r => {
  if (!r.ok) throw new Error(name + ': HTTP ' + r.status);
  return r.json();
}).catch(e => { console.error(e); statusEl.dataset.err = 1; statusEl.textContent = 'Не удалось загрузить: ' + name; return null; });

const resIcons = {};
Object.entries(RESOURCES).forEach(([k, f]) => resIcons[k] = mkIcon(f, 38));
const cityIcon = mkIcon('city.png', 55);

const overlays = {};
const resLayers = {};
Object.keys(RESOURCES).forEach(k => overlays[k] = resLayers[k] = L.layerGroup());
const cityLayer = overlays['Города'] = L.layerGroup();
const roadLayer = overlays['Сухопутные дороги'] = L.layerGroup();
const seaLayer = overlays['Морские пути'] = L.layerGroup();

L.control.layers(null, overlays, { collapsed: window.innerWidth < 600 }).addTo(map);
if (VISIBLE_BY_DEFAULT.cities) cityLayer.addTo(map);
if (VISIBLE_BY_DEFAULT.roads) roadLayer.addTo(map);
if (VISIBLE_BY_DEFAULT.sea_roads) seaLayer.addTo(map);
if (VISIBLE_BY_DEFAULT.resources) Object.values(resLayers).forEach(l => l.addTo(map));

// Подписи городов скрываются при сильном отдалении
const updLabels = () => map.getContainer().classList.toggle('zoom-low', map.getZoom() < -0.5);
map.on('zoomend', updLabels); updLabels();

const lines = (data, style, group) => data && L.geoJSON(data, { style }).addTo(group);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

load('roads').then(d => lines(d, STYLES.roads, roadLayer));
load('sea_roads').then(d => lines(d, STYLES.sea_roads, seaLayer));

load('cities').then(d => d && L.geoJSON(d, {
  pointToLayer: (f, ll) => {
    const m = L.marker(ll, { icon: cityIcon, keyboard: false });
    if (f.properties.name) m.bindTooltip(esc(f.properties.name), { permanent: true, direction: 'right', offset: [7, 0], className: 'city-label' });
    return m;
  }
}).eachLayer(l => cityLayer.addLayer(l)));

load('resources').then(d => d && L.geoJSON(d, {
  pointToLayer: (f, ll) => resIcons[f.properties.resource] ? L.marker(ll, { icon: resIcons[f.properties.resource], keyboard: false }) : null,
  onEachFeature: (f, l) => {
    const p = f.properties;
    l.bindPopup('<b>Ресурс:</b> ' + esc(p.resource) +
      (p.civilization ? '<br><b>Цивилизация:</b> ' + esc(p.civilization) : '') +
      (p.region ? '<br><b>Регион:</b> ' + esc(p.region) : ''));
    resLayers[p.resource].addLayer(l);
  }
}));
