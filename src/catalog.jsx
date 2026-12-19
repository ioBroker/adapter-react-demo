/**
 * The catalog of the demonstrated components.
 *
 * An entry describes how a component is shown:
 * - group: section in the menu
 * - component: the React component
 * - description: one sentence about it
 * - props(app): the fixed props
 * - options: the props that can be changed in the options panel ({ type: 'checkbox' | 'text' | 'number' | 'select', default, options })
 * - optionChanged(name, value, options): called when an option changes; may change other options
 * - value / valueProp / changeProp: for controlled components: the initial value and the names of its props
 * - dialog: shown by a button, closed with onClose
 * - fill: the component fills the whole area (ObjectBrowser, FileBrowser)
 * - render(app, props): own rendering instead of <component {...props} />
 * - example: usage example
 */
import React from 'react';
import { Box, Button, Checkbox, FormControlLabel, LinearProgress, Stack, Typography } from '@mui/material';
import { Bolt, Memory, Thermostat as ThermostatIcon, Wifi } from '@mui/icons-material';

import {
    I18n,
    ColorPicker,
    ComplexCron,
    SimpleCron,
    FileBrowser,
    Icon,
    IconPicker,
    IconSelector,
    Image,
    InfoBox,
    Loader,
    LoaderPT,
    LoaderNW,
    LoaderMV,
    LoaderHA,
    LoaderCommunity,
    Logo,
    ObjectBrowser,
    SaveCloseButtons,
    Schedule,
    SelectWithIcon,
    StatCard,
    TextWithIcon,
    ToggleThemeMenu,
    TreeTable,
    UploadImage,
    DeviceTypeSelector,
    DeviceTypeIcon,
    // animated icons
    IconPlayPause,
    IconStatusLed,
    IconResult,
    IconRefresh,
    IconBell,
    IconMenuArrow,
    IconTrash,
    IconConnectionState,
    IconExpertMode,
    IconFolder,
    IconCopyToClipboard,
    IconThemeMode,
    IconUpload,
    IconFilter,
    // icons
    IconAdapter,
    IconAlias,
    IconButtonImage,
    IconChannel,
    IconClearFilter,
    IconClosed,
    IconCopy,
    IconDevice,
    IconDocument,
    IconDocumentReadOnly,
    IconExpert,
    IconFx,
    IconInstance,
    IconLogout,
    IconNoIcon,
    IconOpen,
    IconState,
    IconVacuum,
    IconRoom,
    Cleaner,
    DoorClosed,
    DoorOpened,
    FireOff,
    FireOn,
    FloodOff,
    FloodOn,
    Gate,
    HeatValve,
    Home,
    Humidity,
    Jalousie,
    MotionOff,
    MotionOn,
    PushButton,
    RGB,
    Socket,
    Thermometer,
    Thermostat,
    Valve,
    WindowClosed,
    WindowOpened,
    WindowTilted,
    // dialogs
    DialogComplexCron,
    DialogConfirm,
    DialogCron,
    DialogError,
    DialogMessage,
    DialogSelectID,
    DialogSelectFile,
    DialogSimpleCron,
    DialogTextInput,
} from '@iobroker/gui-components';

// loaded only when shown: @iobroker/json-config is big
const JsonConfigDemo = React.lazy(() =>
    import('./Components/JsonConfigDemo').then(module => ({ default: module.JsonConfigDemo })),
);

/** An object of every type that DialogSelectID can select in the demo */
const SELECT_ID_EXAMPLES = {
    state: '0_userdata.0.livingRoom.ceilingLight.on',
    channel: 'admin.0.info',
    device: '0_userdata.0.livingRoom.thermostat',
    instance: 'system.adapter.admin.0',
};

const ADMIN_ICON =
    'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iY3VycmVudENvbG9yIiBkPSJNMTIgMTJjMi4yMSAwIDQtMS43OSA0LTRzLTEuNzktNC00LTQtNCAxLjc5LTQgNCAxLjc5IDQgNCA0em0wIDJjLTIuNjcgMC04IDEuMzQtOCA0djJoMTZ2LTJjMC0yLjY2LTUuMzMtNC04LTR6Ii8+PC9zdmc+';

const USERS = [
    { _id: 'system.user.admin', type: 'user', common: { name: 'Administrator', icon: ADMIN_ICON, color: '#e53935' }, native: {} },
    { _id: 'system.user.user', type: 'user', common: { name: 'User', icon: ADMIN_ICON, color: '#43a047' }, native: {} },
    { _id: 'system.user.guest', type: 'user', common: { name: 'Guest', icon: ADMIN_ICON, color: '#1e88e5' }, native: {} },
];

