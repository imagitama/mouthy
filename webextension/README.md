# WebExtension

The WebExtension for Mouthy.

## Development

Build the extension:

```shell
npm i
npm run build
```

### Firefox

1. Go to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on..." and select `dist/firefox/manifest.json`

### Chrome

1. Go to `chrome://extensions/` and enable Developer Mode
2. Click "Load Unpacked" and select the `dist/chrome` directory

## Deployment

Build the extension:

```shell
npm i
npm run build
```

### Firefox

1. Build zip:

    Firefox has a tool to lint and build an extension:

    ```shell
    npm install -g web-ext
    cd dist/firefox
    web-ext lint
    web-ext build # creates a .zip in web-ext-artifacts/
    ```

2. Go to https://addons.mozilla.org/en-US/developers and submit the addon

    You must upload the built zip and another zip of the sourcecode (everything inside this directory).

3. Download the signed .xpi and upload it anywhere for distribution:

    My Addons -> Mouthy -> View All Versions -> Version X.X.X -> Files -> Download .xpi

### Chrome

todo

## Adding integrations

Ensure the web app has the integration configured.

1. Add a new directory `src/integrations/$ID` using another one as an example
2. Edit `src/integrations.ts` and add it there

Then rebuild, reload the extension in your browser and test.