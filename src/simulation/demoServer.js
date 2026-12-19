/**
 * A simulated ioBroker server for the demo.
 *
 * The page runs without ioBroker: the real `Connection` of `@iobroker/socket-client` is used, but instead of
 * socket.io it gets a socket from here (option `connect`), which answers the commands from the demo data.
 * So all components talk to the server exactly like in a real installation.
 *
 * Everything that is changed (objects, states, files) lives only in the memory of the browser tab.
 */
import baseObjects from './data/objects.json';
import baseStates from './data/states.json';
import demoFiles from 'virtual:demo-files';
import { createDemoDevices, LIVE_VALUES } from './demoDevices';

const HOST = 'system.host.demo';
const NOT_SUPPORTED = 'This function is not available in the demo';
const LIVE_INTERVAL_MS = 3000;

const ADMIN_ACL = {
    user: 'system.user.admin',
    groups: ['system.group.administrator'],
    file: { list: true, read: true, write: true, create: true, delete: true },
    object: { list: true, read: true, write: true, delete: true },
    state: { list: true, read: true, write: true, create: true, delete: true },
    users: { list: true, read: true, write: true, create: true, delete: true },
    other: { execute: true, http: true, sendto: true },
};

const FILE_ACL = {
    owner: 'system.user.admin',
    ownerGroup: 'system.group.administrator',
    permissions: 1636,
    read: true,
    write: true,
};

const MIME_TYPES = {
    css: 'text/css',
    htm: 'text/html',
    html: 'text/html',
    js: 'application/javascript',
    json: 'application/json',
    json5: 'application/json5',
    md: 'text/markdown',
    txt: 'text/plain',
    log: 'text/plain',
    xml: 'text/xml',
    svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    ico: 'image/x-icon',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    mp4: 'video/mp4',
};
const TEXT_TYPES = ['css', 'htm', 'html', 'js', 'json', 'json5', 'md', 'txt', 'log', 'xml', 'svg', 'ts', 'tsx', 'jsx', 'yaml', 'yml'];

const clone = obj => (obj === undefined ? undefined : JSON.parse(JSON.stringify(obj)));
const getExtension = name => (name.includes('.') ? name.split('.').pop().toLowerCase() : '');
const normalizePath = path => (path || '').replace(/^\/+|\/+$/g, '');

function patternToRegExp(pattern) {
    const escaped = pattern.replace(/[-/\\^$+?.()|[\]{}]/g, '\\$&').replace(/\*/g, '.*');
    return new RegExp(`^${escaped}$`);
}

/** Converts the pattern(s) of getStates/getForeignStates to a filter function */
function patternFilter(pattern) {
    if (!pattern || pattern === '*') {
        return () => true;
    }
    if (Array.isArray(pattern)) {
        const list = new Set(pattern);
        return id => list.has(id);
    }
    if (!pattern.includes('*')) {
        return id => id === pattern;
    }
    const reg = patternToRegExp(pattern);
    return id => reg.test(id);
}

function deepMerge(target, source) {
    Object.keys(source).forEach(key => {
        const value = source[key];
        if (value && typeof value === 'object' && !Array.isArray(value) && target[key] && typeof target[key] === 'object') {
            deepMerge(target[key], value);
        } else if (value === null) {
            delete target[key];
        } else {
            target[key] = clone(value);
        }
    });
    return target;
}

function bytesToBase64(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return btoa(binary);
}

