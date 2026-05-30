const searchEngines = [
  { name: "百度", url: "https://www.baidu.com/s?wd=", placeholder: "百度一下，你就知道" },
  { name: "必应", url: "https://cn.bing.com/search?q=", placeholder: "微软 Bing 搜索" },
  { name: "谷歌", url: "https://www.google.com/search?q=", placeholder: "Google 搜索" },
  { name: "知乎", url: "https://www.zhihu.com/search?type=content&q=", placeholder: "知乎搜索" },
  { name: "淘宝", url: "https://s.taobao.com/search?q=", placeholder: "淘宝搜索" },
  { name: "GitHub", url: "https://github.com/search?q=", placeholder: "GitHub 搜索" }
];

const nav = document.querySelector("#categoryNav");
const content = document.querySelector("#content");
const stats = document.querySelector("#stats");
const filterInput = document.querySelector("#filterInput");
const searchInput = document.querySelector("#searchInput");
const searchTabs = document.querySelector("#searchTabs");
const webSearch = document.querySelector("#webSearch");
const menuButton = document.querySelector("#menuButton");

let sections = [];
let currentEngine = searchEngines[0];

function faviconFor(url) {
  try {
    const parsed = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=64`;
  } catch {
    return "";
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function cardHtml(card) {
  const icon = faviconFor(card.url);
  const host = (() => {
    try {
      return new URL(card.url).hostname.replace(/^www\./, "");
    } catch {
      return card.url;
    }
  })();

  return `
    <a class="card" href="${escapeHtml(card.url)}" target="_blank" rel="noreferrer">
      <img class="favicon" src="${icon}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
      <span>
        <strong class="card-title">${escapeHtml(card.title)}</strong>
        <p class="card-desc">${escapeHtml(card.desc || card.url)}</p>
        <span class="card-url">${escapeHtml(host)}</span>
      </span>
    </a>
  `;
}

function renderNavigation() {
  nav.innerHTML = sections
    .map(section => `<a href="#${section.id}">${escapeHtml(section.title)}</a>`)
    .join("");
}

function renderSearchTabs() {
  searchTabs.innerHTML = searchEngines
    .map((engine, index) => `<button type="button" data-index="${index}" class="${index === 0 ? "active" : ""}">${engine.name}</button>`)
    .join("");
}

function renderSections(query = "") {
  const needle = query.trim().toLowerCase();
  let shown = 0;
  let matchedSections = 0;

  const html = sections.map(section => {
    const cards = section.cards.filter(card => {
      const text = `${card.title} ${card.desc} ${card.url}`.toLowerCase();
      return !needle || text.includes(needle);
    });
    if (!cards.length) return "";
    shown += cards.length;
    matchedSections += 1;
    return `
      <section class="section" id="${section.id}">
        <div class="section-header">
          <span class="tag"></span>
          <h2>${escapeHtml(section.title)}</h2>
          <span class="count">${cards.length} 个资源</span>
        </div>
        <div class="grid">${cards.map(cardHtml).join("")}</div>
      </section>
    `;
  }).join("");

  content.innerHTML = html || `<div class="empty">没有找到匹配的资源。</div>`;
  stats.textContent = `${matchedSections} 个分类 / ${shown} 个资源`;
}

function bindEvents() {
  filterInput.addEventListener("input", event => {
    renderSections(event.target.value);
  });

  searchTabs.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    currentEngine = searchEngines[Number(button.dataset.index)];
    searchInput.placeholder = currentEngine.placeholder;
    searchTabs.querySelectorAll("button").forEach(item => item.classList.toggle("active", item === button));
  });

  webSearch.addEventListener("submit", event => {
    event.preventDefault();
    const query = searchInput.value.trim();
    if (!query) {
      searchInput.focus();
      return;
    }
    window.open(`${currentEngine.url}${encodeURIComponent(query)}`, "_blank", "noreferrer");
  });

  menuButton.addEventListener("click", () => {
    document.body.classList.toggle("nav-open");
  });

  nav.addEventListener("click", () => {
    document.body.classList.remove("nav-open");
  });
}

async function init() {
  const response = await fetch("./resources.json");
  sections = await response.json();
  renderNavigation();
  renderSearchTabs();
  renderSections();
  bindEvents();
}

init().catch(error => {
  console.error(error);
  content.innerHTML = `<div class="empty">资源数据加载失败，请确认 resources.json 存在。</div>`;
});
