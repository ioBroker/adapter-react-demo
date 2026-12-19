/**
 * A small smart home for the demo: rooms, functions, devices and their states below "0_userdata.0".
 * Some values change by themselves, so that the ObjectBrowser shows live updates.
 */

const ROOMS = {
    livingRoom: { en: 'Living room', de: 'Wohnzimmer', ru: 'Гостиная', uk: 'Вітальня', fr: 'Salon', it: 'Soggiorno', es: 'Sala de estar', nl: 'Woonkamer', pl: 'Salon', pt: 'Sala de estar', 'zh-cn': '客厅' },
    kitchen: { en: 'Kitchen', de: 'Küche', ru: 'Кухня', uk: 'Кухня', fr: 'Cuisine', it: 'Cucina', es: 'Cocina', nl: 'Keuken', pl: 'Kuchnia', pt: 'Cozinha', 'zh-cn': '厨房' },
    bedroom: { en: 'Bedroom', de: 'Schlafzimmer', ru: 'Спальня', uk: 'Спальня', fr: 'Chambre', it: 'Camera da letto', es: 'Dormitorio', nl: 'Slaapkamer', pl: 'Sypialnia', pt: 'Quarto', 'zh-cn': '卧室' },
    outside: { en: 'Outside', de: 'Außen', ru: 'Снаружи', uk: 'Надворі', fr: 'Extérieur', it: 'Esterno', es: 'Exterior', nl: 'Buiten', pl: 'Na zewnątrz', pt: 'Exterior', 'zh-cn': '室外' },
};

const FUNCTIONS = {
    light: { en: 'Light', de: 'Licht', ru: 'Свет', uk: 'Світло', fr: 'Lumière', it: 'Luce', es: 'Luz', nl: 'Licht', pl: 'Światło', pt: 'Luz', 'zh-cn': '灯光' },
    heating: { en: 'Heating', de: 'Heizung', ru: 'Отопление', uk: 'Опалення', fr: 'Chauffage', it: 'Riscaldamento', es: 'Calefacción', nl: 'Verwarming', pl: 'Ogrzewanie', pt: 'Aquecimento', 'zh-cn': '供暖' },
    shutter: { en: 'Shutters', de: 'Rollläden', ru: 'Жалюзи', uk: 'Жалюзі', fr: 'Volets', it: 'Tapparelle', es: 'Persianas', nl: 'Rolluiken', pl: 'Rolety', pt: 'Persianas', 'zh-cn': '百叶窗' },
    security: { en: 'Security', de: 'Sicherheit', ru: 'Безопасность', uk: 'Безпека', fr: 'Sécurité', it: 'Sicurezza', es: 'Seguridad', nl: 'Beveiliging', pl: 'Bezpieczeństwo', pt: 'Segurança', 'zh-cn': '安全' },
    weather: { en: 'Weather', de: 'Wetter', ru: 'Погода', uk: 'Погода', fr: 'Météo', it: 'Meteo', es: 'Tiempo', nl: 'Weer', pl: 'Pogoda', pt: 'Tempo', 'zh-cn': '天气' },
    energy: { en: 'Energy', de: 'Energie', ru: 'Энергия', uk: 'Енергія', fr: 'Énergie', it: 'Energia', es: 'Energía', nl: 'Energie', pl: 'Energia', pt: 'Energia', 'zh-cn': '能源' },
};

const HISTORY = { 'history.0': { enabled: true, changesOnly: true, debounceTime: 0, retention: 31536000 } };

/**
 * Devices: id below 0_userdata.0, name, room, function, states.
 * A state is [name, common, initial value].
 */