const TREE_COLUMNS = [
    {
        title: 'Name',
        field: 'name',
        cellStyle: { maxWidth: '12rem', overflow: 'hidden', wordBreak: 'break-word' },
        subField: 'description',
        subStyle: { opacity: 0.6, fontSize: 12 },
    },
    {
        title: 'Type',
        field: 'type',
        editable: true,
        lookup: { number: 'Number', string: 'String', boolean: 'Boolean' },
    },
    {
        title: 'Unit',
        field: 'unit',
        editable: true,
        type: 'string',
    },
    {
        title: 'Color',
        field: 'color',
        editable: true,
        type: 'color',
    },
];

const TREE_DATA = [
    { id: 'temperature', name: 'Temperature', description: 'Sensors', type: 'number', unit: '°C', color: '#e53935' },
    { id: 'livingRoom', parentId: 'temperature', name: 'Living room', description: 'Wall sensor', type: 'number', unit: '°C', color: '#fb8c00' },
    { id: 'bedroom', parentId: 'temperature', name: 'Bedroom', description: 'Thermostat', type: 'number', unit: '°C', color: '#fdd835' },
    { id: 'light', name: 'Light', description: 'Switches', type: 'boolean', unit: '', color: '#43a047' },
    { id: 'message', name: 'Message', description: 'Text', type: 'string', unit: '', color: '#1e88e5' },
];

const LOADERS = { Loader, LoaderPT, LoaderNW, LoaderMV, LoaderHA, LoaderCommunity };

const ICONS = {
    IconAdapter,
    IconAlias,
    IconButtonImage,
    IconChannel,
    IconClearFilter,
    IconClosed,
    IconCopy,
    IconDevice,
    IconDocument,
    IconDocumentReadOnly,
    IconExpert,
    IconFx,
    IconInstance,
    IconLogout,
    IconNoIcon,
    IconOpen,
    IconState,
    IconVacuum,
};

const DEVICE_ICONS = {
    Cleaner,
    DoorClosed,
    DoorOpened,
    FireOff,
    FireOn,
    FloodOff,
    FloodOn,
    Gate,
    HeatValve,
    Home,
    Humidity,
    Jalousie,
    MotionOff,
    MotionOn,
    PushButton,
    RGB,
    Socket,
    Thermometer,
    Thermostat,
    Valve,
    WindowClosed,
    WindowOpened,
    WindowTilted,
};

const ROOM_ICONS = ['living room', 'kitchen', 'bedroom', 'bathroom', 'garage', 'garden', 'office', 'hallway'];

