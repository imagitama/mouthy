# Web App

The React web app for the website.

## Development

```shell
cp .env.example .env
npm i
npm start
```

## Deployment

Netlify should listen to GitHub pushes and automatically build and deploy.

## Adding integrations

1. Add `src/integrations/$ID.ts` using one of the others as an example
2. Edit `src/integrations/index.ts` and add yours to the array

Then you need to add the integration to the WebExtension.