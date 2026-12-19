import React from 'react';
import { Box, LinearProgress, Typography } from '@mui/material';
import { I18n } from '@iobroker/gui-components';
import { JsonConfigComponent, ConfigGeneric } from '@iobroker/json-config';

import { SplitPane } from './SplitPane';
import { AceEditor, CodeEditor } from './CodeEditor';

/** The settings that the form edits: the configuration of an admin instance */
const INITIAL_DATA = {
    port: 8081,
    auth: false,
    secure: false,
    bind: '0.0.0.0',
    cache: false,
    autoUpdate: 24,
    accessLimit: false,
    accessApplyRights: false,
    accessAllowedConfigs: [],
    accessAllowedTabs: [],
    certPublic: '',
    certPrivate: '',
    certChained: '',
    ttl: 3600,
    defaultUser: 'admin',
    tmpPath: '/tmp',
    tmpPathAllow: false,
    thresholdValue: 200,
    leEnabled: false,
    leUpdate: false,
    leCheckPort: 80,
    loginBackgroundColor: '',
    loginBackgroundImage: false,
    loginHideLogo: false,
    loginMotto: '',
};

const styles = {
    panel: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    },
    title: {
        px: 1,
        py: 0.5,
        fontSize: 13,
        fontWeight: 'bold',
        opacity: 0.7,
    },
    content: {
        flexGrow: 1,
        overflow: 'auto',
        minHeight: 0,
    },
};

/**
 * Edit a JSON config schema on the right and see the form on the left: like the settings of an adapter in admin.
 */
export class JsonConfigDemo extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            schema: null,
            schemaText: '',
            data: INITIAL_DATA,
            updateData: 0,
            result: JSON.stringify(INITIAL_DATA, null, 2),
        };
    }

    async componentDidMount() {
        const response = await fetch('./jsonConfig.json');
        const schema = await response.json();
        await JsonConfigComponent.loadI18n(this.props.socket, schema.i18n, 'admin');
        this.setState({ schema, schemaText: JSON.stringify(schema, null, 2) });
    }

    onChange(data) {
        const result = {};
        Object.keys(data).forEach(attr => ConfigGeneric.setValue(result, attr, data[attr]));
        this.setState({ data, result: JSON.stringify(result, null, 2) });
    }

    onSchemaChange(schemaText) {
        const newState = { schemaText };
        try {
            newState.schema = JSON.parse(schemaText);
            newState.updateData = this.state.updateData + 1;
        } catch {
            // keep the last valid schema
        }
        this.setState(newState);
    }

    render() {
        if (!this.state.schema) {
            return <LinearProgress />;
        }

        return (
            <SplitPane
                id="jsonConfig"
                sizes={['55', '25', '20']}
                minSizes={[200, 100, 100]}
                themeType={this.props.themeType}
            >
                <Box sx={styles.panel}>
                    <Typography sx={styles.title}>{I18n.t('Form')}</Typography>
                    <Box sx={styles.content}>
                        <JsonConfigComponent
                            socket={this.props.socket}
                            theme={this.props.theme}
                            themeName={this.props.themeName}
                            themeType={this.props.themeType}
                            adapterName="admin"
                            instance={0}
                            isFloatComma
                            dateFormat="DD.MM.YYYY"
                            schema={this.state.schema}
                            data={this.state.data}
                            updateData={this.state.updateData}
                            onError={() => {}}
                            onChange={data => data && this.onChange(data)}
                            AceEditor={AceEditor}
                            withoutSaveButtons
                        />
                    </Box>
                </Box>
                <Box sx={styles.panel}>
                    <Typography sx={styles.title}>{I18n.t('Schema (editable)')}</Typography>
                    <Box sx={styles.content}>
                        <CodeEditor
                            mode="json"
                            themeType={this.props.themeType}
                            value={this.state.schemaText}
                            onChange={value => this.onSchemaChange(value)}
                        />
                    </Box>
                </Box>
                <Box sx={styles.panel}>
                    <Typography sx={styles.title}>{I18n.t('Saved settings')}</Typography>
                    <Box sx={styles.content}>
                        <CodeEditor
                            mode="json"
                            themeType={this.props.themeType}
                            value={this.state.result}
                            readOnly
                        />
                    </Box>
                </Box>
            </SplitPane>
        );
    }
}
