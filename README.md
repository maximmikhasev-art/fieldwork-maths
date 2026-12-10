# Fieldwork Maths

Fieldwork Maths is an offline-capable Year 7 mathematics field guide. Its six units cover 39 skills, six interactive models and six applied challenges. Learners can join one of six engineering projects. Every five correctly answered tasks unlock a stage, up to four per project. The second milestone opens a working test bench. Students can explore in any order, practise one skill or use adaptive mixed practice, and save a session for later.

## Open the app

Open the root `index.html` in a modern browser or serve it over HTTPS. The release includes all interface code, models, illustrations, questions and fonts. Settings and progress use local browser storage. Use **Progress & backup** when changing devices or browsers.

## Work with the source

Node.js 20 or newer is sufficient. No dependency installation or API credentials are required.

```sh
npm test
npm run build
```

The build replaces the root HTML with the current source and assets. See [Technical handoff](docs/handoff.md) for question-authoring, backup, deployment and rollback instructions. See [Pedagogy and curriculum](docs/pedagogy.md) for the six-unit scope and research citations. Third-party notices for Vue and DM Sans are in `public/vendor` and `public/fonts`.

The two supplied curriculum PDFs informed the design. The repository contains original exercises and artwork.
