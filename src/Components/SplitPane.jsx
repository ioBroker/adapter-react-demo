import React from 'react';
import { Group, Panel, Separator, useDefaultLayout } from 'react-resizable-panels';

const separatorStyle = {
    horizontal: { width: 5, cursor: 'col-resize' },
    vertical: { height: 5, cursor: 'row-resize' },
};

/**
 * Resizable panels; the sizes are stored in the localStorage.
 *
 * @param {object} props
 * @param {string} props.id unique ID, used to store the layout
 * @param {'horizontal' | 'vertical'} [props.orientation]
 * @param {(string | number)[]} props.sizes default sizes: a string is a percentage, a number are pixels
 * @param {(string | number)[]} [props.minSizes] minimal sizes
 * @param {'light' | 'dark'} props.themeType
 * @param {React.ReactNode} props.children one child per panel
 */
export function SplitPane({ id, orientation = 'horizontal', sizes, minSizes, themeType, children }) {
    const panels = React.Children.toArray(children);
    const panelIds = panels.map((_, i) => `${id}-${i}`);
    const { defaultLayout, onLayoutChanged } = useDefaultLayout({
        id: `demo-split-${id}`,
        panelIds,
        storage: window.localStorage,
    });

    const separator = {
        ...separatorStyle[orientation],
        background: themeType === 'dark' ? '#3a3a3a' : '#d8d8d8',
        flexShrink: 0,
    };

    const items = [];
    panels.forEach((child, i) => {
        if (i) {
            items.push(
                <Separator
                    key={`separator-${i}`}
                    style={separator}
                />,
            );
        }
        items.push(
            <Panel
                key={panelIds[i]}
                id={panelIds[i]}
                defaultSize={sizes[i]}
                minSize={minSizes?.[i]}
                style={{ overflow: 'hidden' }}
            >
                {child}
            </Panel>,
        );
    });

    return (
        <Group
            id={id}
            orientation={orientation}
            defaultLayout={defaultLayout}
            onLayoutChanged={onLayoutChanged}
            style={{ width: '100%', height: '100%' }}
        >
            {items}
        </Group>
    );
}
