import React from 'react';
import AceEditor from 'react-ace';

import 'ace-builds/src-noconflict/mode-jsx';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/mode-json5';
import 'ace-builds/src-noconflict/mode-yaml';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-clouds_midnight';

/**
 * The code editor of the demo, also handed to JsonConfig for its editors.
 * Workers are disabled: they would be loaded from a CDN path that does not exist here.
 */
export function CodeEditor(props) {
    const { themeType, setOptions, ...rest } = props;
    return (
        <AceEditor
            fontSize={14}
            width="100%"
            height="100%"
            theme={themeType === 'dark' ? 'clouds_midnight' : 'chrome'}
            {...rest}
            setOptions={{ useWorker: false, ...setOptions }}
        />
    );
}

export { AceEditor };