const DEVICES = [
    {
        id: 'livingRoom.ceilingLight',
        name: 'Ceiling light',
        room: 'livingRoom',
        func: 'light',
        states: [
            ['on', { name: 'Switch', type: 'boolean', role: 'switch.light', read: true, write: true }, true],
            ['brightness', { name: 'Brightness', type: 'number', role: 'level.dimmer', unit: '%', min: 0, max: 100, read: true, write: true }, 80],
            ['color', { name: 'Color', type: 'string', role: 'level.color.rgb', read: true, write: true }, '#FFD580'],
        ],
    },
    {
        id: 'livingRoom.thermostat',
        name: 'Thermostat',
        room: 'livingRoom',
        func: 'heating',
        states: [
            ['setpoint', { name: 'Set temperature', type: 'number', role: 'level.temperature', unit: '°C', min: 5, max: 30, step: 0.5, read: true, write: true, custom: HISTORY }, 21.5],
            ['actual', { name: 'Actual temperature', type: 'number', role: 'value.temperature', unit: '°C', read: true, write: false, custom: HISTORY }, 21.2],
            ['humidity', { name: 'Humidity', type: 'number', role: 'value.humidity', unit: '%', min: 0, max: 100, read: true, write: false, custom: HISTORY }, 45],
            ['mode', { name: 'Mode', type: 'number', role: 'level.mode.thermostat', read: true, write: true, states: { 0: 'Off', 1: 'Auto', 2: 'Manual', 3: 'Boost' } }, 1],
        ],
    },
    {
        id: 'kitchen.light',
        name: 'Kitchen light',
        room: 'kitchen',
        func: 'light',
        states: [['on', { name: 'Switch', type: 'boolean', role: 'switch.light', read: true, write: true }, false]],
    },
    {
        id: 'kitchen.window',
        name: 'Window',
        room: 'kitchen',
        func: 'security',
        states: [
            ['open', { name: 'Opened', type: 'boolean', role: 'sensor.window', read: true, write: false }, false],
            ['battery', { name: 'Battery', type: 'number', role: 'value.battery', unit: '%', min: 0, max: 100, read: true, write: false }, 87],
        ],
    },
    {
        id: 'bedroom.blind',
        name: 'Blind',
        room: 'bedroom',
        func: 'shutter',
        states: [
            ['level', { name: 'Position', type: 'number', role: 'level.blind', unit: '%', min: 0, max: 100, read: true, write: true }, 100],
            ['stop', { name: 'Stop', type: 'boolean', role: 'button.stop', read: false, write: true }, false],
        ],
    },
    {
        id: 'bedroom.motion',
        name: 'Motion sensor',
        room: 'bedroom',
        func: 'security',
        states: [['motion', { name: 'Motion', type: 'boolean', role: 'sensor.motion', read: true, write: false }, false]],
    },
    {
        id: 'outside.weather',
        name: 'Weather station',
        room: 'outside',
        func: 'weather',
        states: [
            ['temperature', { name: 'Temperature', type: 'number', role: 'value.temperature', unit: '°C', read: true, write: false, custom: HISTORY }, 8.4],
            ['wind', { name: 'Wind speed', type: 'number', role: 'value.speed.wind', unit: 'km/h', read: true, write: false }, 12],
            ['forecast', { name: 'Forecast', type: 'string', role: 'weather.title', read: true, write: false }, 'Partly cloudy'],
        ],
    },
    {
        id: 'energy.meter',
        name: 'Energy meter',
        room: 'kitchen',
        func: 'energy',
        states: [
            ['power', { name: 'Power', type: 'number', role: 'value.power', unit: 'W', read: true, write: false, custom: HISTORY }, 420],
            ['total', { name: 'Consumption', type: 'number', role: 'value.energy.consumed', unit: 'kWh', read: true, write: false }, 12873.4],
        ],
    },
];

/**
 * Creates the objects and states of the demo smart home.
 *
 * @returns {{ objects: Record<string, ioBroker.Object>, states: Record<string, ioBroker.State> }}
 */
export function createDemoDevices() {
    const objects = {};
    const states = {};
    const now = Date.now();
    const members = {};

    const addMember = (enumId, id) => {
        members[enumId] = members[enumId] || [];
        members[enumId].push(id);
    };

    // a folder for every first part of the device IDs (rooms, "energy")
    new Set(DEVICES.map(device => device.id.split('.')[0])).forEach(folder => {
        objects[`0_userdata.0.${folder}`] = {
            _id: `0_userdata.0.${folder}`,
            type: 'folder',
            common: { name: ROOMS[folder] || FUNCTIONS[folder] || folder },
            native: {},
        };
    });

    DEVICES.forEach(device => {
        const deviceId = `0_userdata.0.${device.id}`;
        objects[deviceId] = {
            _id: deviceId,
            type: 'device',
            common: { name: device.name, role: device.func },
            native: {},
        };
        addMember(`enum.rooms.${device.room}`, deviceId);
        addMember(`enum.functions.${device.func}`, deviceId);

        device.states.forEach(([name, common, val]) => {
            const id = `${deviceId}.${name}`;
            objects[id] = { _id: id, type: 'state', common: { ...common }, native: {} };
            states[id] = { val, ack: true, ts: now, lc: now - 3_600_000, from: 'system.adapter.javascript.0', q: 0 };
        });
    });

    Object.keys(ROOMS).forEach(room => {
        objects[`enum.rooms.${room}`] = {
            _id: `enum.rooms.${room}`,
            type: 'enum',
            common: { name: ROOMS[room], members: members[`enum.rooms.${room}`] || [] },
            native: {},
        };
    });
    Object.keys(FUNCTIONS).forEach(func => {
        objects[`enum.functions.${func}`] = {
            _id: `enum.functions.${func}`,
            type: 'enum',
            common: { name: FUNCTIONS[func], members: members[`enum.functions.${func}`] || [] },
            native: {},
        };
    });

    return { objects, states };
}

const round = (value, digits) => Math.round(value * 10 ** digits) / 10 ** digits;

/**
 * The values that change by themselves: id and a function that returns the next value.
 */
export const LIVE_VALUES = {
    '0_userdata.0.livingRoom.thermostat.actual': val => round(Math.min(23, Math.max(19.5, val + (Math.random() - 0.5) * 0.4)), 1),
    '0_userdata.0.livingRoom.thermostat.humidity': val => Math.round(Math.min(60, Math.max(35, val + (Math.random() - 0.5) * 4))),
    '0_userdata.0.outside.weather.temperature': val => round(Math.min(14, Math.max(2, val + (Math.random() - 0.5) * 0.6)), 1),
    '0_userdata.0.outside.weather.wind': val => Math.round(Math.min(40, Math.max(0, val + (Math.random() - 0.5) * 6))),
    '0_userdata.0.energy.meter.power': () => Math.round(250 + Math.random() * 900),
    '0_userdata.0.energy.meter.total': val => round(val + 0.01, 2),
    '0_userdata.0.bedroom.motion.motion': () => Math.random() < 0.3,
};
