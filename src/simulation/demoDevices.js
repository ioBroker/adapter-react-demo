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
 * Icons of the devices: paths of Material Design Icons (Apache License 2.0), as in the icon library of
 * @iobroker/gui-components. A device gets its icon as SVG data URL in common.icon; the ObjectBrowser draws
 * such an SVG inline, so currentColor follows the theme.
 */
const ICON_PATHS = {
    // ceiling-light
    ceilingLight: 'M8,9H11V4H13V9H16L20,17H4L8,9M14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18H14Z',
    // thermostat
    thermostat: 'M16.95,16.95L14.83,14.83C15.55,14.1 16,13.1 16,12C16,11.26 15.79,10.57 15.43,10L17.6,7.81C18.5,9 19,10.43 19,12C19,13.93 18.22,15.68 16.95,16.95M12,5C13.57,5 15,5.5 16.19,6.4L14,8.56C13.43,8.21 12.74,8 12,8A4,4 0 0,0 8,12C8,13.1 8.45,14.1 9.17,14.83L7.05,16.95C5.78,15.68 5,13.93 5,12A7,7 0 0,1 12,5M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12C22,6.47 17.5,2 12,2Z',
    // lightbulb
    light: 'M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z',
    // window-closed-variant
    window: 'M21 20V2H3V20H1V23H23V20M19 4V11H13V4M5 4H11V11H5M5 20V13H11V20M13 20V13H19V20Z',
    // blinds
    blind: 'M3,2H21A1,1 0 0,1 22,3V5A1,1 0 0,1 21,6H20V13A1,1 0 0,1 19,14H13V16.17C14.17,16.58 15,17.69 15,19A3,3 0 0,1 12,22A3,3 0 0,1 9,19C9,17.69 9.83,16.58 11,16.17V14H5A1,1 0 0,1 4,13V6H3A1,1 0 0,1 2,5V3A1,1 0 0,1 3,2M12,18A1,1 0 0,0 11,19A1,1 0 0,0 12,20A1,1 0 0,0 13,19A1,1 0 0,0 12,18Z',
    // motion-sensor
    motion: 'M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z',
    // weather-partly-cloudy
    weather: 'M12.74,5.47C15.1,6.5 16.35,9.03 15.92,11.46C17.19,12.56 18,14.19 18,16V16.17C18.31,16.06 18.65,16 19,16A3,3 0 0,1 22,19A3,3 0 0,1 19,22H6A4,4 0 0,1 2,18A4,4 0 0,1 6,14H6.27C5,12.45 4.6,10.24 5.5,8.26C6.72,5.5 9.97,4.24 12.74,5.47M11.93,7.3C10.16,6.5 8.09,7.31 7.31,9.07C6.85,10.09 6.93,11.22 7.41,12.13C8.5,10.83 10.16,10 12,10C12.7,10 13.38,10.12 14,10.34C13.94,9.06 13.18,7.86 11.93,7.3M13.55,3.64C13,3.4 12.45,3.23 11.88,3.12L14.37,1.82L15.27,4.71C14.76,4.29 14.19,3.93 13.55,3.64M6.09,4.44C5.6,4.79 5.17,5.19 4.8,5.63L4.91,2.82L7.87,3.5C7.25,3.71 6.65,4.03 6.09,4.44M18,9.71C17.91,9.12 17.78,8.55 17.59,8L19.97,9.5L17.92,11.73C18.03,11.08 18.05,10.4 18,9.71M3.04,11.3C3.11,11.9 3.24,12.47 3.43,13L1.06,11.5L3.1,9.28C3,9.93 2.97,10.61 3.04,11.3M19,18H16V16A4,4 0 0,0 12,12A4,4 0 0,0 8,16H6A2,2 0 0,0 4,18A2,2 0 0,0 6,20H19A1,1 0 0,0 20,19A1,1 0 0,0 19,18Z',
    // meter-electric
    meter: 'M12 2C7.04 2 3 6.04 3 11C3 14.91 5.5 18.24 9 19.47V22H11V19.94C11.33 20 11.66 20 12 20S12.67 20 13 19.94V22H15V19.47C18.5 18.23 21 14.9 21 11C21 6.04 16.96 2 12 2M14.25 14L11.25 17L9.75 15.5L11 14.25L9.75 13L12.75 10L14.25 11.5L13 12.75L14.25 14M16 9H8V7H16V9Z',
};

const svgIcon = name =>
    `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="${ICON_PATHS[name]}"/></svg>`)}`;

/** The states that show the connection and the errors of a device (common.statusStates) */
const STATUS_STATES = [
    ['available', { name: 'Reachable', type: 'boolean', role: 'indicator.reachable', read: true, write: false }],
    ['error', { name: 'Error', type: 'string', role: 'indicator.error', read: true, write: false }],
];

/**
 * Devices: id below 0_userdata.0, name, icon, room, function, states and the initial values of their status:
 * reachable (default true) and error (default: none).
 * A state is [name, common, initial value].
 */
const DEVICES = [
    {
        id: 'livingRoom.ceilingLight',
        name: 'Ceiling light',
        icon: 'ceilingLight',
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
        icon: 'thermostat',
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
        icon: 'light',
        room: 'kitchen',
        func: 'light',
        states: [['on', { name: 'Switch', type: 'boolean', role: 'switch.light', read: true, write: true }, false]],
    },
    {
        id: 'kitchen.window',
        name: 'Window',
        icon: 'window',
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
        icon: 'blind',
        reachable: false,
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
        icon: 'motion',
        error: 'Battery low',
        room: 'bedroom',
        func: 'security',
        states: [['motion', { name: 'Motion', type: 'boolean', role: 'sensor.motion', read: true, write: false }, false]],
    },
    {
        id: 'outside.weather',
        name: 'Weather station',
        icon: 'weather',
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
        icon: 'meter',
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
            common: {
                name: device.name,
                role: device.func,
                icon: svgIcon(device.icon),
                statusStates: { onlineId: 'available', errorId: 'error' },
            },
            native: {},
        };
        addMember(`enum.rooms.${device.room}`, deviceId);
        addMember(`enum.functions.${device.func}`, deviceId);

        const status = [device.reachable ?? true, device.error ?? ''];
        [...device.states, ...STATUS_STATES.map((state, i) => [...state, status[i]])].forEach(([name, common, val]) => {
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
    // the weather station loses its connection now and then: the ObjectBrowser animates the connection icon
    '0_userdata.0.outside.weather.available': val => (val ? Math.random() > 0.1 : Math.random() > 0.5),
};