function IconTile({ name, children }) {
    return (
        <Box
            sx={{
                width: 120,
                height: 90,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Box sx={{ height: 40, display: 'flex', alignItems: 'center', fontSize: 36 }}>{children}</Box>
            <Typography sx={{ fontSize: 11, opacity: 0.8 }}>{name}</Typography>
        </Box>
    );
}

/** The animated icons with the switches that start their animations */
function AnimatedIconsDemo() {
    const [on, setOn] = React.useState(false);
    const [count, setCount] = React.useState(3);
    const [replay, setReplay] = React.useState(0);
    const connection = ['connected', 'connecting', 'disconnected'][replay % 3];
    const themeMode = ['light', 'dark', 'blue', 'colored'][replay % 4];
    const result = ['success', 'warning', 'error'][replay % 3];

    const icons = {
        IconPlayPause: <IconPlayPause running={on} />,
        IconStatusLed: (
            <IconStatusLed
                color={on ? '#43a047' : '#e53935'}
                beat={replay}
                blink={on}
            />
        ),
        IconResult: (
            <IconResult
                type={result}
                replay={replay}
            />
        ),
        IconRefresh: (
            <IconRefresh
                loading={on}
                showDone
            />
        ),
        IconBell: (
            <IconBell
                count={count}
                ring={replay}
            />
        ),
        IconMenuArrow: <IconMenuArrow open={on} />,
        IconTrash: <IconTrash open={on} />,
        IconConnectionState: <IconConnectionState state={connection} />,
        IconExpertMode: <IconExpertMode active={on} />,
        IconFolder: <IconFolder open={on} />,
        IconCopyToClipboard: <IconCopyToClipboard copied={replay || null} />,
        IconThemeMode: <IconThemeMode mode={themeMode} />,
        IconUpload: (
            <IconUpload
                uploading={on}
                ready={!on && replay > 0}
            />
        ),
        IconFilter: <IconFilter active={on} />,
    };

    return (
        <Box>
            <Stack
                direction="row"
                spacing={2}
                sx={{ mb: 2 }}
            >
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={on}
                            onChange={() => setOn(!on)}
                        />
                    }
                    label={I18n.t('Active')}
                />
                <Button
                    variant="contained"
                    onClick={() => {
                        setReplay(replay + 1);
                        setCount(count + 1);
                    }}
                >
                    {I18n.t('Trigger')}
                </Button>
            </Stack>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {Object.keys(icons).map(name => (
                    <IconTile
                        key={name}
                        name={name}
                    >
                        {React.cloneElement(icons[name], { fontSize: 32 })}
                    </IconTile>
                ))}
            </Box>
        </Box>
    );
}

function IconsDemo() {
    return (
        <Box>
            <Typography variant="h6">{I18n.t('Object icons')}</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {Object.keys(ICONS).map(name => {
                    const Comp = ICONS[name];
                    return (
                        <IconTile
                            key={name}
                            name={name}
                        >
                            <Comp style={{ width: 36, height: 36 }} />
                        </IconTile>
                    );
                })}
            </Box>
            <Typography variant="h6">{I18n.t('Device icons')}</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {Object.keys(DEVICE_ICONS).map(name => {
                    const Comp = DEVICE_ICONS[name];
                    return (
                        <IconTile
                            key={name}
                            name={name}
                        >
                            <Comp style={{ width: 36, height: 36 }} />
                        </IconTile>
                    );
                })}
            </Box>
            <Typography variant="h6">IconRoom</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {ROOM_ICONS.map(name => (
                    <IconTile
                        key={name}
                        name={name}
                    >
                        <IconRoom
                            name={name}
                            size={36}
                        />
                    </IconTile>
                ))}
            </Box>
        </Box>
    );
}

/** The device type selector and the icon of the selected type */
function DeviceTypeDemo(props) {
    return (
        <Stack spacing={3}>
            <DeviceTypeSelector
                {...props}
                style={{ width: 300 }}
            />
            {props.value ? (
                <Stack
                    direction="row"
                    spacing={2}
                    sx={{ alignItems: 'center' }}
                >
                    <DeviceTypeIcon
                        type={props.value}
                        style={{ width: 48, height: 48 }}
                    />
                    <Typography>
                        {'<DeviceTypeIcon type="'}
                        {props.value}
                        {'" />'}
                    </Typography>
                </Stack>
            ) : null}
        </Stack>
    );
}

/**
 * @param {import('./App').App} app
 */
export function getCatalog(app) {
    const { theme, themeName, themeType } = app.state;
    const lang = I18n.getLanguage();
    const socket = app.socket;
    const t = I18n.t;

    return {
        // ------------------------------------------------------------ Components
        ObjectBrowser: {
            group: 'Components',
            component: ObjectBrowser,
            fill: true,
            description: 'Browses the objects and states, shows the values live and filters by name, room, function and more.',
            valueProp: 'selected',
            changeProp: 'onSelect',
            value: '0_userdata.0.livingRoom.thermostat.actual',
            options: {
                expertMode: { type: 'checkbox' },
                showExpertButton: { type: 'checkbox', default: true },
                multiSelect: { type: 'checkbox' },
                notEditable: { type: 'checkbox' },
                foldersFirst: { type: 'checkbox' },
                disableColumnSelector: { type: 'checkbox' },
                objectAddBoolean: { type: 'checkbox' },
                objectEditBoolean: { type: 'checkbox' },
                objectStatesView: { type: 'checkbox' },
                objectImportExport: { type: 'checkbox' },
                isFloatComma: { type: 'checkbox', default: true },
                dateFormat: { type: 'text', default: 'DD.MM.YYYY' },
            },
            props: () => ({
                socket,
                theme,
                themeName,
                themeType,
                t,
                lang,
                dialogName: 'demo',
                columns: ['name', 'type', 'role', 'room', 'func', 'val', 'buttons'],
                style: { width: '100%', height: '100%' },
            }),
            example: `<ObjectBrowser
    socket={this.props.socket}
    theme={this.props.theme}
    themeName={this.props.themeName}
    themeType={this.props.themeType}
    t={I18n.t}
    lang={I18n.getLanguage()}
    dialogName="myDialog"
    columns={['name', 'type', 'role', 'room', 'func', 'val', 'buttons']}
    selected={this.state.selected}
    onSelect={(selected, name, isDouble) => this.setState({ selected })}
/>`,
        },
        FileBrowser: {
            group: 'Components',
            component: FileBrowser,
            fill: true,
            description: 'Browses the files of ioBroker: view (double click), upload, download, rename and delete files.',
            options: {
                expertMode: { type: 'checkbox' },
                showToolbar: { type: 'checkbox', default: true },
                allowUpload: { type: 'checkbox', default: true },
                allowDownload: { type: 'checkbox', default: true },
                allowCreateFolder: { type: 'checkbox', default: true },
                allowDelete: { type: 'checkbox', default: true },
                allowView: { type: 'checkbox', default: true },
                showExpertButton: { type: 'checkbox', default: true },
                showViewTypeButton: { type: 'checkbox', default: true },
                showTypeSelector: { type: 'checkbox' },
                viewType: { type: 'select', options: ['Table', 'Tile'], default: 'Table' },
                filterByType: { type: 'select', options: ['', 'images', 'code', 'txt'], default: '' },
            },
            props: () => ({
                socket,
                theme,
                themeName,
                themeType,
                t,
                lang,
                ready: true,
                imagePrefix: './files/',
                selected: '0_userdata.0/images/iobroker.svg',
                style: { width: '100%', height: '100%' },
            }),
            example: `<FileBrowser
    socket={this.props.socket}
    theme={this.props.theme}
    themeName={this.props.themeName}
    themeType={this.props.themeType}
    t={I18n.t}
    lang={I18n.getLanguage()}
    ready
    allowUpload
    allowDownload
    allowCreateFolder
    allowDelete
    allowView
    showToolbar
    // without onSelect a double click opens the file viewer
    // onSelect={(selected, isDoubleClick, isFolder) => this.setState({ selected })}
/>`,
        },
        TreeTable: {
            group: 'Components',
            component: TreeTable,
            description: 'Editable table with a tree structure: add, edit and delete lines.',
            value: TREE_DATA,
            options: {
                noAdd: { type: 'checkbox' },
                noSort: { type: 'checkbox' },
                glowOnChange: { type: 'checkbox', default: true },
                levelShift: { type: 'number', default: 24 },
            },
            render: (_app, props) => (
                <TreeTable
                    {...props}
                    theme={theme}
                    themeType={themeType}
                    socket={socket}
                    adapterName="demo"
                    columns={TREE_COLUMNS}
                    data={props.value}
                    onUpdate={(newData, oldData) => {
                        const data = JSON.parse(JSON.stringify(props.value));
                        if (newData === true) {
                            let i = 1;
                            while (data.find(item => item.id === `line_${i}`)) {
                                i++;
                            }
                            data.push({ id: `line_${i}`, name: `New line ${i}`, description: '', type: 'string', unit: '', color: '' });
                        } else {
                            const pos = data.findIndex(item => item.id === oldData.id);
                            if (pos !== -1) {
                                data[pos] = { ...data[pos], ...newData };
                            }
                        }
                        props.onChange(data);
                    }}
                    onDelete={oldData => props.onChange(props.value.filter(item => item.id !== oldData.id && item.parentId !== oldData.id))}
                />
            ),
            example: `<TreeTable
    theme={this.props.theme}
    adapterName="my-adapter"
    columns={[
        { title: 'Name', field: 'name', subField: 'description' },
        { title: 'Type', field: 'type', editable: true, lookup: { number: 'Number', string: 'String' } },
        { title: 'Color', field: 'color', editable: true, type: 'color' },
    ]}
    data={this.state.data} // [{ id: 'a', name: 'A' }, { id: 'b', parentId: 'a', name: 'B' }]
    onUpdate={(newData, oldData) => {
        // newData === true: add a new line, else replace oldData with newData
    }}
    onDelete={oldData => {
        // remove oldData
    }}
/>`,
        },
        ColorPicker: {
            group: 'Components',
            component: ColorPicker,
            description: 'Color picker with palette, alpha channel and the recently used colors.',
            value: '#3399CC',
            options: {
                label: { type: 'text', default: 'Color' },
                disabled: { type: 'checkbox' },
                noInputField: { type: 'checkbox' },
                noAlpha: { type: 'checkbox' },
                noRecentColors: { type: 'checkbox' },
                format: { type: 'select', options: ['hex', 'rgb', 'hsl'], default: 'hex' },
            },
            props: () => ({ theme, style: { maxWidth: 300 } }),
            example: `<ColorPicker
    label="Color"
    theme={this.props.theme}
    value={this.state.color}
    onChange={color => this.setState({ color })}
/>`,
        },
        ComplexCron: {
            group: 'Components',
            component: ComplexCron,
            description: 'Editor for every part of a CRON expression, including seconds.',
            valueProp: 'cronExpression',
            value: '0 */5 8-20 * * 1-5',
            props: () => ({ language: lang }),
            example: `<ComplexCron
    cronExpression={this.state.cron}
    onChange={cron => this.setState({ cron })}
    language={I18n.getLanguage()}
/>`,
        },
        SimpleCron: {
            group: 'Components',
            component: SimpleCron,
            description: 'Simple CRON editor: once, interval, hourly or on specific days and times.',
            valueProp: 'cronExpression',
            value: '30 7 * * 1-5',
            props: () => ({ language: lang }),
            example: `<SimpleCron
    cronExpression={this.state.cron}
    onChange={cron => this.setState({ cron })}
    language={I18n.getLanguage()}
/>`,
        },
        Schedule: {
            group: 'Components',
            component: Schedule,
            description: 'Schedule editor: time of day, intervals, week days, months and validity.',
            valueProp: 'schedule',
            value: '',
            props: () => ({ theme }),
            example: `<Schedule
    theme={this.props.theme}
    schedule={this.state.schedule}
    onChange={(schedule, description) => this.setState({ schedule })}
/>`,
        },
        IconPicker: {
            group: 'Components',
            component: IconPicker,
            description: 'Shows an icon and lets the user upload one or choose one from the icon library.',
            value: '',
            options: {
                label: { type: 'text', default: 'Icon' },
                disabled: { type: 'checkbox' },
                onlyRooms: { type: 'checkbox' },
                onlyDevices: { type: 'checkbox' },
            },
            example: `<IconPicker
    label="Icon"
    value={this.state.icon}
    onChange={icon => this.setState({ icon })}
/>`,
        },
        IconSelector: {
            group: 'Components',
            component: IconSelector,
            description: 'Button that opens the icon library to choose an icon of a room or a device.',
            value: '',
            changeProp: 'onSelect',
            options: {
                onlyRooms: { type: 'checkbox' },
                onlyDevices: { type: 'checkbox' },
            },
            render: (_app, props) => (
                <Stack
                    direction="row"
                    spacing={2}
                    sx={{ alignItems: 'center' }}
                >
                    <IconSelector
                        {...props}
                        t={t}
                        lang={lang}
                    />
                    {props.value ? (
                        <Icon
                            src={props.value}
                            style={{ width: 48, height: 48 }}
                        />
                    ) : null}
                </Stack>
            ),
            example: `<IconSelector
    t={I18n.t}
    lang={I18n.getLanguage()}
    onSelect={icon => this.setState({ icon })}
/>`,
        },
        Icon: {
            group: 'Components',
            component: Icon,
            description: 'Shows an icon from a URL, a data URL, an SVG or a UTF-8 character.',
            options: {
                src: {
                    type: 'select',
                    options: ['./adapter/admin/admin.png', './files/0_userdata.0/images/iobroker.svg', ADMIN_ICON, '💡'],
                    default: './adapter/admin/admin.png',
                },
                title: { type: 'text', default: 'Icon' },
            },
            props: () => ({ style: { width: 64, height: 64, fontSize: 48 } }),
            example: `<Icon
    src="./adapter/admin/admin.png"
    title="Admin"
    style={{ width: 64, height: 64 }}
/>`,
        },
        Image: {
            group: 'Components',
            component: Image,
            description: 'Shows an image; an SVG is inlined and can be colored.',
            options: {
                src: {
                    type: 'select',
                    options: ['./files/0_userdata.0/images/iobroker.svg', './adapter/telegram/telegram.png', ADMIN_ICON],
                    default: './files/0_userdata.0/images/iobroker.svg',
                },
                color: { type: 'text', default: '' },
                showError: { type: 'checkbox' },
            },
            props: () => ({ sx: { width: 96, height: 96 } }),
            example: `<Image
    src="./images/logo.svg"
    color="red"
    sx={{ width: 96, height: 96 }}
/>`,
        },
        SelectWithIcon: {
            group: 'Components',
            component: SelectWithIcon,
            description: 'Selection of objects (users, groups, instances, ...) with their icons and colors.',
            value: 'system.user.admin',
            options: {
                label: { type: 'text', default: 'User' },
                removePrefix: { type: 'text', default: 'system.user.' },
                disabled: { type: 'checkbox' },
                fullWidth: { type: 'checkbox' },
                allowNone: { type: 'checkbox' },
                dense: { type: 'checkbox' },
            },
            props: () => ({ t, lang, themeType, list: USERS, style: { minWidth: 250 } }),
            example: `<SelectWithIcon
    t={I18n.t}
    lang={I18n.getLanguage()}
    themeType={this.props.themeType}
    label="User"
    list={this.state.users} // array of objects or object with objects
    value={this.state.user}
    onChange={user => this.setState({ user })}
/>`,
        },
        TextWithIcon: {
            group: 'Components',
            component: TextWithIcon,
            description: 'Shows the name of an object with its icon and color.',
            options: {
                value: { type: 'select', options: USERS.map(user => user._id), default: 'system.user.admin' },
                removePrefix: { type: 'text', default: 'system.user.' },
                title: { type: 'text', default: '' },
            },
            props: () => ({ lang, themeType, list: USERS }),
            example: `<TextWithIcon
    lang={I18n.getLanguage()}
    themeType={this.props.themeType}
    list={this.state.users}
    value="system.user.admin"
/>`,
        },
        DeviceTypeSelector: {
            group: 'Components',
            component: DeviceTypeSelector,
            description: 'Selection of a device type of the type detector, with the icon of every type.',
            value: 'thermostat',
            options: {
                label: { type: 'text', default: 'Device type' },
                disabled: { type: 'checkbox' },
                error: { type: 'checkbox' },
            },
            props: () => ({ themeType }),
            render: (_app, props) => <DeviceTypeDemo {...props} />,
            example: `<DeviceTypeSelector
    themeType={this.props.themeType}
    label="Device type"
    value={this.state.type}
    onChange={type => this.setState({ type })}
/>
<DeviceTypeIcon type={this.state.type} />`,
        },
        InfoBox: {
            group: 'Components',
            component: InfoBox,
            description: 'Info, warning, error or success box that the user can close.',
            options: {
                type: { type: 'select', options: ['info', 'warning', 'error', 'ok'], default: 'info' },
                closeable: { type: 'checkbox', default: true },
                iconPosition: { type: 'select', options: ['top', 'middle'], default: 'middle' },
                text: { type: 'text', default: 'This is an information for the user.' },
            },
            render: (_app, props) => {
                const { text, ...rest } = props;
                return <InfoBox {...rest}>{text}</InfoBox>;
            },
            example: `<InfoBox
    type="info"
    closeable
    storeId="myInfo" // remembers that it was closed
>
    This is an information for the user.
</InfoBox>`,
        },
        StatCard: {
            group: 'Components',
            component: StatCard,
            description: 'Cards with a value, an icon and a hint, e.g. for dashboards.',
            render: () => (
                <Stack
                    direction="row"
                    spacing={2}
                    sx={{ flexWrap: 'wrap', gap: 2 }}
                    useFlexGap
                >
                    <StatCard
                        title="CPU"
                        value="12 %"
                        hint="4 cores"
                        color="#3399cc"
                        icon={<Memory />}
                        flex="0 0 220px"
                    />
                    <StatCard
                        title="Temperature"
                        value="21.4 °C"
                        hint="Living room"
                        color="#fb8c00"
                        icon={<ThermostatIcon />}
                        chip={{ label: 'Heating', color: 'warning' }}
                        flex="0 0 220px"
                    />
                    <StatCard
                        title="Power"
                        value="620 W"
                        color="#43a047"
                        valueColor="#43a047"
                        icon={<Bolt />}
                        flex="0 0 220px"
                    />
                    <StatCard
                        title="Network"
                        value="Online"
                        color="#1e88e5"
                        icon={<Wifi />}
                        chip={{ label: 'OK', color: 'success' }}
                        onClick={() => app.notify('StatCard clicked')}
                        flex="0 0 220px"
                    />
                </Stack>
            ),
            example: `<StatCard
    title="Temperature"
    value="21.4 °C"
    hint="Living room"
    color="#fb8c00"
    icon={<ThermostatIcon />}
    chip={{ label: 'Heating', color: 'warning' }}
/>`,
        },
        UploadImage: {
            group: 'Components',
            component: UploadImage,
            description: 'Drop zone to upload an image as data URL, optionally with cropping.',
            valueProp: 'icon',
            value: null,
            options: {
                crop: { type: 'checkbox' },
                disabled: { type: 'checkbox' },
                maxSize: { type: 'number', default: 1048576 },
            },
            render: (_app, props) => (
                <Box sx={{ maxWidth: 400 }}>
                    <UploadImage
                        {...props}
                        removeIconFunc={() => props.onChange(null)}
                    />
                </Box>
            ),
            example: `<UploadImage
    icon={this.state.icon}
    crop
    onChange={base64 => this.setState({ icon: base64 })}
    removeIconFunc={() => this.setState({ icon: null })}
/>`,
        },
        SaveCloseButtons: {
            group: 'Components',
            component: SaveCloseButtons,
            description: 'The buttons "Save", "Save and close" and "Close" of the settings dialogs.',
            options: {
                changed: { type: 'checkbox', default: true },
                error: { type: 'checkbox' },
                dense: { type: 'checkbox' },
                noTextOnButtons: { type: 'checkbox' },
                isIFrame: { type: 'checkbox' },
                newReact: { type: 'checkbox', default: true },
                paddingLeft: { type: 'number', default: 0 },
            },
            props: () => ({
                theme,
                onSave: close => app.notify(close ? 'Save and close' : 'Save'),
                onClose: () => app.notify('Close'),
            }),
            render: (_app, props) => (
                <Box sx={{ position: 'relative', height: 120, transform: 'translateZ(0)', overflow: 'hidden' }}>
                    <SaveCloseButtons {...props} />
                </Box>
            ),
            example: `<SaveCloseButtons
    theme={this.props.theme}
    changed={this.state.changed}
    onSave={close => this.save(close)}
    onClose={() => this.close()}
/>`,
        },
        Loader: {
            group: 'Components',
            component: Loader,
            description: 'The loading animation of ioBroker and its vendor variants.',
            options: {
                variant: { type: 'select', options: Object.keys(LOADERS), default: 'Loader' },
                size: { type: 'number', default: 200 },
            },
            render: (_app, props) => {
                const { variant, ...rest } = props;
                const Comp = LOADERS[variant] || Loader;
                return (
                    <Box sx={{ position: 'relative', height: 400, transform: 'translateZ(0)', overflow: 'hidden' }}>
                        <Comp
                            {...rest}
                            themeType={themeType}
                            themeName={themeName}
                        />
                    </Box>
                );
            },
            example: `<Loader
    themeType={this.state.themeType}
    size={200}
/>`,
        },
        Logo: {
            group: 'Components',
            component: Logo,
            description: 'Header of the adapter settings: logo, name, link to the documentation, export and import of the settings.',
            props: () => ({
                instance: 0,
                common: {
                    name: 'echarts',
                    icon: './adapter/echarts/echarts.png',
                    readme: 'https://github.com/ioBroker/ioBroker.echarts/blob/master/README.md',
                },
                native: { example: true },
                onError: error => app.notify(error),
                onLoad: native => app.notify(`Loaded: ${JSON.stringify(native)}`),
            }),
            example: `<Logo
    instance={this.instance}
    common={this.common}
    native={this.state.native}
    onError={text => this.setState({ errorText: text })}
    onLoad={native => this.setState({ native })}
/>`,
        },
        ToggleThemeMenu: {
            group: 'Components',
            component: ToggleThemeMenu,
            description: 'Button that switches to the next theme: light, dark, modern light, modern dark.',
            options: {
                size: { type: 'select', options: ['small', 'medium', 'large'], default: 'medium' },
            },
            props: () => ({ t, themeName, toggleTheme: () => app.toggleTheme() }),
            example: `<ToggleThemeMenu
    t={I18n.t}
    themeName={this.state.themeName}
    toggleTheme={() => this.toggleTheme()}
/>`,
        },
        AnimatedIcons: {
            group: 'Icons',
            description: 'Icons with animations for states like running, loading, connected or copied.',
            render: () => <AnimatedIconsDemo />,
            example: `<IconPlayPause running={this.state.running} />
<IconRefresh loading={this.state.loading} showDone />
<IconConnectionState state="connected" />
<IconBell count={3} ring={this.state.newMessages} />`,
        },
        Icons: {
            group: 'Icons',
            description: 'The icons of objects, devices and rooms.',
            render: () => <IconsDemo />,
            example: `<IconState style={{ width: 24, height: 24 }} />
<Thermostat style={{ width: 24, height: 24 }} />
<IconRoom name="kitchen" size={24} />`,
        },

        // ------------------------------------------------------------ Dialogs
        DialogConfirm: {
            group: 'Dialogs',
            component: DialogConfirm,
            dialog: true,
            description: 'Question with "OK" and "Cancel"; can be suppressed for some minutes.',
            options: {
                title: { type: 'text', default: 'Please confirm' },
                text: { type: 'text', default: 'Do you really want to delete it?' },
                ok: { type: 'text', default: '' },
                cancel: { type: 'text', default: '' },
                suppressQuestionMinutes: { type: 'number', default: 0 },
                dialogName: { type: 'text', default: 'demoConfirm' },
            },
            example: `<DialogConfirm
    title="Please confirm"
    text="Do you really want to delete it?"
    suppressQuestionMinutes={5}
    dialogName="myConfirm"
    onClose={isYes => this.setState({ showConfirm: false })}
/>`,
        },
        DialogMessage: {
            group: 'Dialogs',
            component: DialogMessage,
            dialog: true,
            description: 'Shows a message.',
            options: {
                title: { type: 'text', default: 'Message' },
                text: { type: 'text', default: 'The settings were saved.' },
                fullWidth: { type: 'checkbox' },
            },
            example: `<DialogMessage
    title="Message"
    text="The settings were saved."
    onClose={() => this.setState({ showMessage: false })}
/>`,
        },
        DialogError: {
            group: 'Dialogs',
            component: DialogError,
            dialog: true,
            description: 'Shows an error.',
            options: {
                title: { type: 'text', default: 'Error' },
                text: { type: 'text', default: 'Cannot connect to the device.' },
                fullWidth: { type: 'checkbox' },
            },
            example: `<DialogError
    title="Error"
    text="Cannot connect to the device."
    onClose={() => this.setState({ showError: false })}
/>`,
        },
        DialogTextInput: {
            group: 'Dialogs',
            component: DialogTextInput,
            dialog: true,
            description: 'Asks for a text.',
            options: {
                titleText: { type: 'text', default: 'New name' },
                promptText: { type: 'text', default: 'Enter the new name' },
                labelText: { type: 'text', default: 'Name' },
                applyText: { type: 'text', default: 'Apply' },
                cancelText: { type: 'text', default: 'Cancel' },
                input: { type: 'text', default: 'Living room' },
            },
            example: `<DialogTextInput
    titleText="New name"
    promptText="Enter the new name"
    labelText="Name"
    applyText="Apply"
    cancelText="Cancel"
    input={this.state.name}
    onClose={name => name !== null && this.setState({ name })}
/>`,
        },
        DialogCron: {
            group: 'Dialogs',
            component: DialogCron,
            dialog: true,
            description: 'CRON editor with wizard, simple and expert mode.',
            options: {
                title: { type: 'text', default: '' },
                cron: { type: 'text', default: '*/5 * * * *' },
                simple: { type: 'checkbox' },
                complex: { type: 'checkbox' },
                noWizard: { type: 'checkbox' },
            },
            props: () => ({ theme }),
            example: `<DialogCron
    theme={this.props.theme}
    cron={this.state.cron}
    onOk={cron => this.setState({ cron })}
    onClose={() => this.setState({ showCron: false })}
/>`,
        },
        DialogSimpleCron: {
            group: 'Dialogs',
            component: DialogSimpleCron,
            dialog: true,
            description: 'Simple CRON editor in a dialog.',
            options: {
                title: { type: 'text', default: '' },
                cron: { type: 'text', default: '0 7 * * 1-5' },
            },
            example: `<DialogSimpleCron
    cron={this.state.cron}
    onOk={cron => this.setState({ cron })}
    onClose={() => this.setState({ showCron: false })}
/>`,
        },
        DialogComplexCron: {
            group: 'Dialogs',
            component: DialogComplexCron,
            dialog: true,
            description: 'Complex CRON editor in a dialog.',
            options: {
                title: { type: 'text', default: '' },
                cron: { type: 'text', default: '0 */10 * * * *' },
                clearButton: { type: 'checkbox' },
            },
            example: `<DialogComplexCron
    cron={this.state.cron}
    onOk={cron => this.setState({ cron })}
    onClose={() => this.setState({ showCron: false })}
/>`,
        },
        DialogSelectID: {
            group: 'Dialogs',
            component: DialogSelectID,
            dialog: true,
            description: 'Selection of one or more object IDs.',
            options: {
                title: { type: 'text', default: '' },
                selected: { type: 'text', default: SELECT_ID_EXAMPLES.state },
                multiSelect: { type: 'checkbox' },
                foldersFirst: { type: 'checkbox' },
                showExpertButton: { type: 'checkbox', default: true },
                expertMode: { type: 'checkbox' },
                notEditable: { type: 'checkbox', default: true },
                types: { type: 'select', options: ['state', 'channel', 'device', 'instance'], default: 'state' },
            },
            // preselect an object of the selected type
            optionChanged: (name, value, options) => {
                if (name === 'types') {
                    options.selected = SELECT_ID_EXAMPLES[value] || '';
                }
            },
            props: () => ({ socket, theme, themeName, themeType, lang, dialogName: 'demoSelectID' }),
            example: `<DialogSelectID
    socket={this.props.socket}
    theme={this.props.theme}
    themeName={this.props.themeName}
    themeType={this.props.themeType}
    dialogName="mySelectID"
    types={['state']}
    selected={this.state.id}
    onOk={(selected, name) => this.setState({ id: selected })}
    onClose={() => this.setState({ showSelectId: false })}
/>`,
        },
        DialogSelectFile: {
            group: 'Dialogs',
            component: DialogSelectFile,
            dialog: true,
            description: 'Selection of a file, with upload and preview.',
            options: {
                title: { type: 'text', default: '' },
                selected: { type: 'text', default: '0_userdata.0/images/admin.png' },
                multiSelect: { type: 'checkbox' },
                allowUpload: { type: 'checkbox', default: true },
                allowView: { type: 'checkbox', default: true },
                allowDelete: { type: 'checkbox' },
                allowCreateFolder: { type: 'checkbox' },
                selectOnlyFolders: { type: 'checkbox' },
                filterByType: { type: 'select', options: ['', 'images', 'code', 'txt'], default: '' },
            },
            props: () => ({ socket, theme, themeName, themeType, lang, t, imagePrefix: './files/', dialogName: 'demoSelectFile' }),
            example: `<DialogSelectFile
    socket={this.props.socket}
    theme={this.props.theme}
    themeName={this.props.themeName}
    themeType={this.props.themeType}
    imagePrefix="../../files/"
    selected={this.state.file}
    filterByType="images"
    onOk={selected => this.setState({ file: selected })}
    onClose={() => this.setState({ showSelectFile: false })}
/>`,
        },

        // ------------------------------------------------------------ Configuration
        JsonConfig: {
            group: 'Configuration',
            fill: true,
            noOptions: true,
            description: 'Builds the settings dialog of an adapter from a JSON schema (package @iobroker/json-config).',
            render: () => (
                <React.Suspense fallback={<LinearProgress />}>
                    <JsonConfigDemo
                        socket={socket}
                        theme={theme}
                        themeName={themeName}
                        themeType={themeType}
                    />
                </React.Suspense>
            ),
            example: `import { JsonConfigComponent } from '@iobroker/json-config';

<JsonConfigComponent
    socket={this.props.socket}
    theme={this.props.theme}
    themeName={this.props.themeName}
    themeType={this.props.themeType}
    adapterName="my-adapter"
    instance={0}
    isFloatComma
    dateFormat="DD.MM.YYYY"
    schema={this.state.schema}
    data={this.state.native}
    onError={error => this.setState({ error })}
    onChange={(data, changed) => this.setState({ native: data, changed })}
/>`,
        },
    };
}

export const GROUPS = ['Components', 'Dialogs', 'Icons', 'Configuration'];
