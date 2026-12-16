# Dashboard starter

A one-page sales dashboard built with HTML, CSS, JavaScript and [Chart.js](https://www.chartjs.org/).
It reads its data from a CSV file and shows 3 KPI cards and 2 charts.
Use it as the starting point for your own dashboard.

```
dashboard-starter/
├── index.html      the page: header, KPI cards, chart areas
├── style.css       colors, layout, light and dark mode
├── script.js       loads the CSV, calculates totals, draws the charts
├── data/
│   └── orders.csv  the dataset (one row per order line)
├── info.json       your name and dashboard details (required for class submission)
└── README.md       this guide
```

---

## Part 1: Run it on your computer

You need two free tools:

- **[VS Code](https://code.visualstudio.com/)**, a code editor
- **Live Server**, a VS Code extension. In VS Code, open the Extensions panel (`Ctrl+Shift+X`, or `Cmd+Shift+X` on a Mac), search for **Live Server** by Ritwick Dey, and click **Install**.

Then:

1. In VS Code, choose **File → Open Folder** and open the `dashboard-starter` folder.
2. Right-click `index.html` and choose **Open with Live Server**.
3. Your browser opens the dashboard at an address like `http://127.0.0.1:5500`.
4. Edit a file and save it. The browser reloads by itself.

> **Why not just double-click `index.html`?** The page loads `data/orders.csv` with `fetch()`, and browsers block
> `fetch()` for files opened directly from your disk. The charts stay empty and the page shows a red message.
> Live Server fixes this by running a small web server on your computer. GitHub Pages is a web server too,
> so the problem does not happen online.

---

## Part 2: Put it on GitHub

### Step 1: Create a GitHub account
Sign up at [github.com](https://github.com) if you don't have an account yet. Your username becomes part of your dashboard's web address.

### Step 2: Create a repository
1. Click **+** (top right) → **New repository**.
2. Give it a name, for example `sales-dashboard`.
3. Choose **Public**. GitHub Pages is free only for public repositories.
4. Click **Create repository**.

### Step 3: Upload your files
Pick **one** of these options.

**Option A: In the browser (easiest)**
1. On your new repository's page, click **uploading an existing file**.
2. Open the `dashboard-starter` folder on your computer, select **everything inside it** (`index.html`, `style.css`, `script.js`, `README.md` and the `data` folder), and drag it onto the page.
3. Click **Commit changes**.

Drag the files *inside* the folder, not the folder itself. `index.html` must be at the top level of the repository, not inside `dashboard-starter/`.

**Option B: GitHub Desktop**
Install [GitHub Desktop](https://desktop.github.com/), choose **File → Add local repository**, pick your folder, then **Publish repository**. After each later change: write a short summary, click **Commit**, then **Push origin**.

**Option C: Command line (if you know git)**
```bash
cd dashboard-starter
git init
git add .
git commit -m "First version of my dashboard"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/sales-dashboard.git
git push -u origin main
```

### Step 4: Turn on GitHub Pages
1. In your repository, go to **Settings → Pages** (in the left menu).
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. Under **Branch**, choose **main** and **/ (root)**, then click **Save**.
4. Wait 1–2 minutes and refresh the page. Your link appears at the top:
   `https://YOUR-USERNAME.github.io/sales-dashboard/`

After each new commit, the site updates by itself within a minute or two.

---

## Submitting to the class repository

Your dashboard is submitted as a **pull request** to the class repository. An automatic check runs on every pull request and fails unless all of these are true:

1. **Every file is inside `dashboards/<your-folder>/`.** Don't change anything else in the repository.
2. **You change only one folder: your own.** Name it after yourself, in lowercase with hyphens, for example `dashboards/jane-doe/`. Don't submit it as `dashboard-starter`.
3. **Your folder contains `index.html`** at its top level.
4. **Your folder contains `info.json`**, and it is valid JSON. Fill in your own details:
   ```json
   {
     "name": "Jane Doe",
     "title": "Orders dashboard",
     "description": "Sales, profit and order KPIs with monthly sales and sales by category.",
     "data_source": "data/orders.csv"
   }
   ```
   Valid JSON means double quotes around every name and text value, commas between items, and **no comma after the last item**. If you're unsure, paste the file into [jsonlint.com](https://jsonlint.com) to check it.

When the check passes, the pull request shows a green ✓. If it fails, click **Details** next to the red ✗ to see the error message. Fix the problem, then commit to the same branch: the check reruns by itself.

---

## Part 3: Make it your own

### Use your own dataset
1. Put your CSV file in the `data` folder.
2. In `script.js`, change `DATA_FILE` to your file name.
3. In `loadData()`, change the column names (`row['Order Date']`, `row['Sales']`, …) to match your CSV's header row **exactly**, including spaces and capital letters.
4. If your dates are not written as month/day/year, change `parseDate()`.

### Add a KPI card
1. In `index.html`, copy one `<div class="card kpi">…</div>` block and give its value a new `id`, for example `kpi-quantity`.
2. In `style.css`, change `repeat(3, 1fr)` in `.kpis` to the new number of cards.
3. In `script.js`, calculate the number in `summarize()` and display it in `renderKpis()`:
   ```js
   document.getElementById('kpi-quantity').textContent = count.format(s.quantity);
   ```

### Add a chart
1. In `index.html`, copy one chart `<div class="card">…</div>` block and give its `<canvas>` a new `id`.
2. In `script.js`, write a new function modeled on `renderCategoryChart()`. Group the data the way you need in `summarize()`, for example by `region` or `segment`.
3. Add your function to the list in `renderCharts()`.
4. Browse the [Chart.js samples](https://www.chartjs.org/docs/latest/samples/) for other chart types: doughnut, scatter, stacked bar and more. Usually you change `type: 'bar'` and adjust the data.

### Chart tips
- **One measure per axis.** Don't put two different measures (like sales and quantity) on two y-axes in one chart. Make two charts instead.
- **Pick the chart for the question.** Use a line for change over time and a bar to compare categories. Use a single big number when one value is the answer.
- **Start bar charts at zero.** Otherwise small differences look huge.
- **Don't rely on color alone.** Add labels, a legend, or a data table so everyone can read the chart.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Red message: "The data could not load" on your computer | Open the page with Live Server (Part 1), not by double-clicking. |
| Works on your computer but not on GitHub Pages | File names on GitHub are **case-sensitive**: `Orders.csv` and `orders.csv` are different files. Make the name in `script.js` match exactly. |
| GitHub Pages link shows "404" | Wait 2 minutes. Check that `index.html` is at the top level of the repo, and that Pages is set to the `main` branch and `/ (root)`. |
| Charts are empty, or a number shows `NaN` | A column name in `loadData()` doesn't match your CSV header. Press `F12` and open the **Console** tab to see the error. |
| Your changes don't show online | Make sure you committed **and** pushed (or uploaded) the changed files. Then hard-refresh the page with `Ctrl+Shift+R` (`Cmd+Shift+R` on a Mac). |
| Pull request check fails: "Missing dashboards/…/info.json" or "…/index.html" | Add the missing file to the top level of your folder (see *Submitting to the class repository*). |
| Pull request check fails: "info.json is not valid JSON" | Look for a missing comma, a comma after the last item, or single quotes instead of double quotes. Check the file at [jsonlint.com](https://jsonlint.com). |
| Pull request check fails: "Only add files inside dashboards/…" or "Change only one folder" | Your pull request changes files outside your own folder. Remove those changes, or start a new branch with only your folder. |
| GitHub rejects your data file | Files over 100 MB are not allowed. Delete the columns or rows you don't use. |

---

## Before you publish

- **Your repository is public.** Anyone can see your files, including the data. Never upload real personal information such as customer names, emails or student records, or anything you were asked to keep private.
- **Credit your data source** here in the README: where the data came from and what each row means.
- **Add a screenshot** of your dashboard to this README so visitors can see it at a glance.

## Libraries used

- [Chart.js 4.4.1](https://www.chartjs.org/docs/4.4.1/), which draws the charts
- [Papa Parse 5.4.1](https://www.papaparse.com/), which reads the CSV file

Both load from the jsDelivr CDN in `index.html`. The version numbers are pinned so a future update can't break your dashboard.
