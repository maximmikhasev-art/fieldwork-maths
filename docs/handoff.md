# Fieldwork Maths | Technical handoff

## Run the release

Open the production address in Safari on an iPad or a current desktop browser. A named pupil profile keeps its session, settings, skill evidence, project milestones and achievements together. For offline activities, open the supplied `Fieldwork_Maths.html` in a browser. The source ZIP also contains this standalone copy. It includes the project illustrations and requires no installation.

The client’s repository **maximmikhasev-art/fieldwork-maths** publishes the root of **main** to GitHub Pages. The static front end stores each remembered pupil separately on the device. Cross-device access uses the configured online save service. The pupil dashboard identifies whether the current save is available online or only on this device. [Client source repository](https://github.com/maximmikhasev-art/fieldwork-maths) · [Open the production site](https://maximmikhasev-art.github.io/fieldwork-maths/)

## Pupil profiles on iPads and computers

1. On the first device, open the maths site and create a profile using a first name or nickname. If this browser holds progress from an earlier version, the pupil it belongs to can choose to attach it. On a shared iPad, check whose work it is first.
2. Retain the profile on a trusted device to return by tapping the pupil’s name. Anyone with access to that browser can select remembered profiles. When online saving is configured, untick **Remember me on this device** on a borrowed or shared school iPad. Keep the pass so the pupil can return.
3. The pupil’s dashboard opens their unfinished work and shows engineering projects, earned stages and learning achievements. Pupils keep their stage when they switch projects or take a break.
4. Before moving to another device, confirm the dashboard reports an online save. Choose **My profile → Show private pass**. Scan the QR image with the second device’s camera, or copy the pass and enter it on the second device under **I have a private pass** or **Use a private pass**. A scan opens the private-pass form. Confirm **Open my profile**. Keep the pass with the family or teacher. Remember it there only if the device is trusted.
5. Keep an exported progress file as an independent backup. A remembered device can show the pupil’s pass again. If all remembered copies and the pass are lost, a first name alone cannot recover a cloud save. People who have the pass can open and change that pupil’s record.

## Build from source

Extract the source ZIP to edit the files directly. To restore its Git history, run `git clone -b main release.bundle fieldwork-maths` from the extracted folder. Open the new `fieldwork-maths` directory. Its initial remote is the local bundle. To publish changes, set `origin` to the client repository URL below.

Use Node.js 22.13 or newer with npm to run the full suite, including the Worker’s SQLite checks. The static frontend also builds on Node.js 20. From the folder containing `package.json`, run the following commands.

```sh
npm test
npm run build
```

The hosted build writes `index.html` at the project root. It embeds the maths, Vue runtime, controls and fonts. Serve it alongside `public/art/manual/`, keeping the folder names intact. The browser can then load the illustrations for the project a pupil opens. For a standalone copy, run `npm run build:offline`. The default output is `dist/Fieldwork_Maths.html`. To choose the destination, run `npm run build:offline -- /absolute/path/Fieldwork_Maths.html`. The offline build embeds every illustration. Neither build requires downloaded dependencies or API keys.

| Path | Purpose |
| --- | --- |
| `src/main.js` and `src/interface.html` | Vue application, navigation, feedback, controls and learner-facing labels |
| `src/style.css` and `src/models.css` | Layout, typography, themes, focus states and model styling |
| `src/units-a.js` and `src/units-b.js` | Original skill explanations, worked examples, seeded questions, diagnostics and unit challenges |
| `src/projects.js` | Project names, ordered stage descriptions and seeded engineering-context practice questions |
| `src/project-art.js` and `src/project-art.css` | Project illustrations, accessible descriptions, layout and motion |
| `public/art/manual/` | Six project folders with eight WebP illustrations each |
| `src/place-support.js` and `src/place-support.css` | Place-value representation and its styles |
| `src/models.js` | Interactive mathematical models, accessible descriptions and control bounds |
| `src/profiles.js` | Named pupil registry, device storage isolation and transfer of an earlier anonymous save |
| `src/pupil-ui.js` and `src/pupil-ui.css` | Profile selection, pupil dashboard and awards |
| `src/cloud.js`, `src/cloud-config.js` and `backend/` | Private pass, encrypted saves, frontend endpoint and Worker/D1 service |
| `src/engine.js` | Answer validation, adaptive practice, progress records, session checkpoints and save handling |
| `public/` | Reusable source artwork, fonts, vendored code and accompanying notices |
| `scripts/build.mjs` | Builds the hosted entry page or embeds the artwork for offline use |
| `tests/` | Executable release checks |
| `docs/pedagogy.md` | Curriculum references and research behind design decisions |

For a predictable local web address during editing, run `python3 -m http.server 8000 --bind 127.0.0.1` from the source directory after building. Open `http://127.0.0.1:8000/` in the same browser each time. Stop the server with Ctrl+C. This route only requires Python if you choose to use the local server.

## The client-owned GitHub Pages site

Use an adult client or school administrator as repository owner. GitHub’s account rules require an account holder to be at least 13, or older where local minimum ages apply. Pupils use their maths profile without creating a GitHub account. GitHub Pages serves static files from a public repository on GitHub Free. The free account does not require payment details. Static delivery avoids an application server that could sleep between student visits. Use the included `github.io` address to avoid domain registration charges. GitHub publishes usage limits and acceptable-use conditions, including restrictions on commercial SaaS and sites primarily facilitating commercial transactions. This configuration assumes a publicly accessible educational resource. The provider controls site availability and the terms of its free plan. [GitHub Free and Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [GitHub payment terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)

1. Clone the client repository into a new folder and inspect the release. The clone’s default remote, `origin`, points to the client’s account. Reading the public source is open. Pushing revisions requires the owner’s or an authorised maintainer’s GitHub credentials.

   ```sh
   git clone https://github.com/maximmikhasev-art/fieldwork-maths.git
   cd fieldwork-maths
   git switch main
   git log -1 --oneline
   ```

2. The configured source under **Settings → Pages** is **Deploy from a branch → main → /(root)**. The release commit must include the root `index.html`, the empty root `.nojekyll` file and the full `public/art/manual/` tree. Keep personal files and learner JSON backups outside the public repository. [Client repository](https://github.com/maximmikhasev-art/fieldwork-maths) · [GitHub publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. For a revision, start from the latest `main`, create a working branch, edit the source, run `npm test` and `npm run build`, and commit the changed source together with the rebuilt HTML and any revised WebP files. Push the branch to `origin`, review the changes, and merge into `main`. GitHub uses the existing Pages configuration to publish that revision.
4. Check the Pages deployment status for the release commit. Then visit the production address in a signed-out browser, open a unit, operate its model, submit an answer and reload. Confirm progress on that browser and test access on a school device. Record the release commit and date of the check for the client. [Production address](https://maximmikhasev-art.github.io/fieldwork-maths/)

If an existing repository is transferred later, its owner can open **Settings → General → Danger Zone → Transfer ownership**. After the authorised recipient accepts, update the local remote with `git remote set-url origin NEW_REPOSITORY_URL`, recheck Pages settings, and repeat step 4. GitHub redirects repository links after transfer but does not redirect the old Pages site. Learners should export their progress before moving between owners’ site addresses. [Transfer a repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository)

**Another Git-backed static host.** Push the same source to a client-owned Git repository. Copy the hosted build’s root `index.html` and `public/art/manual/` to the serving directory, retaining their relative locations. A school HTTPS web server can serve the same files under a path such as `/maths/`. Check the actual URL and repeat the signed-out verification before redirecting learners.

## Connect the online pupil save service

The client’s Worker and its D1 database are both named **fieldwork-pupil-progress**. The production frontend points to this Worker. For a dashboard update, open the existing Worker under **Workers & Pages**, choose **Edit code**, replace its module with `backend/worker.js` and deploy. Under **Bindings**, keep **DB** pointed to the existing D1 database. The module can initialise its tables on the first authorised request. Changing the binding to an empty database hides the earlier saves. The health route identifies the running service. [Production save service health](https://fieldwork-pupil-progress.maxim-mikhasev.workers.dev/health)

GitHub Pages serves the app. A separate client-owned Cloudflare Worker and D1 database store online copies. The browser encrypts the pupil’s name and progress using keys derived from a random private pass. A pupil record holds an opaque lookup key, version, nonce and encrypted content. The service exposes one record per pass. A school administrator can inspect service usage, but a pupil name is insufficient to look up a record. The hosting providers can process connection metadata. The school or family controls who can use saved passes and exported files.

1. For a new independent installation, sign in as the adult owner of a Cloudflare Free account. Open the deployment link below, select the destination account and review the generated project and **DB** binding. Deploy the Worker and provision D1. The project’s deploy command applies the supplied SQL migration. Save the public Worker origin displayed in the dashboard. [Deploy the supplied service](https://deploy.workers.cloudflare.com/?url=https://github.com/maximmikhasev-art/fieldwork-maths/tree/main/backend) · [Cloudflare deployment button](https://developers.cloudflare.com/workers/platform/deploy-buttons/)
2. For a new installation from a local clone, run the commands below from the repository root. When updating the existing installation, use its existing D1 ID from **Storage & databases → D1** and skip the create command. For a new installation, paste its returned `database_id` into the **DB** entry in `backend/wrangler.jsonc`. Then run `npm run deploy` from `backend`. [D1 command reference](https://developers.cloudflare.com/d1/cli-commands/)

   ```sh
   cd backend
   npm install
   npx wrangler login
   npx wrangler d1 create fieldwork-pupil-progress
   ```

3. In `backend/wrangler.jsonc`, **ALLOWED_ORIGINS** includes the production frontend origin `https://maximmikhasev-art.github.io`. For another trusted host, add its exact HTTPS origin and redeploy the Worker. Origins exclude the URL path. Keep wildcard origins disabled. Opening the Worker origin with `/health` appended should return the service name and protocol version.
4. In `src/cloud-config.js`, set **CLOUD_ENDPOINT** to the verified Worker origin without `/health` or `/v1/profile`. Set **CLOUD_SITE_ORIGIN** to the chosen HTTPS frontend origin. The bundled QR codes link to the client’s official game. An independently hosted copy can use the typed private pass, or update the trusted URL in `src/pupil-transfer.js` when changing owner and origin. Build the app from the repository root and publish the generated `index.html` with its `public/art/manual/` tree to GitHub Pages. An empty endpoint runs device-only profiles and displays that limitation.
5. Use two independent browser profiles for acceptance. Create a test pupil in the first, save a draft answer, wait for **Saved online and ready on your other devices**, and copy the private pass. Link the second browser with the pass and verify the same question, draft, rewards and settings. Create a second pupil on a remembered device and confirm the two records remain separate.

Keep the Worker and D1 database under the same adult-owned Free account for future releases. Preserve the database binding and its contents when updating the Worker. Workers Free and D1 Free have usage limits. At the published D1 limits, the account receives five million rows read and 100,000 rows written per day, with 5 GB of included storage. Above a Free daily limit, online calls can fail until the allowance resets. The application shows the save state and retains a remembered pupil’s pending work locally. The service also limits new record creation to 500 per UTC day across the installation. [D1 pricing and limits](https://developers.cloudflare.com/d1/platform/pricing/) · [Workers Free pricing](https://developers.cloudflare.com/workers/platform/pricing/)

## Cloudflare Free as an optional host

Cloudflare’s privacy policy explicitly describes visitors to a customer’s applications and websites as end users. An adult client or authorised school administrator controls the hosting account and its policies. Pupils visit the published address and use the maths app without a Cloudflare account. Pupils using the linked online save service send encrypted copies of their progress to the client’s Worker. The host can still process network information, including IP addresses, when delivering a page. [Cloudflare privacy policy, sections 1–2](https://www.cloudflare.com/privacypolicy/)

Cloudflare offers its Free developer plan without a credit card. Pages Direct Upload serves the prebuilt HTML and project illustrations as static assets. Requests for static assets are free and unlimited under current pricing. Direct Upload publishes the front end. Linked pupil profiles use a separate Worker and D1 database. Use the free provider subdomain and keep paid services disabled. Platform limits and the provider’s terms still apply. [Free plan](https://www.cloudflare.com/products/workers/) · [Static asset pricing](https://developers.cloudflare.com/pages/functions/pricing/) · [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

1. Keep the source and its Git history in the client’s custody. In a new local folder named `publish`, place the hosted `index.html` and copy the illustration folders to `publish/public/art/manual/`.
2. Sign in to the client’s Cloudflare Free account. Open **Workers & Pages → Create application** and select the **Pages** direct-upload option, labelled **Get started → Drag and drop your files**. Choose a project name available in that account.
3. Drag in the `publish` folder, or a ZIP with `index.html` and `public/` at its top level. Select **Deploy site** and confirm the upload with **Save and Deploy** if prompted. Cloudflare displays the assigned production address, usually of the form `https://PROJECT.pages.dev/`. Keep that address for future revisions. [Direct Upload instructions](https://developers.cloudflare.com/pages/get-started/direct-upload/)
4. Open the displayed production URL in a signed-out browser. Visit a unit, operate its visual model, submit an answer and reload. Confirm progress in that browser. Record the live URL, source repository and release commit, account owner, and deployment reference. Test the URL on a school device before sharing it with pupils.
5. For updates, rebuild and check the release, open the existing Pages project, choose **Create a new deployment → Production**, and upload the folder again. To restore a known good release, redeploy its saved HTML and illustrations to the same project. Direct Upload and repository-triggered deployments are separate project modes. Keeping the Git repository under the client’s control allows either publishing arrangement.

## Edit curriculum content and settings

The skill array is ordered. A stored practice attempt refers to the unit ID, skill index and seed. Keep the IDs of the six units and the positions of existing skills stable. Append new skills at the end of a unit. A saved challenge similarly depends on the order of its steps. Changing the meaning of a skill, reordering existing skills, or changing a seed’s example while a pupil is partway through changes what their checkpoint represents. Make such changes with an explicit schema or question-bank migration, or after active sessions have finished.

A skill supplies a name, exploration, worked example and a pure `make(seed)` generator. The generator should always give the same question for a given seed. Put an optional unit in `unitLabel`. Write unit words or symbols in the prompt and use a bare number as the accepted answer. This small generator shows the question contract.

```js
make(seed) {
  const base = 4 + (seed % 5);
  const height = 3;
  return {
    kind: 'number',
    prompt: 'A triangle has base ' + base + ' cm and perpendicular height 3 cm. Find its area in cm².',
    answer: base * height / 2,
    unitLabel: 'cm²',
    hint: 'Multiply the base by the perpendicular height, then halve the product.',
    solution: '(' + base + ' × 3) ÷ 2 = ' + (base * height / 2) + ' cm².',
    wrong: { [base * height]: 'That covers two identical triangles. Halve the product for one.' }
  };
}
```

Use `kind: 'pair'` with an answer such as `'(2, -3)'` for an ordered pair. For an expression in x, use `kind: 'expression'` and an answer such as `'3x+2'`. Set `simplified: true` when the learning goal requires collecting terms or expanding. Numeric items support fractions and decimals. Keep the expected answer, all variants and the worked solution mathematically consistent. Check each specified wrong answer against the validator, particularly where values could coincide for some seeds.

A challenge generator returns `{ title, context, steps }` with one question object per step. Put all required scenario information in the context or current question. Use literals, state directions relative to the origin, and distinguish perimeter units from area units. Edit the interface template for shared control labels and the relevant skill or model for mathematical vocabulary.

The application reads initial sensory and pacing preferences from `defaultSettings` in the engine. Where the UI offers enumerated choices, update the controls and save/import validation together. An existing learner retains their saved preferences. For a proposed change to marking or mastery thresholds, review `validateAnswer`, `unitProgress` and the session updates, then test the learner-facing progress display with an existing export.

## Maintain the engineering projects

Each of the six unit preferences points to a project. The identifiers are `car`, `space`, `drill`, `plane`, `undersea` and `rail`. Keep these stable across releases. A project has four stages in a fixed order. Edit the stage title, brief and result together with the matching illustration and static description. The field challenge uses its existing contextual narrative. Guided practice uses project-specific questions where its skill has a matching generator and the unit’s standard generator elsewhere.

Progress belongs to the selected project, so work from two units can contribute to one project. The assignment is fixed for a session when it starts. Changing the unit preference applies to future sessions. A correct submitted response adds one task to the project, including a correct retry after a hint or a mistake. Viewing a solution records supported completion and allows the learner to proceed. It adds zero project tasks. Rechecking, revisiting a completed item or replaying a stage adds zero. The milestones are the fifth, tenth, fifteenth and twentieth credited tasks. At the second milestone, the test bench lets the pupil change an input and inspect its illustrated or modelled result. The result is available immediately with motion off. Learners can choose to play a finite sequence where motion is enabled. Further correct responses keep increasing the task count.

The illustration source is `public/art/manual/<project>/`. In each project folder, `hero.webp` depicts the complete machine, `cutaway.webp` shows its interior and `elevation.webp` supplies an engineering view. The blueprint also uses two component close-ups, `detail-a.webp` and `detail-b.webp`. The three later stages use `test.webp`, `prototype.webp` and `trial.webp`. The renderer composes these illustrations with readable labels. When replacing art, update the corresponding descriptions in `src/project-art.js` and check the small project tile and enlarged blueprint. The artwork gives pupils a model to inspect. For numerical questions and measurements, use the figures printed in the question or test-bench readout.

The last answer in a practice set offers **Start next practice set** and **Pause here**. Continuing keeps the unit, skill focus and project. Milestones appear on the answered task, so a pupil can inspect a drawing before advancing. The final step of an applied challenge offers **See challenge result**.

**Older backups.** Existing independent practice successes give the corresponding default project one task each. Each previously completed independent three-step challenge supplies three tasks. Older supported records combine correct retries with revealed solutions, so migration credits the independent evidence that can be identified. An existing saved session retains its earlier question bank, seed and draft. A correct submission after resumption earns a task under the updated rules. Records for projects, skills and preferences travel in the same progress export.

**Release checks.** With three-question practice selected, answer three questions, continue to the fourth and check the project count. Test the fourth-to-fifth task transition, including a correct response after a hint. Pause immediately after the milestone, reload and check it is still available. Open a solution without submitting an answer and verify the project total stays the same. Switch a project, resume an earlier session, move to another unit assigned to the same project, then export and restore. Check all six projects at tablet width. On the pupil entry screen, select each project and open **Inspect blueprint**. Use **Zoom in**, **Fit drawing** and **Close** with the keyboard and touch. Compare the stages with their descriptions in normal and high contrast. Disconnect networking, open the standalone HTML and confirm that all six projects still display. At ten tasks, change the test-bench input and check its readout with movement off and with reduced motion enabled on the device.

## Progress and recovery

Each remembered pupil has a local save and a previous-save copy. Clearing site data or resetting an iPad can remove both. Private browsing may discard them when the browser closes. A direct-file copy can use different storage even on the same device. The private pass works on another device once the pupil has an online save. An individual JSON export is a second recovery route. [Browser storage behaviour](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

1. To export, open the active pupil’s **Progress & backup** and download the JSON. The backup contains the pupil’s learning record. Keep it in a private family or school location. A public repository is unsuitable.
2. To restore, select or create the intended pupil, export any work you wish to keep, and use the import control. Confirm the replacement and check the session, settings and project stages. The import affects the selected pupil.
3. If a pupil works without a connection, keep the original tab and device available until the dashboard confirms an online save. Use one device at a time for the same pupil. If two devices changed the same save, keep a JSON copy before choosing which version to continue.
4. If the app reports that storage is unavailable, export the active pupil’s work before closing the page. A local previous-save copy supports recovery from a damaged record in that pupil’s browser.

## Revise and roll back

For an update, create a branch, edit the source, run `npm test` and `npm run build`, and open the rebuilt HTML. Check keyboard navigation, a wrong answer and hint, a correct response, a settings change, reload/resume and a JSON round trip. Check that the generated root `index.html` and updated files in `public/art/manual/` are included when committing. Rebuild the standalone HTML when preparing the offline handoff. For a Git-published site, merge or push to its publishing branch. For Cloudflare Direct Upload, deploy the rebuilt HTML and illustration tree in the existing project. Open the provider’s production URL to verify the release. A release can be identified by its Git commit or a tag such as `v1.0.0`.

To reverse a faulty single release commit on `main`, first inspect `git log --oneline`, then use `git revert RELEASE_COMMIT` with the failing commit’s actual ID and push the resulting reversal. For Direct Upload, also deploy the restored HTML and illustrations. Revert the release’s source, HTML and artwork together. For multiple commits, restore the intended source and output from a verified good tag on a repair branch, run the checks, and merge the repair. After rollback, verify the live link and resume an exported profile. If a newer release changed the save schema, compatibility with older code needs to be checked before sending learners back to it.
