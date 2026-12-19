# ioBroker GUI components demo

Interactive demo of the React components of ioBroker: [@iobroker/gui-components](https://www.npmjs.com/package/@iobroker/gui-components)
(the successor of `@iobroker/adapter-react-v5`, React 19 and MUI 9) and [@iobroker/json-config](https://www.npmjs.com/package/@iobroker/json-config).

**Live demo: https://iobroker.github.io/adapter-react-demo/**

Every component can be tried with its options, and the button `<>` shows an example of its usage.

## How it works

The page runs without ioBroker. It uses the real `AdminConnection` of
[@iobroker/socket-client](https://github.com/ioBroker/socket-client), but instead of socket.io the connection gets a
socket from a simulated server (`src/simulation/demoServer.js`, option `connect` of the connection). The server
answers the commands from the demo data:

- `src/simulation/data/objects.json`, `states.json`: objects and states of an installation
- `src/simulation/demoDevices.js`: a small smart home below `0_userdata.0`, with values that change by themselves
- `public/files/`: the files shown in the FileBrowser

Everything that is changed (objects, states, files) stays in the memory of the browser tab: reload the page to start
over.

## Development

```shell
npm install
npm start          # dev server on http://localhost:3000
npm run build      # production build into build/
```

A component is added in `src/catalog.jsx`. Every push to `main` builds the page and deploys it to the branch
`gh-pages`.
