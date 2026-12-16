// =====================================================================
// Orders dashboard
// 1. Load the CSV file   2. Calculate totals   3. Fill in KPIs, tables, charts
// =====================================================================

const DATA_FILE = 'data/orders.csv';

// ---------- Number formatting helpers ----------
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const usdCompact = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 });
const count = new Intl.NumberFormat('en-US');

// Short axis labels: 50000 -> "$50K", 1000000 -> "$1M"
function axisLabel(value) {
  if (value >= 1e6) return '$' + value / 1e6 + 'M';
  if (value >= 1000) return '$' + value / 1000 + 'K';
  return '$' + value;
}

// Read a color variable from style.css, e.g. cssColor('--accent')
function cssColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// "1/3/2021" (month/day/year, as in the CSV) -> a JavaScript Date
function parseDate(text) {
  const [month, day, year] = text.split('/').map(Number);
  return new Date(year, month - 1, day);
}

// A Date -> "2021-01", used to group rows by month
function monthKey(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

// "2021-01" -> "Jan 2021"
function monthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

// ---------- 1. Load the data ----------
async function loadData() {
  const response = await fetch(DATA_FILE);
  if (!response.ok) throw new Error(`Could not load ${DATA_FILE} (HTTP ${response.status})`);
  const csvText = await response.text();

  // Papa Parse turns the CSV text into one object per row, using the header row as keys.
  const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });

  // Convert the text columns we use into numbers and dates.
  return parsed.data.map(row => ({
    orderId: row['Order ID'],
    orderDate: parseDate(row['Order Date']),
    category: row['Category'],
    region: row['Region'],
    segment: row['Segment'],
    sales: Number(row['Sales']),
    profit: Number(row['Profit']),
    quantity: Number(row['Quantity']),
  }));
}

// ---------- 2. Calculate summaries ----------
function summarize(rows) {
  const s = {
    sales: 0,
    profit: 0,
    orderIds: new Set(),            // a Set keeps each order ID only once
    byMonth: {},                    // { "2021-01": 12345.67, ... }
    byCategory: {},                 // { "Furniture": { sales, profit }, ... }
    byYear: {},                     // { "2021": { sales, profit, orderIds }, ... }
    firstDate: rows[0].orderDate,
    lastDate: rows[0].orderDate,
  };

  for (const row of rows) {
    s.sales += row.sales;
    s.profit += row.profit;
    s.orderIds.add(row.orderId);

    const month = monthKey(row.orderDate);
    s.byMonth[month] = (s.byMonth[month] || 0) + row.sales;

    s.byCategory[row.category] ??= { sales: 0, profit: 0 };
    s.byCategory[row.category].sales += row.sales;
    s.byCategory[row.category].profit += row.profit;

    const year = row.orderDate.getFullYear();
    s.byYear[year] ??= { sales: 0, profit: 0, orderIds: new Set() };
    s.byYear[year].sales += row.sales;
    s.byYear[year].profit += row.profit;
    s.byYear[year].orderIds.add(row.orderId);

    if (row.orderDate < s.firstDate) s.firstDate = row.orderDate;
    if (row.orderDate > s.lastDate) s.lastDate = row.orderDate;
  }
  return s;
}

// ---------- 3a. KPI cards ----------
// Builds text like "▲ +21.4% 2024 vs 2023", green if up and red if down.
function deltaHtml(current, previous, label) {
  if (!previous) return '';
  const change = current / previous - 1;
  const up = change >= 0;
  const percent = (up ? '+' : '−') + Math.abs(change * 100).toFixed(1) + '%';
  return `<span class="delta ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${percent}</span> ${label}`;
}

function renderKpis(s, rowCount) {
  const fmtDate = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  document.getElementById('period').textContent =
    `${count.format(rowCount)} order lines · ${fmtDate(s.firstDate)} – ${fmtDate(s.lastDate)}`;

  // Compare the latest year in the data with the year before it.
  const years = Object.keys(s.byYear).sort();
  const cur = s.byYear[years.at(-1)];
  const prev = s.byYear[years.at(-2)];
  const label = `${years.at(-1)} vs ${years.at(-2)}`;

  document.getElementById('kpi-sales').textContent = usdCompact.format(s.sales);
  document.getElementById('kpi-sales-sub').innerHTML = deltaHtml(cur.sales, prev?.sales, label);

  document.getElementById('kpi-profit').textContent = usdCompact.format(s.profit);
  document.getElementById('kpi-profit-sub').innerHTML =
    `${(s.profit / s.sales * 100).toFixed(1)}% margin · ` + deltaHtml(cur.profit, prev?.profit, label);

  document.getElementById('kpi-orders').textContent = count.format(s.orderIds.size);
  document.getElementById('kpi-orders-sub').innerHTML =
    `${usd.format(s.sales / s.orderIds.size)} avg order · ` + deltaHtml(cur.orderIds.size, prev?.orderIds.size, label);
}

// ---------- 3b. Data tables (the exact numbers behind each chart) ----------
// Builds table rows with textContent, so text from the CSV can never be run as HTML.
function fillTable(tableId, headers, rows) {
  const table = document.getElementById(tableId);
  table.replaceChildren();
  const addRow = (cells, tag) => {
    const tr = table.insertRow();
    for (const cell of cells) {
      const td = document.createElement(tag);
      td.textContent = cell;
      tr.appendChild(td);
    }
  };
  addRow(headers, 'th');
  rows.forEach(r => addRow(r, 'td'));
}

