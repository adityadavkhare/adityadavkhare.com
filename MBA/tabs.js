"use strict";

const tabList = document.getElementById("tabs");
const reader = document.getElementById("reader");
const fullPage = document.getElementById("full");
const notice = document.getElementById("notice");

async function loadResources() {
  const response = await fetch("/MBA/resources.json");
  if (!response.ok) throw new Error("Resource list unavailable");
  const entries = await response.json();
  const resources = new Map();
  for (const { id, label, path } of entries) {
    const url = new URL(path, location.origin);
    if (url.origin !== location.origin || !/^[a-z][a-z0-9-]*$/.test(id) || !label || resources.has(id)) continue;
    const tab = document.createElement("button");
    const panel = document.createElement("section");
    tab.type = "button";
    tab.id = "tab-" + id;
    tab.textContent = label;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "panel-" + id);
    panel.id = "panel-" + id;
    panel.className = "panel";
    panel.hidden = true;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    resources.set(id, { tab, panel, label, url });
  }
  if (!resources.size) throw new Error("No study resources");

  const ids = Array.from(resources.keys());
  function showFromUrl() {
    const requested = location.hash.slice(1);
    const activeId = resources.has(requested) ? requested : ids[0];
    for (const [id, { tab, panel }] of resources) {
      const selected = id === activeId;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
    }
    const { panel, label, url } = resources.get(activeId);
    if (!panel.firstElementChild) {
      const frame = document.createElement("iframe");
      frame.title = label + " study material";
      frame.src = url.href;
      panel.append(frame);
    }
    fullPage.href = url.href;
    fullPage.setAttribute("aria-label", "Open " + label + " as a full page");
    document.title = label + " · MBA · Aditya Davkhare";
  }

  function activate(id) {
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    showFromUrl();
  }

  for (const [id, { tab, panel }] of resources) {
    tabList.append(tab);
    reader.append(panel);
    tab.addEventListener("click", () => activate(id));
    tab.addEventListener("keydown", event => {
      const index = ids.indexOf(id);
      const destinations = {
        ArrowLeft: (index - 1 + ids.length) % ids.length,
        ArrowRight: (index + 1) % ids.length,
        Home: 0,
        End: ids.length - 1
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const next = ids[destinations[event.key]];
      activate(next);
      resources.get(next).tab.focus();
    });
  }
  window.addEventListener("hashchange", showFromUrl);
  window.addEventListener("popstate", showFromUrl);
  showFromUrl();
  fullPage.hidden = false;
  notice.hidden = true;
}

loadResources().catch(() => {
  notice.prepend("Open a guide directly. ");
});
