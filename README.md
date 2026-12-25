# Books by Vakya: the website

The finished website for vakya.site. Plain HTML, CSS and JavaScript: nothing to install, nothing to build, no keys, no database.

## Put it on vakya.site

Use the Vercel project that vakya.site already has. Then the domain stays as it is, and the old website stays in Vercel in case you want it back.

### Way 1: vakya.site is deployed from a GitHub repository

Open a terminal in the folder of the **old** website and run these three lines. Use PowerShell, Git Bash or the Mac Terminal. The old Windows Command Prompt does not understand the third line.

```
git fetch origin
git fetch https://github.com/atharvagrawal28/books-by-vakya-website.git main
git push origin "+$(git commit-tree 'FETCH_HEAD^{tree}' -p origin/main -m 'New website: Books by Vakya'):refs/heads/new-website"
```

They put the new website on a branch of its own, called `new-website`. The files on your computer, your main branch and vakya.site do not change yet. (Is your main branch called `master`? Then write `origin/master`.)

1. On the GitHub page of the old repository, press **Compare & pull request**, then **Create pull request**. Vercel adds a preview link to it.
2. Open the preview and look around.
3. Press **Merge**. When Vercel says Ready, vakya.site is the new website.

Use this way only if the old repository holds nothing but the website. If there is more in it, take Way 2.

### Way 2: without the old repository

On this page press **Code**, then **Download ZIP**. Unpack it, open a terminal in that folder and run:

```
npx vercel@latest link
npx vercel@latest
npx vercel@latest --prod
```

1. The first line may ask you to log in. Then it asks for the team and the project. Choose the project that vakya.site already uses, **not** "Create a new project".
2. The second line gives you a preview address. Open it and look around.
3. The third line puts it on vakya.site.

If the old repository is still connected to that project, disconnect it afterwards: Vercel, the project, **Settings**, **Git**. Otherwise the next push there brings the old website back.

### One thing that does not work

Importing this repository into Vercel. It belongs to Atharv's GitHub account, and Vercel lets only the owner connect a personal repository. The two ways above do not need it.

### Is the live website exactly this one?

```
node tests/live.check.mjs
```

It compares every file on www.vakya.site with the files here and says "The same", or names what is different. It only reads.

### If something looks wrong

| What you see | What to do |
|---|---|
| Vercel says the Root Directory does not exist | Vercel, the project, **Settings**, **Build and Deployment**, **Root Directory**: leave it empty and save. Then deploy again. All other settings come from `vercel.json`. |
| Vercel blocks it because of the commit author | The commit has to be yours. The three lines above make it yours. |
| Git says "Repository not found", or asks for a password | Accept the invitation to this repository first, and sign in to Git as vivekhashtag. If you use SSH, write `git@github.com:atharvagrawal28/books-by-vakya-website.git` in the second line. |
| Git says "src refspec does not match any" | You are in the old Windows Command Prompt. Nothing has changed. Run the three lines again in PowerShell. |
| PowerShell says that running scripts is disabled | Write `npx.cmd` instead of `npx`. |
| The preview asks for a login | That is normal. Only you and your team see previews. vakya.site itself is open to everyone. |
| The form says "It did not go through" on the preview | In Formspree, open the form, then **Settings**. If "Restrict to Domain" is filled in, the preview address is not allowed. On vakya.site it works. |
| You want the old website back | Vercel, the project, **Overview**, **Production Deployment**, **Instant Rollback**. On the free plan this goes back one step only, so do it before you deploy anything else. Afterwards, new versions do not go live by themselves until you press **Manage** in the same place. |

## Where the demo requests go

The form on the website uses the Formspree form of the old website, so requests go to the address saved there. They should go to hello@vakya.site:

1. In Formspree, open **Account** and add the email hello@vakya.site. Press the link in the mail that arrives there.
2. Open the form, then **Workflow**. Next to Email, press the three dots, then **Settings**, and choose hello@vakya.site.
3. Send one test request from the live website.

## Please look at these once

1. **Security promises** on the page Proof and Security. The team must be able to keep every one of them.
2. **The words about the DPDP Act.** A lawyer should read them. We write "Built Around the DPDP Act", never "DPDP compliant".
3. **Privacy policy.** There is none yet, and the form asks for a name, an email and a phone number.
4. **"We write back within 24 hours."** The form promises this.
5. **Team page.** Everyone should be happy with their name and photo being public. In your photo a blazer was drawn over the shirt. The face is not changed.
6. **Two pictures of the product** on the page How It Works still show the earlier name, "Book AI".
7. **Due dates.** A strip with 48 due dates is ready but hidden until a CA has checked the dates. To show it, remove `hidden` from `id="ca-year"` in `public/index.html`, and the quick check in `tests/site.test.mjs` that watches it.
8. **iPhone.** The website was tested in Chrome. Please open it once on an iPhone.

## Change something

| What | Where |
|---|---|
| The words | `public/index.html` |
| The words inside the moving pictures | `public/js/`: `pictures.js`, `scene-book.js`, `scene-thread.js` |
| The words under the two product pictures | `public/js/wires.js` |
| The colours | the top of `public/css/site.css`: first the dark theme, then the light one |
| Photos, product pictures, films | `public/assets/`. Keep the file name and the size. |
| Where the form sends its requests | `action` of the form in `public/index.html` |
| Old addresses, how long pictures are kept | `vercel.json` |

Change it here and not in the old repository. The three lines at the top always bring over exactly what is here, so a change made only there would be lost. To put a change live, run them again.

A visitor's browser keeps photos and films for up to a day. If a new one must show at once, give the file a new name.

## Look at it on your computer

```
node tools/serve.mjs
```

Then open http://localhost:8130. You can also double-click `public/index.html`, but then the form may not send. The commands need Node 20 or newer.

| Command | What it does |
|---|---|
| `node --test` | Quick checks after a change: files, links, words, form, due dates. Nothing to install. |
| `node tests/browser.check.mjs` | Opens every page in Chrome, on a laptop and a phone size. First run `npm install --no-save puppeteer-core` once. It never sends a real request. |
| `node tests/live.check.mjs` | Compares the live website with this folder. |
| `node tools/one-file.mjs` | Packs the whole website into one HTML file that you can send to someone. |
