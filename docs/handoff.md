# Fieldwork Maths | Technical handoff

## Run the release

Unzip the handoff and open the built `index.html` in a current browser. A learner can use the activities, models and settings offline. No installation is needed for this route. For a shared classroom link, publish the same HTML file at a stable HTTPS address. Each learner’s browser keeps its own progress.

The client owns the repository **maximmikhasev-art/fieldwork-maths**. GitHub Pages is configured to publish the root of the **main** branch. Use the production address below for the signed-out acceptance check and after each release. Cloudflare Free is an optional alternative. [Client source repository](https://github.com/maximmikhasev-art/fieldwork-maths) · [https://maximmikhasev-art.github.io/fieldwork-maths/](https://maximmikhasev-art.github.io/fieldwork-maths/)

## Build from source

Use Node.js 20 or newer with npm. From the folder containing `package.json`, run the following commands.

```sh
npm test
npm run build
```

The build reads local files and writes the distributable `index.html` at the project root. JavaScript, CSS, the learning content, fonts and vector artwork are embedded. The Vue 3.5.13 runtime is supplied with the source. Dependency installation, accounts and API keys are unnecessary for building and playing. After editing the source, rebuild before distributing the HTML.

| Path | Purpose |
| --- | --- |
| `src/main.js` and `src/interface.html` | Vue application, navigation, feedback, controls and learner-facing labels |
| `src/style.css` and `src/models.css` | Layout, typography, themes, focus states and model styling |
| `src/units-a.js` and `src/units-b.js` | Original skill explanations, worked examples, seeded questions, diagnostics and unit challenges |
| `src/projects.js` | Project names, ordered stage descriptions and seeded engineering-context practice questions |
| `src/project-art.js` and `src/project-art.css` | Stage-specific SVG illustrations and their motion styling |
| `src/place-support.js` and `src/place-support.css` | Place-value representation and its styles |
| `src/models.js` | Interactive mathematical models, accessible descriptions and control bounds |
| `src/engine.js` | Answer validation, adaptive practice, progress records, session checkpoints and save handling |
| `public/` | Reusable source artwork, fonts, vendored code and accompanying notices |
| `scripts/build.mjs` | Bundles the release as one HTML file |
| `tests/` | Executable release checks |
| `docs/pedagogy.md` | Curriculum references and research behind design decisions |

For a predictable local web address during editing, run `python3 -m http.server 8000 --bind 127.0.0.1` from the source directory after building. Open `http://127.0.0.1:8000/` in the same browser each time. Stop the server with Ctrl+C. This route only requires Python if you choose to use the local server.

## The client-owned GitHub Pages site

Use an adult client or school administrator as repository owner. GitHub’s account rules require an account holder to be at least 13, or older where local minimum ages apply. Fieldwork Maths does not require a learner login. GitHub Pages serves static files from a public repository on GitHub Free. The free account does not require payment details. Static delivery avoids an application server that could sleep between student visits. Use the included `github.io` address to avoid domain registration charges. GitHub publishes usage limits and acceptable-use conditions, including restrictions on commercial SaaS and sites primarily facilitating commercial transactions. This configuration assumes a publicly accessible educational resource. The provider controls site availability and the terms of its free plan. [GitHub Free and Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [GitHub payment terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)

1. Clone the client repository into a new folder and inspect the release. The clone’s default remote, `origin`, points to the client’s account. Reading the public source is open. Pushing revisions requires the owner’s or an authorised maintainer’s GitHub credentials.

   ```sh
   git clone https://github.com/maximmikhasev-art/fieldwork-maths.git
   cd fieldwork-maths
   git switch main
   git log -1 --oneline
   ```

2. The configured source under **Settings → Pages** is **Deploy from a branch → main → /(root)**. The release commit must include the built `index.html` and the empty `.nojekyll` file in the repository root. Keep personal files and learner JSON backups outside the public repository. [Client repository](https://github.com/maximmikhasev-art/fieldwork-maths) · [GitHub publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. For a revision, start from the latest `main`, create a working branch, edit the source, run `npm test` and `npm run build`, and commit the changed source together with the rebuilt HTML. Push the branch to `origin`, review the changes, and merge into `main`. GitHub uses the existing Pages configuration to publish that revision.
4. Check the Pages deployment status for the release commit. Then visit the production address in a signed-out browser, open a unit, operate its model, submit an answer and reload. Confirm progress on that browser and test access on a school device. Record the release commit and date of the check for the client. [Production address](https://maximmikhasev-art.github.io/fieldwork-maths/)

If an existing repository is transferred later, its owner can open **Settings → General → Danger Zone → Transfer ownership**. After the authorised recipient accepts, update the local remote with `git remote set-url origin NEW_REPOSITORY_URL`, recheck Pages settings, and repeat step 4. GitHub redirects repository links after transfer but does not redirect the old Pages site. Learners should export their progress before moving between owners’ site addresses. [Transfer a repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository)

**Another Git-backed static host.** Push the same source to a client-owned Git repository. Configure a static publishing branch with only the built `index.html` at its root, or have the provider run `npm run build` and copy the generated file to its configured serving directory. If the school already has an HTTPS web server, its administrator can copy just `index.html` to a directory such as `/maths/`. Check the actual URL and repeat the signed-out verification before redirecting learners.

## Cloudflare Free as an optional host

Cloudflare’s privacy policy explicitly describes visitors to a customer’s applications and websites as end users. An adult client or authorised school administrator controls the hosting account and its policies. Pupils visit the published address and use the maths app without a Cloudflare account. The app keeps answers and progress in the browser. The host can still process network information, including IP addresses, when delivering a page. [Cloudflare privacy policy, sections 1–2](https://www.cloudflare.com/privacypolicy/)

Cloudflare offers its Free developer plan without a credit card. Pages Direct Upload serves the prebuilt HTML as a static asset. Requests for static assets are free and unlimited under current pricing. The application uses no Pages Functions, database, background jobs or application process that could sleep when idle. Use the free provider subdomain and keep paid services disabled. Platform limits and the provider’s terms still apply. [Free plan](https://www.cloudflare.com/products/workers/) · [Static asset pricing](https://developers.cloudflare.com/pages/functions/pricing/) · [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

1. Keep the source and its Git history in the client’s custody. In a new local folder named `publish`, put only the built `index.html`. If using a separately downloaded copy with a longer filename, rename that copy to `index.html`.
2. Sign in to the client’s Cloudflare Free account. Open **Workers & Pages → Create application** and select the **Pages** direct-upload option, labelled **Get started → Drag and drop your files**. Choose a project name available in that account.
3. Drag in the `publish` folder, or a ZIP whose top level contains `index.html`. Select **Deploy site** and confirm the upload with **Save and Deploy** if prompted. Cloudflare displays the assigned production address, usually of the form `https://PROJECT.pages.dev/`. Keep that address for future revisions. [Direct Upload instructions](https://developers.cloudflare.com/pages/get-started/direct-upload/)
4. Open the displayed production URL in a signed-out browser. Visit a unit, operate its visual model, submit an answer and reload. Confirm progress in that browser. Record the live URL, source repository and release commit, account owner, and deployment reference. Test the URL on a school device before sharing it with pupils.
5. For updates, rebuild and check the release, open the existing Pages project, choose **Create a new deployment → Production**, and upload the folder again. To restore a known good release, redeploy its saved HTML to the same project. Direct Upload and repository-triggered deployments are separate project modes. Keeping the Git repository under the client’s control allows either publishing arrangement.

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

**Older backups.** Existing independent practice successes give the corresponding default project one task each. Each previously completed independent three-step challenge supplies three tasks. Older supported records combine correct retries with revealed solutions, so migration credits the independent evidence that can be identified. An existing saved session retains its earlier question bank, seed and draft. A correct submission after resumption earns a task under the updated rules. Records for projects, skills and preferences travel in the same progress export.

**Release checks.** Test a fourth-to-fifth task transition, including a correct response after a hint. Pause immediately after the milestone, reload and check it is still available. Open a solution without submitting an answer and verify the project total stays the same. Switch a project, resume an earlier session, move to another unit assigned to the same project, then export and restore. Confirm that all six projects show the intended four stages. At ten tasks, change the test-bench input and check its readout with movement off and with reduced motion enabled on the device.

## Progress and recovery

The app runs its calculations in the learner’s browser. The browser save holds the current session, skill evidence and settings. An automatic previous-save copy in the same browser provides a recovery path for a damaged current record. It shares the same storage and can disappear with it. On a shared device, give each pupil a separate browser profile, or export and import the appropriate pupil’s file when changing learners.

1. Use the platform’s progress export control to download a JSON copy. Keep it with the learner or family. Browser records cannot provide an off-device backup.
2. Before a device, browser profile or hosting-address change, export from the old location while it is still accessible. Private browsing, clearing site data, school device resets and some browser settings can remove the local record. Directly opening a file is suitable for offline use, although storage behaviour for `file:` URLs varies by browser and can also change if the file moves. [Browser storage behaviour](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
3. In the target browser, first export any progress already there that you want to keep. Use the import control to load the learner’s JSON and confirm the displayed skills and settings. An imported profile replaces the active record. Each learner should have a separate named backup.

## Revise and roll back

For an update, create a branch, edit the source, run `npm test` and `npm run build`, and open the rebuilt HTML. Check keyboard navigation, a wrong answer and hint, a correct response, a settings change, reload/resume and a JSON round trip. Check that the generated root `index.html` is included when committing. For a Git-published site, merge or push to its publishing branch. For Cloudflare Direct Upload, deploy the rebuilt HTML in the existing project. Open the provider’s production URL to verify the release. A release can be identified by its Git commit or a tag such as `v1.0.0`.

To reverse a faulty single release commit on `main`, first inspect `git log --oneline`, then use `git revert RELEASE_COMMIT` with the failing commit’s actual ID and push the resulting reversal. For Direct Upload, also deploy the restored HTML. Revert the release’s source and built file together. For multiple commits, restore the intended source and output from a verified good tag on a repair branch, run the checks, and merge the repair. After rollback, verify the live link and resume an exported profile. If a newer release changed the save schema, compatibility with older code needs to be checked before sending learners back to it.
