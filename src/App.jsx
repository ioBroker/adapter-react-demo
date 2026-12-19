import React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import {
    AppBar,
    Box,
    Button,
    Checkbox,
    CssBaseline,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Fab,
    FormControl,
    FormControlLabel,
    IconButton,
    InputLabel,
    ListSubheader,
    MenuItem,
    MenuList,
    Select,
    TextField,
    Toolbar,
    Tooltip,
    Typography,
} from '@mui/material';
import { Code as CodeIcon, GitHub as GitHubIcon } from '@mui/icons-material';
import { SnackbarProvider, enqueueSnackbar } from 'notistack';

import { AdminConnection, GenericApp, I18n, Loader, ToggleThemeMenu, Utils } from '@iobroker/gui-components';
import guiComponentsPackage from '@iobroker/gui-components/package.json';

import { DemoServer } from './simulation/demoServer';
import { getCatalog, GROUPS } from './catalog';
import { SplitPane } from './Components/SplitPane';
import { CodeEditor } from './Components/CodeEditor';
import { ErrorBoundary } from './Components/ErrorBoundary';

import en from './i18n/en.json';
import de from './i18n/de.json';
import ru from './i18n/ru.json';
import pt from './i18n/pt.json';
import nl from './i18n/nl.json';
import fr from './i18n/fr.json';
import it from './i18n/it.json';
import es from './i18n/es.json';
import pl from './i18n/pl.json';
import uk from './i18n/uk.json';
import zhCn from './i18n/zh-cn.json';

const LANGUAGES = {
    en: 'English',
    de: 'Deutsch',
    ru: 'Русский',
    pt: 'Português',
    nl: 'Nederlands',
    fr: 'Français',
    it: 'Italiano',
    es: 'Español',
    pl: 'Polski',
    uk: 'Українська',
    'zh-cn': '简体中文',
};

const REPOSITORY = 'https://github.com/ioBroker/adapter-react-demo';
const LIBRARY_REPOSITORY = 'https://github.com/ioBroker/adapter-react-v5';

function detectLanguage() {
    const stored = window.localStorage.getItem('language');
    if (stored && LANGUAGES[stored]) {
        return stored;
    }
    const browser = (window.navigator.language || 'en').toLowerCase();
    if (LANGUAGES[browser]) {
        return browser;
    }
    const short = browser.substring(0, 2);
    return LANGUAGES[short] ? short : 'en';
}

const styles = {
    app: {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        color: 'text.primary',
    },
    main: {
        flexGrow: 1,
        minHeight: 0,
    },
    menu: {
        height: '100%',
        overflowY: 'auto',
    },
    menuHeader: {
        lineHeight: '32px',
        bgcolor: 'background.paper',
    },
    componentArea: {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    },
    componentHeader: {
        px: 2,
        pt: 1,
        pb: 1,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
    },
    componentBody: {
        height: '100%',
        overflow: 'auto',
        p: 2,
        boxSizing: 'border-box',
    },
    componentBodyFill: {
        height: '100%',
        overflow: 'hidden',
        boxSizing: 'border-box',
    },
    options: {
        height: '100%',
        overflowY: 'auto',
        p: 2,
        boxSizing: 'border-box',
    },
    option: {
        display: 'inline-block',
        minWidth: 220,
        mr: 2,
        mb: 1,
        verticalAlign: 'bottom',
    },
    value: {
        fontFamily: 'monospace',
        fontSize: 12,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-all',
        p: 1,
        mb: 2,
        borderRadius: 1,
        bgcolor: 'action.hover',
        maxHeight: 120,
        overflow: 'auto',
    },
};

export class App extends GenericApp {
    constructor(props) {
        const language = detectLanguage();
        const server = new DemoServer({ language });

        super(props, {
            translations: { en, de, ru, pt, nl, fr, it, es, pl, uk, 'zh-cn': zhCn },
            Connection: AdminConnection,
            // the connection gets its socket from the simulated server instead of socket.io
            socket: { connect: server.connect },
            adapterName: 'adapter-react-demo',
            bottomButtons: false,
            doNotLoadAllObjects: true,
        });

        this.server = server;
        I18n.setLanguage(language);

        const component = window.localStorage.getItem('component');
        this.state = {
            ...this.state,
            language,
            component: '',
            options: {},
            value: undefined,
            opened: false,
            showExample: false,
            lastResult: undefined,
            pendingComponent: component,
        };
    }

    onConnectionReady() {
        const catalog = getCatalog(this);
        const component = catalog[this.state.pendingComponent] ? this.state.pendingComponent : 'ObjectBrowser';
        this.selectComponent(component);
    }

    notify(text) {
        enqueueSnackbar(String(text), { autoHideDuration: 3000 });
    }

    selectComponent(component) {
        const entry = getCatalog(this)[component];
        const options = {};
        Object.keys(entry.options || {}).forEach(name => {
            if (entry.options[name].default !== undefined) {
                options[name] = entry.options[name].default;
            }
        });

        this.setState({
            component,
            options,
            value: entry.value,
            opened: false,
            lastResult: undefined,
        });
        window.localStorage.setItem('component', component);
    }

