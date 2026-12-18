// Общие настройки (используются картой и админкой)
const MAP_W = 7030, MAP_H = 3542;
const MAP_BOUNDS = [[-MAP_H, 0], [0, MAP_W]];
const ICON_DIR = 'assets/icons/';
const RESOURCES = {
  'Железо': 'iron.png', 'Золотая руда': 'gold.png', 'Камень': 'stone.png',
  'Лошади': 'horses.png', 'Нефть': 'oil.png', 'Уголь': 'coal.png', 'Уран': 'uranium.png'
};
const STYLES = {
  roads: { color: '#8B4513', weight: 3, opacity: .9 },
  sea_roads: { color: '#00A6C7', weight: 4, opacity: .9, dashArray: '8, 6' }
};
// Какие слои включены при открытии карты
const VISIBLE_BY_DEFAULT = { cities: true, roads: true, sea_roads: true, resources: false };
const mkIcon = (file, size, base = '') =>
  L.icon({ iconUrl: base + ICON_DIR + file, iconSize: [size, size], iconAnchor: [size / 2, size / 2], className: 'ico' });