// ---------- 3c. Charts ----------
// Settings shared by every chart. Change them here to restyle all charts at once.
function baseChartOptions() {
  Chart.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  Chart.defaults.color = cssColor('--text-muted');
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },   // one series per chart, so the title says what it is
      tooltip: {
        backgroundColor: cssColor('--surface'),
        titleColor: cssColor('--text'),
        bodyColor: cssColor('--text'),
        borderColor: cssColor('--border'),
        borderWidth: 1,
        padding: 10,
        displayColors: false,
      },
    },
  };
}

function renderTrendChart(s) {
  const months = Object.keys(s.byMonth).sort();
  const base = baseChartOptions();

  fillTable('trend-table', ['Month', 'Sales'],
    months.map(m => [monthLabel(m), usd.format(s.byMonth[m])]));

  return new Chart(document.getElementById('trend-chart'), {
    type: 'line',
    data: {
      labels: months.map(monthLabel),
      datasets: [{
        label: 'Sales',
        data: months.map(m => s.byMonth[m]),
        borderColor: cssColor('--accent'),
        backgroundColor: cssColor('--accent-wash'),
        fill: true,
        borderWidth: 2,
        cubicInterpolationMode: 'monotone',   // smooth, but never overshoots the real values
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHitRadius: 12,
      }],
    },
    options: {
      ...base,
      interaction: { mode: 'index', intersect: false },   // hover anywhere above a month
      plugins: {
        ...base.plugins,
        tooltip: { ...base.plugins.tooltip, callbacks: { label: c => 'Sales ' + usd.format(c.parsed.y) } },
      },
      scales: {
        x: { grid: { display: false }, border: { color: cssColor('--axis') }, ticks: { maxRotation: 0, autoSkipPadding: 16 } },
        y: { beginAtZero: true, grid: { color: cssColor('--grid') }, border: { display: false }, ticks: { callback: axisLabel, maxTicksLimit: 6 } },
      },
    },
  });
}

function renderCategoryChart(s) {
  // Sort categories from largest to smallest sales.
  const categories = Object.entries(s.byCategory)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.sales - a.sales);
  const base = baseChartOptions();

  fillTable('category-table', ['Category', 'Sales', 'Profit', 'Margin'],
    categories.map(c => [c.name, usd.format(c.sales), usd.format(c.profit), (c.profit / c.sales * 100).toFixed(1) + '%']));

  // Small plugin: writes each bar's value just past the end of the bar.
  const valueLabels = {
    id: 'valueLabels',
    afterDatasetsDraw(chart) {
      const ctx = chart.ctx;
      ctx.save();
      ctx.fillStyle = cssColor('--text');
      ctx.font = '600 12px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textBaseline = 'middle';
      chart.getDatasetMeta(0).data.forEach((bar, i) => {
        ctx.fillText(usdCompact.format(categories[i].sales), bar.x + 6, bar.y);
      });
      ctx.restore();
    },
  };

  return new Chart(document.getElementById('category-chart'), {
    type: 'bar',
    data: {
      labels: categories.map(c => c.name),
      datasets: [{
        label: 'Sales',
        data: categories.map(c => c.sales),
        backgroundColor: cssColor('--accent'),
        maxBarThickness: 24,
        borderRadius: { topRight: 4, bottomRight: 4 },   // round only the end of the bar
        borderSkipped: false,
      }],
    },
    options: {
      ...base,
      indexAxis: 'y',                       // 'y' makes the bars horizontal
      layout: { padding: { right: 60 } },   // room for the value labels
      plugins: {
        ...base.plugins,
        tooltip: {
          ...base.plugins.tooltip,
          callbacks: {
            label: c => {
              const cat = categories[c.dataIndex];
              return [`Sales ${usd.format(cat.sales)}`, `Profit ${usd.format(cat.profit)} (${(cat.profit / cat.sales * 100).toFixed(1)}% margin)`];
            },
          },
        },
      },
      scales: {
        x: { beginAtZero: true, grid: { color: cssColor('--grid') }, border: { display: false }, ticks: { callback: axisLabel, maxTicksLimit: 5 } },
        y: { grid: { display: false }, border: { color: cssColor('--axis') }, ticks: { color: cssColor('--text') } },
      },
    },
    plugins: [valueLabels],
  });
}

// ---------- Start ----------
let charts = [];

function renderCharts(summary) {
  charts.forEach(c => c.destroy());   // remove old charts before drawing new ones
  charts = [renderTrendChart(summary), renderCategoryChart(summary)];
}

async function main() {
  try {
    const rows = await loadData();
    const summary = summarize(rows);
    renderKpis(summary, rows.length);
    renderCharts(summary);
    // Redraw the charts with dark or light colors when the computer's theme changes.
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => renderCharts(summary));
  } catch (err) {
    console.error(err);
    const box = document.getElementById('error');
    box.hidden = false;
    box.innerHTML = location.protocol === 'file:'
      ? '<strong>The data could not load.</strong> Browsers block <code>fetch()</code> when you open the file directly. ' +
        'Open the folder in VS Code and use <strong>Live Server</strong> instead (see README.md).'
      : '<strong>The data could not load.</strong> Check that <code>data/orders.csv</code> exists and that the file name matches exactly, including capital letters.';
    document.getElementById('period').textContent = '';
  }
}

main();