    setOption(name, value) {
        const options = { ...this.state.options, [name]: value };
        // an entry may adapt other options, e.g. the selected ID to the selected type
        getCatalog(this)[this.state.component]?.optionChanged?.(name, value, options);
        this.setState({ options });
    }

    renderOption(name, option) {
        const value = this.state.options[name];
        if (option.type === 'checkbox') {
            return (
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={!!value}
                            onChange={() => this.setOption(name, !value)}
                        />
                    }
                    label={name}
                />
            );
        }
        if (option.type === 'select') {
            return (
                <FormControl
                    variant="standard"
                    fullWidth
                >
                    <InputLabel>{name}</InputLabel>
                    <Select
                        value={value ?? ''}
                        onChange={e => this.setOption(name, e.target.value)}
                    >
                        {option.options.map(item => (
                            <MenuItem
                                key={item}
                                value={item}
                            >
                                {item === '' ? <i>{I18n.t('none')}</i> : item.length > 60 ? `${item.substring(0, 60)}…` : item}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            );
        }
        return (
            <TextField
                variant="standard"
                fullWidth
                label={name}
                type={option.type === 'number' ? 'number' : 'text'}
                value={value ?? ''}
                onChange={e => {
                    const val = option.type === 'number' ? parseFloat(e.target.value) : e.target.value;
                    this.setOption(name, option.type === 'number' && isNaN(val) ? undefined : val);
                }}
            />
        );
    }

    /** The props for the demonstrated component */
    getComponentProps(entry) {
        const props = { ...(entry.props ? entry.props(this) : {}) };
        // empty options are not passed: the component uses its default
        Object.keys(this.state.options).forEach(name => {
            const value = this.state.options[name];
            if (value !== '' && value !== undefined) {
                props[name] = value;
            }
        });
        if (entry.value !== undefined || entry.changeProp) {
            props[entry.valueProp || 'value'] = this.state.value;
            props[entry.changeProp || 'onChange'] = value => this.setState({ value });
        }
        return props;
    }

    renderComponent(entry) {
        const props = this.getComponentProps(entry);

        if (entry.dialog) {
            const Comp = entry.component;
            // A dialog calls e.g. onOk and then onClose: show every call since it was opened
            const onResult = name => (...args) => {
                const call = `${name}(${args.map(arg => JSON.stringify(arg)).join(', ')})`;
                this.setState(state => ({
                    lastResult: state.lastResult ? `${state.lastResult}\n${call}` : call,
                    opened: name === 'onClose' ? false : state.opened,
                }));
            };
            return (
                <Box>
                    <Button
                        variant="contained"
                        onClick={() => this.setState({ opened: true, lastResult: undefined })}
                    >
                        {I18n.t('Open dialog')}
                    </Button>
                    {this.state.opened ? (
                        <Comp
                            {...props}
                            onOk={onResult('onOk')}
                            onClose={onResult('onClose')}
                        />
                    ) : null}
                </Box>
            );
        }

        if (entry.render) {
            return entry.render(this, props);
        }

        const Comp = entry.component;
        return <Comp {...props} />;
    }

    renderExampleDialog(entry) {
        if (!this.state.showExample || !entry?.example) {
            return null;
        }
        return (
            <Dialog
                maxWidth="md"
                fullWidth
                open
                onClose={() => this.setState({ showExample: false })}
            >
                <DialogTitle>
                    {I18n.t('Usage example')}: {this.state.component}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ height: 360 }}>
                        <CodeEditor
                            mode="jsx"
                            readOnly
                            themeType={this.state.themeType}
                            value={entry.example}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button
                        variant="outlined"
                        onClick={() => {
                            Utils.copyToClipboard(entry.example);
                            this.notify(I18n.t('Copied'));
                        }}
                    >
                        {I18n.t('Copy to clipboard')}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => this.setState({ showExample: false })}
                    >
                        {I18n.t('Close')}
                    </Button>
                </DialogActions>
            </Dialog>
        );
    }

    renderOptions(entry) {
        const hasValue = entry.value !== undefined || entry.changeProp;
        return (
            <Box sx={styles.options}>
                <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 'bold', mb: 1 }}
                >
                    {I18n.t('Options')}
                </Typography>
                {hasValue ? (
                    <>
                        <Typography variant="caption">{I18n.t('Value')}</Typography>
                        <Box sx={styles.value}>{JSON.stringify(this.state.value, null, 2) ?? 'undefined'}</Box>
                    </>
                ) : null}
                {this.state.lastResult ? (
                    <>
                        <Typography variant="caption">{I18n.t('Last result')}</Typography>
                        <Box sx={styles.value}>{this.state.lastResult}</Box>
                    </>
                ) : null}
                {entry.options ? (
                    Object.keys(entry.options).map(name => (
                        <Box
                            key={name}
                            sx={styles.option}
                        >
                            {this.renderOption(name, entry.options[name])}
                        </Box>
                    ))
                ) : (
                    <Typography sx={{ opacity: 0.6 }}>{I18n.t('No options')}</Typography>
                )}
            </Box>
        );
    }

    renderComponentArea(entry) {
        // remount the component when an option changes: some components read their props only once
        const key = `${this.state.component}-${JSON.stringify(this.state.options)}`;
        const body = (
            <Box sx={entry.fill ? styles.componentBodyFill : styles.componentBody}>
                <ErrorBoundary
                    key={key}
                    name={this.state.component}
                    title={I18n.t('Error in component')}
                >
                    {this.renderComponent(entry)}
                </ErrorBoundary>
            </Box>
        );

        return (
            <Box sx={styles.componentArea}>
                <Box sx={styles.componentHeader}>
                    <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h5">{this.state.component}</Typography>
                        <Typography
                            variant="body2"
                            sx={{ opacity: 0.7 }}
                        >
                            {entry.description}
                        </Typography>
                    </Box>
                    {entry.example ? (
                        <Tooltip title={I18n.t('Show example')}>
                            <Fab
                                color="primary"
                                size="small"
                                onClick={() => this.setState({ showExample: true })}
                            >
                                <CodeIcon />
                            </Fab>
                        </Tooltip>
                    ) : null}
                </Box>
                <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                    {entry.noOptions || (!entry.options && !entry.dialog && entry.value === undefined && !entry.changeProp) ? (
                        body
                    ) : (
                        <SplitPane
                            id={entry.fill ? 'componentFill' : 'component'}
                            orientation="vertical"
                            sizes={entry.fill ? ['75', '25'] : ['60', '40']}
                            minSizes={[100, 60]}
                            themeType={this.state.themeType}
                        >
                            {body}
                            {this.renderOptions(entry)}
                        </SplitPane>
                    )}
                </Box>
            </Box>
        );
    }

    renderMenu(catalog) {
        return (
            <Box sx={styles.menu}>
                <MenuList dense>
                    {GROUPS.map(group => [
                        <ListSubheader
                            key={`group-${group}`}
                            sx={styles.menuHeader}
                        >
                            {I18n.t(group)}
                        </ListSubheader>,
                        ...Object.keys(catalog)
                            .filter(name => catalog[name].group === group)
                            .map(name => (
                                <MenuItem
                                    key={name}
                                    selected={name === this.state.component}
                                    onClick={() => this.selectComponent(name)}
                                >
                                    {name}
                                </MenuItem>
                            )),
                    ])}
                </MenuList>
            </Box>
        );
    }

    renderLanguageSelector() {
        return (
            <Select
                variant="standard"
                value={this.state.language}
                disableUnderline
                sx={{ color: 'inherit', mr: 1, '& .MuiSvgIcon-root': { color: 'inherit' } }}
                onChange={e => {
                    window.localStorage.setItem('language', e.target.value);
                    window.location.reload();
                }}
            >
                {Object.keys(LANGUAGES).map(lang => (
                    <MenuItem
                        key={lang}
                        value={lang}
                    >
                        {LANGUAGES[lang]}
                    </MenuItem>
                ))}
            </Select>
        );
    }

    render() {
        if (!this.state.loaded || !this.state.component) {
            return (
                <ThemeProvider theme={this.state.theme}>
                    <Loader themeType={this.state.themeType} />
                </ThemeProvider>
            );
        }

        const catalog = getCatalog(this);
        const entry = catalog[this.state.component];

        return (
            <ThemeProvider theme={this.state.theme}>
                <CssBaseline />
                <SnackbarProvider maxSnack={3}>
                    <Box sx={styles.app}>
                        <AppBar
                            position="static"
                            enableColorOnDark
                        >
                            <Toolbar variant="dense">
                                <Typography
                                    variant="h6"
                                    sx={{ flexGrow: 1 }}
                                >
                                    {I18n.t('ioBroker GUI components')}
                                    <Typography
                                        component="a"
                                        href={LIBRARY_REPOSITORY}
                                        target="_blank"
                                        rel="noreferrer"
                                        sx={{ ml: 1, fontSize: 13, opacity: 0.8, color: 'inherit' }}
                                    >
                                        @iobroker/gui-components {guiComponentsPackage.version}
                                    </Typography>
                                </Typography>
                                {this.renderLanguageSelector()}
                                <ToggleThemeMenu
                                    toggleTheme={() => this.toggleTheme()}
                                    themeName={this.state.themeName}
                                    t={I18n.t}
                                    style={{ color: 'inherit' }}
                                />
                                <Tooltip title={I18n.t('Source code on GitHub')}>
                                    <IconButton
                                        color="inherit"
                                        href={REPOSITORY}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <GitHubIcon />
                                    </IconButton>
                                </Tooltip>
                            </Toolbar>
                        </AppBar>
                        <Box sx={styles.main}>
                            <SplitPane
                                id="main"
                                sizes={['16', '84']}
                                minSizes={[170, 300]}
                                themeType={this.state.themeType}
                            >
                                {this.renderMenu(catalog)}
                                {this.renderComponentArea(entry)}
                            </SplitPane>
                        </Box>
                        {this.renderExampleDialog(entry)}
                        {this.renderAlertSnackbar()}
                    </Box>
                </SnackbarProvider>
            </ThemeProvider>
        );
    }
}