function base64ToBytes(base64) {
    const binary = atob(base64.replace(/^data:[^,]*,/, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

/** The value a state gets when the demo data has none */
function defaultValue(id, common) {
    if (common.def !== undefined) {
        return common.def;
    }
    if (/\.(alive|connected|connection)$/.test(id)) {
        return true;
    }
    switch (common.type) {
        case 'boolean':
            return false;
        case 'number':
            return common.min !== undefined ? common.min : 0;
        case 'string':
            return '';
        default:
            return null;
    }
}

/** The fake socket.io socket of one connection */
class DemoSocket {
    /** @type {Record<string, ((...args: any[]) => void)[]>} */
    handlers = {};

    constructor(server) {
        this.server = server;
        this.connected = true;
        server.clients.add(this);
        // the connection registers its handlers right after it got the socket
        setTimeout(() => this.fire('connect', true), 50);
    }

    on(event, handler) {
        this.handlers[event] = this.handlers[event] || [];
        this.handlers[event].push(handler);
    }

    off(event, handler) {
        if (this.handlers[event]) {
            this.handlers[event] = handler ? this.handlers[event].filter(h => h !== handler) : [];
        }
    }

    emit(command, ...args) {
        const callback = typeof args[args.length - 1] === 'function' ? args.pop() : null;
        // answer asynchronously, like a real server
        setTimeout(() => this.server.handle(command, args, callback), 5);
    }

    fire(event, ...args) {
        (this.handlers[event] || []).slice().forEach(handler => handler(...args));
    }

    close() {
        this.connected = false;
        this.server.clients.delete(this);
    }

    disconnect() {
        this.close();
    }
}

export class DemoServer {
    /** @type {Set<DemoSocket>} */
    clients = new Set();

    /** @type {Record<string, ioBroker.Object>} */
    objects = {};

    /** @type {Record<string, ioBroker.State>} */
    states = {};

    /**
     * The files: key is "namespace/path"
     *
     * @type {Map<string, { size: number; modifiedAt: number; url?: string; data?: string | Uint8Array }>}
     */
    files = new Map();

    liveTimer = null;

    /**
     * @param {{ language?: ioBroker.Languages }} [options]
     */
    constructor(options) {
        this.initObjects(options?.language);
        this.initFiles();
    }

    initObjects(language) {
        const now = Date.now();
        Object.keys(baseObjects).forEach(id => {
            const obj = baseObjects[id];
            // drop the design documents and the old example rooms
            if (!obj.type || id.startsWith('enum.rooms.')) {
                return;
            }
            this.objects[id] = clone(obj);
        });

        // rename the host of the demo data
        Object.keys(this.objects).forEach(id => {
            const obj = this.objects[id];
            if (id.startsWith('system.host.DESKTOP')) {
                delete this.objects[id];
                const newId = id.replace('system.host.DESKTOP', HOST);
                obj._id = newId;
                if (newId === HOST) {
                    obj.common.name = 'demo';
                    obj.common.hostname = 'demo';
                    obj.common.address = ['192.168.1.10'];
                    obj.native = obj.native || {};
                    obj.native.hardware = obj.native.hardware || {};
                    obj.native.hardware.networkInterfaces = {
                        eth0: [
                            { address: '192.168.1.10', netmask: '255.255.255.0', family: 'IPv4', mac: '00:11:22:33:44:55', internal: false, cidr: '192.168.1.10/24' },
                        ],
                    };
                }
                this.objects[newId] = obj;
            } else if (obj.type === 'instance' && obj.common?.host) {
                obj.common.host = 'demo';
            }
        });

        const config = this.objects['system.config'];
        config.common.language = language || 'en';
        config.common.expertMode = false;
        config.native = config.native || {};
        config.native.secret = config.native.secret || 'Zgfr56gFe87jJOM';

        const devices = createDemoDevices();
        Object.assign(this.objects, devices.objects);

        // states for all objects of type state
        Object.keys(this.objects).forEach(id => {
            const obj = this.objects[id];
            if (obj.type === 'state') {
                this.states[id] = {
                    val: defaultValue(id, obj.common || {}),
                    ack: true,
                    ts: now - 60_000,
                    lc: now - 3_600_000,
                    from: 'system.js-controller',
                    q: 0,
                };
            }
        });
        Object.keys(baseStates).forEach(id => {
            this.states[id] = { ...this.states[id], ...baseStates[id], ts: now - 60_000, lc: now - 3_600_000 };
        });
        Object.assign(this.states, devices.states);
    }

    initFiles() {
        demoFiles.forEach(file => {
            this.files.set(file.path, { size: file.size, modifiedAt: file.modifiedAt, url: `./files/${file.path}` });
        });

        // every namespace with files needs a meta object, else the FileBrowser does not show it
        new Set(demoFiles.map(file => file.path.split('/')[0])).forEach(namespace => {
            if (!this.objects[namespace]) {
                this.objects[namespace] = {
                    _id: namespace,
                    type: 'meta',
                    common: { name: namespace, type: 'meta.user' },
                    native: {},
                };
            }
        });
    }

    // ---------------------------------------------------------------- helpers

    broadcast(event, ...args) {
        this.clients.forEach(client => client.fire(event, ...args));
    }

    startLiveValues() {
        if (this.liveTimer) {
            return;
        }
        this.liveTimer = setInterval(() => {
            if (!this.clients.size) {
                return;
            }
            Object.keys(LIVE_VALUES).forEach(id => {
                // not every value changes every time
                if (this.states[id] && Math.random() < 0.6) {
                    this.writeState(id, { val: LIVE_VALUES[id](this.states[id].val), ack: true }, 'system.adapter.javascript.0');
                }
            });
        }, LIVE_INTERVAL_MS);
    }

    writeState(id, state, from) {
        const now = Date.now();
        const old = this.states[id];
        const newState = {
            val: state.val !== undefined ? state.val : (old?.val ?? null),
            ack: !!state.ack,
            ts: state.ts || now,
            lc: !old || old.val !== state.val ? now : old.lc,
            from: from || 'system.adapter.admin.0',
            q: state.q || 0,
            user: 'system.user.admin',
        };
        if (state.expire) {
            newState.expire = state.expire;
        }
        this.states[id] = newState;
        this.broadcast('stateChange', id, clone(newState));
        return newState;
    }

    writeObject(id, obj) {
        obj._id = id;
        obj.ts = Date.now();
        obj.from = 'system.adapter.admin.0';
        obj.user = 'system.user.admin';
        this.objects[id] = obj;
        if (obj.type === 'state' && !this.states[id]) {
            this.states[id] = null;
        }
        this.broadcast('objectChange', id, clone(obj));
    }

    deleteObject(id) {
        if (this.objects[id]) {
            delete this.objects[id];
            this.broadcast('objectChange', id, null);
        }
        if (id in this.states) {
            delete this.states[id];
            this.broadcast('stateChange', id, null);
        }
    }

    getStatesByPattern(pattern) {
        const filter = patternFilter(pattern);
        const result = {};
        Object.keys(this.states).forEach(id => {
            if (filter(id)) {
                result[id] = clone(this.states[id]);
            }
        });
        return result;
    }

    instances(adapter) {
        return Object.values(this.objects)
            .filter(obj => obj.type === 'instance' && (!adapter || obj._id.startsWith(`system.adapter.${adapter}.`)))
            .map(clone);
    }

    adapters(adapter) {
        return Object.values(this.objects)
            .filter(obj => obj.type === 'adapter' && (!adapter || obj._id === `system.adapter.${adapter}`))
            .map(clone);
    }

    readDir(namespace, path) {
        const prefix = `${namespace}/${path ? `${path}/` : ''}`;
        const entries = new Map();
        this.files.forEach((file, key) => {
            if (!key.startsWith(prefix)) {
                return;
            }
            const rest = key.substring(prefix.length);
            const [name, ...more] = rest.split('/');
            if (more.length) {
                if (!entries.has(name)) {
                    entries.set(name, { file: name, stats: {}, isDir: true, acl: FILE_ACL });
                }
            } else {
                entries.set(name, {
                    file: name,
                    stats: { size: file.size },
                    isDir: false,
                    acl: FILE_ACL,
                    modifiedAt: file.modifiedAt,
                    createdAt: file.modifiedAt,
                });
            }
        });
        return [...entries.values()];
    }

    /** Returns the content of a file as bytes or as string */
    async readFileContent(namespace, fileName) {
        const file = this.files.get(`${namespace}/${normalizePath(fileName)}`);
        if (!file) {
            throw new Error('Not exists');
        }
        if (file.data !== undefined) {
            return file.data;
        }
        const response = await fetch(file.url);
        if (!response.ok) {
            throw new Error('Not exists');
        }
        return new Uint8Array(await response.arrayBuffer());
    }

    storeFile(namespace, fileName, data) {
        const key = `${namespace}/${normalizePath(fileName)}`;
        const size = typeof data === 'string' ? new TextEncoder().encode(data).length : data.length;
        this.files.set(key, { size, modifiedAt: Date.now(), data });
        if (!this.objects[namespace]) {
            this.writeObject(namespace, { type: 'meta', common: { name: namespace, type: 'meta.user' }, native: {} });
        }
        this.broadcast('fileChange', namespace, normalizePath(fileName), size);
    }

    generateHistory(id, options) {
        const obj = this.objects[id];
        const state = this.states[id];
        const end = options?.end || Date.now();
        const start = options?.start || end - 24 * 3_600_000;
        const count = Math.min(Math.max(options?.count || 300, 10), 1000);
        const step = Math.max(Math.round((end - start) / count), 1000);
        const values = [];
        const current = typeof state?.val === 'number' ? state.val : 10;
        const type = obj?.common?.type;
        let toggle = false;
        for (let ts = start, i = 0; ts <= end; ts += step, i++) {
            let val;
            if (type === 'boolean') {
                if (Math.random() < 0.05) {
                    toggle = !toggle;
                }
                val = toggle;
            } else {
                const amplitude = Math.max(Math.abs(current) * 0.1, 1);
                val = Math.round((current + Math.sin(i / 15) * amplitude + (Math.random() - 0.5) * amplitude * 0.3) * 100) / 100;
                if (obj?.common?.min !== undefined) {
                    val = Math.max(obj.common.min, val);
                }
                if (obj?.common?.max !== undefined) {
                    val = Math.min(obj.common.max, val);
                }
            }
            values.push({ val, ts, ack: true, q: 0 });
        }
        return { values, step };
    }

    hostInfo() {
        return {
            Platform: 'linux',
            os: 'linux',
            Architecture: 'x64',
            CPUs: 4,
            Speed: 2400,
            Model: 'Demo CPU',
            RAM: 8 * 1024 * 1024 * 1024,
            'System uptime': 864000,
            'Node.js': 'v22.12.0',
            location: '/opt/iobroker/node_modules/iobroker.js-controller',
            NPM: '10.9.0',
            'Disk size': 64 * 1024 * 1024 * 1024,
            'Disk free': 40 * 1024 * 1024 * 1024,
            adapters: {},
        };
    }

    // ---------------------------------------------------------------- commands

    /**
     * Handles one command of a client.
     *
     * @param {string} command
     * @param {any[]} args
     * @param {((...args: any[]) => void) | null} callback
     */
    handle(command, args, callback) {
        const handler = this.commands[command];
        const cb = callback || (() => {});
        if (!handler) {
            console.warn(`[demo server] command "${command}" is not simulated`);
            cb(NOT_SUPPORTED);
            return;
        }
        try {
            const result = handler.call(this, args, cb);
            if (result instanceof Promise) {
                result.catch(e => cb(e?.message || String(e)));
            }
        } catch (e) {
            console.error(`[demo server] error in "${command}": ${e}`);
            cb(e?.message || String(e));
        }
    }

    commands = {
        authenticate: (_args, cb) => {
            this.startLiveValues();
            cb(true, false);
        },
        getVersion: (_args, cb) => cb(null, '7.0.0', 'admin'),
        getAdapterName: (_args, cb) => cb(null, 'admin'),
        getCurrentInstance: (_args, cb) => cb(null, 'admin.0'),
        authEnabled: (_args, cb) => cb(false, 'admin'),
        getUserPermissions: (_args, cb) => cb(null, clone(ADMIN_ACL)),
        updateTokenExpiration: (_args, cb) => cb(null, true),
        logout: (_args, cb) => cb(null),
        checkFeatureSupported: (_args, cb) => cb(null, false),
        checkFeatureSupportedByHost: (_args, cb) => cb(null, false),
        getIsEasyModeStrict: (_args, cb) => cb(null, false),
        getEasyMode: (_args, cb) => cb(null, { strict: false, configs: [] }),
        getRatings: (_args, cb) => cb(null, {}),
        requireLog: (_args, cb) => cb(null),
        log: () => {},
        cmdExec: () => {},

        // subscriptions: the server sends all changes, the connection filters them itself
        subscribe: (_args, cb) => cb(null),
        unsubscribe: (_args, cb) => cb(null),
        subscribeObjects: (_args, cb) => cb(null),
        unsubscribeObjects: (_args, cb) => cb(null),
        subscribeFiles: (_args, cb) => cb(null),
        unsubscribeFiles: (_args, cb) => cb(null),
        clientSubscribe: (_args, cb) => cb(null, { error: NOT_SUPPORTED, accepted: false }),
        clientUnsubscribe: (_args, cb) => cb(null, false),

        // objects
        getObject: ([id], cb) => cb(null, clone(this.objects[id]) || null),
        getObjects: (args, cb) => {
            const list = Array.isArray(args[0]) ? args[0] : null;
            if (list) {
                const result = {};
                list.forEach(id => {
                    if (this.objects[id]) {
                        result[id] = clone(this.objects[id]);
                    }
                });
                cb(null, result);
            } else {
                cb(null, clone(this.objects));
            }
        },
        getAllObjects: (_args, cb) => cb(null, clone(this.objects)),
        getForeignObjects: ([pattern, type], cb) => {
            const filter = patternFilter(pattern);
            const result = {};
            Object.keys(this.objects).forEach(id => {
                if (filter(id) && (!type || this.objects[id].type === type)) {
                    result[id] = clone(this.objects[id]);
                }
            });
            cb(null, result);
        },
        getObjectView: ([design, type, params], cb) => {
            const start = params?.startkey || '';
            const end = params?.endkey || '\u9999';
            const rows = [];
            Object.keys(this.objects)
                .sort()
                .forEach(id => {
                    if (id < start || id > end) {
                        return;
                    }
                    const obj = this.objects[id];
                    if (design === 'custom') {
                        if (obj.common?.custom) {
                            rows.push({ id, value: clone(obj.common.custom) });
                        }
                    } else if (obj.type === type) {
                        rows.push({ id, value: clone(obj) });
                    }
                });
            cb(null, { rows });
        },
        getObjectsCount: (_args, cb) => cb(null, Object.keys(this.objects).length),
        setObject: ([id, obj], cb) => {
            this.writeObject(id, clone(obj));
            cb(null);
        },
        extendObject: ([id, obj], cb) => {
            const existing = this.objects[id] ? clone(this.objects[id]) : { common: {}, native: {} };
            this.writeObject(id, deepMerge(existing, obj));
            cb(null);
        },
        delObject: ([id], cb) => {
            this.deleteObject(id);
            cb(null);
        },
        delObjects: ([id], cb) => {
            Object.keys(this.objects)
                .filter(oid => oid === id || oid.startsWith(`${id}.`))
                .forEach(oid => this.deleteObject(oid));
            cb(null);
        },
        getAdapterInstances: ([adapter], cb) => cb(null, this.instances(adapter)),
        getAdapters: ([adapter], cb) => cb(null, this.adapters(adapter)),
        getCompactInstances: (_args, cb) => {
            const result = {};
            this.instances().forEach(obj => {
                result[obj._id] = {
                    adminTab: obj.common.adminTab,
                    name: obj.common.name,
                    icon: obj.common.icon,
                    enabled: obj.common.enabled,
                    version: obj.common.version,
                };
            });
            cb(null, result);
        },
        getCompactAdapters: (_args, cb) => {
            const result = {};
            this.adapters().forEach(obj => {
                result[obj.common.name] = { icon: obj.common.icon, v: obj.common.version, iv: obj.common.ignoreVersion };
            });
            cb(null, result);
        },
        getCompactHosts: (_args, cb) => {
            const host = this.objects[HOST];
            cb(null, [
                {
                    _id: HOST,
                    common: {
                        name: host.common.name,
                        icon: host.common.icon,
                        color: host.common.color,
                        installedVersion: host.common.installedVersion,
                    },
                    native: { hardware: { networkInterfaces: host.native.hardware.networkInterfaces } },
                },
            ]);
        },
        getCompactSystemConfig: (_args, cb) => {
            const config = this.objects['system.config'];
            cb(null, { common: clone(config.common), native: { secret: config.native.secret } });
        },
        getCompactSystemRepositories: (_args, cb) => cb(null, { common: {}, native: { repositories: {} } }),
        getCompactInstalled: (_args, cb) => cb({}),
        getCompactRepository: (_args, cb) => cb({}),
        getReducedRepository: (_args, cb) => cb(null, {}),
        getHostByIp: ([ip], cb) => cb(ip, clone(this.objects[HOST])),

        // states
        getStates: ([pattern], cb) => cb(null, this.getStatesByPattern(pattern)),
        getForeignStates: ([pattern], cb) => cb(null, this.getStatesByPattern(pattern)),
        getState: ([id], cb) => cb(null, clone(this.states[id]) ?? null),
        setState: ([id, state], cb) => {
            const _state = state !== null && typeof state === 'object' ? state : { val: state, ack: false };
            this.writeState(id, _state);
            cb(null);

            // the simulated devices confirm the commands
            const obj = this.objects[id];
            if (!_state.ack && id.startsWith('0_userdata.0.') && obj?.common?.write) {
                setTimeout(() => this.writeState(id, { val: this.states[id]?.val, ack: true }, 'system.adapter.javascript.0'), 400);
            }
        },
        getBinaryState: (_args, cb) => cb(NOT_SUPPORTED),
        setBinaryState: (_args, cb) => cb(NOT_SUPPORTED),
        getHistory: ([id, options], cb) => {
            const { values, step } = this.generateHistory(id, options);
            cb(null, values, step, options?.sessionId);
        },

        // files
        readDir: ([namespace, path], cb) => cb(null, this.readDir(namespace, normalizePath(path))),
        readFile: async ([namespace, fileName], cb) => {
            const content = await this.readFileContent(namespace, fileName);
            const ext = getExtension(fileName);
            const mime = MIME_TYPES[ext] || 'application/octet-stream';
            if (typeof content === 'string') {
                cb(null, content, mime);
            } else if (TEXT_TYPES.includes(ext)) {
                cb(null, new TextDecoder().decode(content), mime);
            } else {
                cb(null, { type: 'Buffer', data: Array.from(content) }, mime);
            }
        },
        readFile64: async ([namespace, fileName], cb) => {
            const content = await this.readFileContent(namespace, fileName);
            const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : content;
            cb(null, bytesToBase64(bytes), MIME_TYPES[getExtension(fileName)] || 'application/octet-stream');
        },
        writeFile: ([namespace, fileName, data], cb) => {
            this.storeFile(namespace, fileName, typeof data === 'string' ? data : new Uint8Array(data));
            cb(null);
        },
        writeFile64: ([namespace, fileName, base64], cb) => {
            this.storeFile(namespace, fileName, base64ToBytes(base64));
            cb(null);
        },
        fileExists: ([namespace, fileName], cb) => cb(null, this.files.has(`${namespace}/${normalizePath(fileName)}`)),
        deleteFile: ([namespace, fileName], cb) => {
            this.files.delete(`${namespace}/${normalizePath(fileName)}`);
            this.broadcast('fileChange', namespace, normalizePath(fileName), null);
            cb(null);
        },
        deleteFolder: ([namespace, folderName], cb) => {
            const prefix = `${namespace}/${normalizePath(folderName)}/`;
            [...this.files.keys()].filter(key => key.startsWith(prefix)).forEach(key => this.files.delete(key));
            cb(null);
        },
        rename: ([namespace, oldName, newName], cb) => {
            const oldKey = `${namespace}/${normalizePath(oldName)}`;
            const newKey = `${namespace}/${normalizePath(newName)}`;
            [...this.files.keys()].forEach(key => {
                if (key === oldKey || key.startsWith(`${oldKey}/`)) {
                    const file = this.files.get(key);
                    this.files.delete(key);
                    this.files.set(newKey + key.substring(oldKey.length), file);
                }
            });
            cb(null);
        },
        renameFile: (args, cb) => this.commands.rename(args, cb),
        chmodFile: (_args, cb) => cb(null, []),
        chownFile: (_args, cb) => cb(null, []),
        readLogs: (_args, cb) => cb(null, []),

        // messages to instances and hosts
        sendTo: ([instance, command], cb) => cb({ error: `${NOT_SUPPORTED} (sendTo "${instance}": "${command}")` }),
        sendToHost: ([, command], cb) => {
            switch (command) {
                case 'getHostInfo':
                case 'getHostInfoShort':
                    cb(this.hostInfo());
                    break;
                case 'getNotifications':
                    cb({});
                    break;
                case 'getLogs':
                    cb([
                        `${new Date().toISOString()} - info: host.demo iobroker.js-controller 7.0.0 started`,
                        `${new Date().toISOString()} - info: admin.0 http server listening on port 8081`,
                    ]);
                    break;
                default:
                    cb({ error: NOT_SUPPORTED });
                    break;
            }
        },
        encrypt: ([text], cb) => cb(null, btoa(unescape(encodeURIComponent(text)))),
        decrypt: ([text], cb) => cb(null, decodeURIComponent(escape(atob(text)))),
        changePassword: (_args, cb) => cb(NOT_SUPPORTED),
        updateLicenses: (_args, cb) => cb(NOT_SUPPORTED),
    };

    /** The function for the option `connect` of the connection */
    connect = () => new DemoSocket(this);
}
