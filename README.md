# Fieldwork Maths

Fieldwork Maths is an offline-capable Year 7 mathematics field guide. Its six units cover 39 skills, six interactive models and six applied challenges. Learners can join one of six engineering projects. Every five correctly answered tasks unlock a stage, up to four per project. The second milestone opens a working test bench. Students can explore in any order, practise one skill or use adaptive mixed practice, and save a session for later.

## Open the app

Visit the [Year 7 maths site](https://maximmikhasev-art.github.io/fieldwork-maths/) on an iPad or computer. Create a pupil profile with a first name or nickname. A remembered pupil can select their name to return to their session, projects and achievements. On a different device, a private pupil pass opens a profile that has been saved online. The dashboard shows its save status. The downloadable `index.html` includes the maths activities, models, illustrations and fonts for use offline. JSON export and import provide a separate transfer and backup route.

## Work with the source

Node.js 20 or newer builds the static app without dependency installation. Node.js 22.13 or newer also runs the Worker’s SQLite integration tests. The live online save service uses a client-owned Cloudflare Worker and D1 database. See the technical handoff for deployment and configuration.

```sh
npm test
npm run build
```

The build replaces the root HTML with the current source and assets. See [Technical handoff](docs/handoff.md) for question-authoring, backup, deployment and rollback instructions. See [Pedagogy and curriculum](docs/pedagogy.md) for the six-unit scope and research citations. Third-party notices for Vue and DM Sans are in `public/vendor` and `public/fonts`.

The two supplied curriculum PDFs informed the design. The repository contains original exercises and artwork.
