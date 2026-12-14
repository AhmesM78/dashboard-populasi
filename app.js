"use strict";

const million = 1_000_000;
const integer = new Intl.NumberFormat("id-ID");
const decimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const percent = new Intl.NumberFormat("id-ID", { style: "percent", maximumFractionDigits: 1, minimumFractionDigits: 1 });
const signedPercent = new Intl.NumberFormat("id-ID", { style: "percent", maximumFractionDigits: 2, minimumFractionDigits: 2, signDisplay: "exceptZero" });
const ink = "#24364e";
const muted = "#52617a";
const grid = "#e5ecf4";
const palette = ["#0b827c", "#395cb1", "#a75a16", "#794ca3", "#b44e66", "#829bb0"];

const byId = (id) => document.getElementById(id);
const yearField = byId("year");
const add = (a, b) => a + b;
const asMillions = (people) => `${decimal.format(people / million)} juta`;

function chartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: { legend: { display: false } },
  };
}

function populationTooltip(context) {
  return `${integer.format(context.raw)} jiwa`;
}

function createCharts(years, totals, selectedYearIndex) {
  const bars = new Chart(byId("country-chart"), {
    type: "bar",
    data: { labels: [], datasets: [{ data: [], borderRadius: 5, borderSkipped: false, maxBarThickness: 17 }] },
    options: {
      ...chartOptions(),
      indexAxis: "y",
      scales: {
        x: { min: 0, suggestedMax: 300 * million, ticks: { color: muted, maxTicksLimit: 4, callback: (value) => integer.format(value / million) }, grid: { color: grid }, border: { display: false } },
        y: { ticks: { color: ink, autoSkip: false, font: { size: 12 } }, grid: { display: false }, border: { display: false } },
      },
      plugins: { ...chartOptions().plugins, tooltip: { callbacks: { label: populationTooltip } } },
    },
  });

  const pie = new Chart(byId("share-chart"), {
    type: "pie",
    data: { labels: [], datasets: [{ data: [], backgroundColor: palette, borderColor: "#ffffff", borderWidth: 2 }] },
    options: {
      ...chartOptions(),
      plugins: {
        ...chartOptions().plugins,
        tooltip: { callbacks: { label: (context) => {
          const total = context.dataset.data.reduce(add, 0);
          return `${populationTooltip(context)} · ${percent.format(context.raw / total)}`;
        } } },
      },
    },
  });

  const trend = new Chart(byId("trend-chart"), {
    type: "line",
    data: { labels: years, datasets: [{
      data: totals,
      borderColor: palette[0],
      backgroundColor: "#0b827c22",
      fill: true,
      tension: 0.18,
      borderWidth: 2.5,
      pointBackgroundColor: palette[0],
      pointBorderColor: "#ffffff",
      pointBorderWidth: 2,
      pointHitRadius: 10,
      pointRadius: (context) => context.dataIndex === selectedYearIndex() ? 6 : 0,
      pointHoverRadius: 6,
    }] },
    options: {
      ...chartOptions(),
      interaction: { mode: "nearest", axis: "x", intersect: false },
      scales: {
        x: { ticks: { color: muted, maxTicksLimit: 8, maxRotation: 0 }, grid: { display: false }, border: { display: false } },
        y: { ticks: { color: muted, maxTicksLimit: 5, callback: (value) => integer.format(value / million) }, grid: { color: grid }, border: { display: false } },
      },
      plugins: { ...chartOptions().plugins, tooltip: { callbacks: { label: populationTooltip } } },
    },
  });
  return { bars, pie, trend };
}

function populateLegend(groups, total) {
  byId("share-legend").replaceChildren(...groups.map(({ name, people }, index) => {
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    const label = document.createElement("span");
    const share = document.createElement("strong");
    swatch.className = "swatch";
    swatch.style.backgroundColor = palette[index];
    swatch.setAttribute("aria-hidden", "true");
    label.textContent = name;
    share.textContent = percent.format(people / total);
    item.append(swatch, label, share);
    return item;
  }));
}

function populateTable(ranked, total, year) {
  byId("data-caption").textContent = `Estimasi jumlah penduduk pada ${year}`;
  byId("population-rows").replaceChildren(...ranked.map(({ name, people }) => {
    const row = document.createElement("tr");
    const country = document.createElement("th");
    country.scope = "row";
    country.textContent = name;
    row.append(country);
    row.insertCell().textContent = integer.format(people);
    row.insertCell().textContent = percent.format(people / total);
    return row;
  }));
}

function renderYear(dataset, index, totals, charts) {
  const { year, populations } = dataset.series[index];
  const ranked = Object.entries(populations)
    .map(([id, people]) => ({ name: dataset.countries[id], people }))
    .sort((a, b) => b.people - a.people);
  const total = totals[index];
  const largest = ranked[0];
  const groups = ranked.slice(0, 5);
  groups.push({ name: "Lainnya", people: ranked.slice(5).map(({ people }) => people).reduce(add, 0) });

  document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = year; });
  byId("total").textContent = asMillions(total);
  byId("growth").textContent = index === 0 ? "—" : signedPercent.format(total / totals[index - 1] - 1);
  byId("growth-context").textContent = index === 0 ? "Awal seri data" : `Dibanding ${dataset.series[index - 1].year}`;
  byId("largest").textContent = largest.name;
  byId("largest-value").textContent = `${asMillions(largest.people)} jiwa`;
  byId("ranking-note").textContent = `${largest.name} menempati urutan pertama dengan ${asMillions(largest.people)} jiwa.`;
  byId("share-note").textContent = `Lainnya mencakup ${ranked.length - 5} negara di luar lima populasi terbesar.`;
  byId("trend-note").textContent = `${year} ditandai pada garis. Total kawasan pada tahun itu ${asMillions(total)} jiwa.`;

  charts.bars.data.labels = ranked.map(({ name }) => name);
  charts.bars.data.datasets[0].data = ranked.map(({ people }) => people);
  charts.bars.data.datasets[0].backgroundColor = ranked.map((_, rank) => rank === 0 ? palette[0] : "#83a9c8");
  charts.pie.data.labels = groups.map(({ name }) => name);
  charts.pie.data.datasets[0].data = groups.map(({ people }) => people);
  Object.values(charts).forEach((chart) => chart.update("none"));

  populateLegend(groups, total);
  populateTable(ranked, total, year);
}

async function initialize() {
  try {
    if (typeof Chart === "undefined") throw new Error("Chart.js tidak dapat dimuat dari CDN.");
    const response = await fetch("data/population.json");
    if (!response.ok) throw new Error(`Data tidak dapat dimuat (HTTP ${response.status}).`);
    const dataset = await response.json();
    const years = dataset.series.map(({ year }) => year);
    const totals = dataset.series.map(({ populations }) => Object.values(populations).reduce(add, 0));
    let yearIndex = years.length - 1;

    yearField.replaceChildren(...years.map((year) => new Option(year, year)).reverse());
    yearField.value = years[yearIndex];
    byId("dashboard").hidden = false;
    const charts = createCharts(years, totals, () => yearIndex);
    renderYear(dataset, yearIndex, totals, charts);
    yearField.addEventListener("change", () => {
      yearIndex = years.indexOf(Number(yearField.value));
      renderYear(dataset, yearIndex, totals, charts);
    });
    yearField.disabled = false;
    byId("status").hidden = true;
  } catch (error) {
    byId("dashboard").hidden = true;
    byId("status").textContent = error.message;
    console.error(error);
  }
}

initialize();
