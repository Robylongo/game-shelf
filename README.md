# GameShelf

[Open GameShelf](https://robylongo.github.io/game-shelf/)

Press **/**, type **elden rng**, then press Enter. Open the review and compare the two time estimates. Now search for **Balatro**, add it, and use **Select → Collect** to create **Spring 23**. Open that collection and remove Balatro. It stays in **All games**. Removing it from All games removes it everywhere.

The 12 starter games demonstrate the layout. **Settings → Clear sample games** removes those titles across all collections, so clear them before organizing your own copies. **Export backup** saves a JSON file, a text format the app can read back. Import replaces the current library after confirmation. Your library lives in localStorage, a browser's persistent storage for a site. Changing browser, device or site address gives you a separate library. Other projects on the same GitHub Pages origin can access that storage. Keep sensitive information out of collection names.

## Learn T3 Code by changing one feature

T3 Code is the workspace where you can discuss a change, edit files, run commands and review the result. GameShelf itself runs in a browser. Try these prompts in order. Each one gives you a chance to inspect the result before going further.

### 1. Trace a feature in this thread

A thread keeps the conversation and the decisions behind a task together. Continue here when a change depends on earlier work. Start a separate thread for an unrelated question.

> Trace what happens when I type elden rng and press Enter. Link the relevant lines and explain them without changing files.

Open the file links in the reply. Start with [index.html](index.html), the page structure. Then look at [main.js](main.js), which handles interactions, and [style.css](style.css), which controls layout and appearance. Fuse.js ranks names by similarity. Its threshold trades off tolerance for typos against unrelated matches.

### 2. Plan a small change

A plan breaks an idea into concrete steps and defines how to tell when it works. This is useful when a feature affects multiple places.

> Plan a longest 100% first sort. Explain how missing times should behave. Wait before editing.

A useful acceptance check is that Hollow Knight appears before God of War and a manual game with no estimate comes last.

### 3. Isolate the experiment

A Git repository stores files and their history. A commit records a checkpoint. A branch lets you add checkpoints without changing main, the version published here. A worktree is another folder for a branch, useful when two T3 threads need to edit files independently. Two ordinary threads can still share files.

> Create a feature branch for the new sort, implement it, and add a test. Leave the changes uncommitted so I can review them.

For a parallel experiment, ask T3 to open a new thread in a separate worktree based on main. Commit any changes you want it to inherit first.

### 4. Use the terminal and preview

The terminal runs commands in your project folder. On a fresh checkout use Node.js 24 or newer and run `npm ci` once. It installs the exact dependency versions recorded in the lockfile. Run `npm run dev` to start Vite, a local server that updates the page as you edit. Open the URL it prints. Stop it with Ctrl+C.

> Run the development server and open it in T3's browser. Show me the new sort at desktop and phone widths.

The local and published sites have different storage. Use sample data for the experiment.

### 5. Review and test

A diff shows added and removed lines. Review the source first. The docs directory contains generated files, so changes there are harder to read. Tests replay interactions and check expected outcomes to catch regressions.

> Show me the source diff, explain each change, then run npm test and describe what it did and didn't verify.

`npm test` builds the site and runs [the interaction test](shelf.test.mjs) in jsdom, a simulated browser with a stand-in for native dialogs. It checks behavior. Use the browser for layout, keyboard focus and external links.

### 6. Publish deliberately

A push copies commits to GitHub. A pull request collects a branch's changes for review before merging them into main. GitHub Pages publishes the contents of docs on main. It serves prebuilt files, so there is no application server or shared user database.

> Run npm test, include the rebuilt docs, commit the change, push my feature branch and open a pull request. Explain the diff before merging.

After review, ask T3 to merge and verify the published sort. For a regression, a revert creates a new commit that undoes an earlier one while preserving history.

## Data and limitations

[Catalog](public/games.json) is a static snapshot. Community story and completion estimates in hours come from the [HowLongToBeat dataset](https://github.com/johagan94/hltb-dataset-plugin/tree/main/dataset). Game pages link to the underlying entries. Title matching can mix editions. Some games lack times, art, dates or scores. Times round to the nearest half hour on cards. The total uses unrounded known story times.

Selected games include Steam metadata, cover art loaded from Steam, Metacritic scores and publisher-selected critic ratings from Steam store pages. Eight starter titles have direct IGN videos and short editorial pros and cons. Other review links explicitly open searches or external reviews. These notes are editorial impressions, not automated analysis of player reviews. The catalog does not refresh automatically. Manual entries are title-only.

Edit source files and run `npm test` to regenerate docs before publishing. Keep game IDs stable so saved libraries continue to work. Game art and names belong to their respective owners.

## Continuous integration

[GameShelf CI](.github/workflows/ci.yml) runs on pull requests targeting main and pushes to main. Each run uses a fresh Linux environment to install locked dependencies, build the site, exercise library interactions and check that the committed Pages files match the build. Playwright then opens the production build in Chromium and checks the rendered theme colors. This catches problems that a simulated browser can miss.

To reproduce locally, run `npm ci`, then `npm test`. Install the test browser once with `npx playwright install chromium` and run `npm run test:browser`. If you already have Chrome installed, you can use `PLAYWRIGHT_CHANNEL=chrome npm run test:browser` on macOS or Linux instead.

In the PR's **Checks** tab, expand the first failed step to see its output. If the Pages files are stale, rebuild and include the updated docs directory in your next commit. Pushing to the PR branch starts a new run. CI only checks the changes. GitHub Pages publishes separately from main.
