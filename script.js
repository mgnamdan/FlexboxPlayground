/* ====== Tiny DOM helpers ====== */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

const container = $("#flexContainer");
const cssPreview = $("#cssPreview");
const axisOverlay = $("#axisOverlay");
const lessonText = $("#lessonText");
const clueList = $("#clueList");
const challengeList = $("#challengeList");
const copyStatus = $("#copyStatus");

const controls = {
  flexDirection: $("#flexDirection"),
  flexWrap: $("#flexWrap"),
  justifyContent: $("#justifyContent"),
  alignItems: $("#alignItems"),
  alignContent: $("#alignContent"),
  gap: $("#gap"),
  gapValue: $("#gapValue"),
  containerPadding: $("#containerPadding"),
  padValue: $("#padValue"),
  itemCount: $("#itemCount"),
  itemCountValue: $("#itemCountValue"),
  shuffle: $("#shuffle"),
  reset: $("#reset"),
  copyCss: $("#copyCss"),
  statDirection: $("#statDirection"),
  statWrap: $("#statWrap"),
  statItems: $("#statItems"),
};

const itemControls = {
  selectedItem: $("#selectedItem"),
  itemScope: $("#itemScope"),
  order: $("#order"),
  grow: $("#grow"),
  shrink: $("#shrink"),
  basis: $("#basis"),
  alignSelf: $("#alignSelf"),
  minWidth: $("#minWidth"),
  maxWidth: $("#maxWidth"),
};

const DEFAULTS = {
  container: {
    flexDirection: "row",
    flexWrap: "nowrap",
    justifyContent: "flex-start",
    alignItems: "center",
    alignContent: "stretch",
    gap: 12,
    padding: 16,
    itemCount: 8,
  },
  item: {
    order: 0,
    grow: 0,
    shrink: 1,
    basis: "auto",
    alignSelf: "auto",
    minWidth: 0,
    maxWidth: 0,
  },
};

const palette = [8, 28, 46, 138, 184, 222, 262, 316, 345, 94];

const presets = {
  starter: {
    label: "Starter Row",
    container: { ...DEFAULTS.container },
    itemTweaks: [],
  },
  center: {
    label: "Center Stage",
    container: {
      ...DEFAULTS.container,
      justifyContent: "center",
      alignItems: "center",
      gap: 20,
      itemCount: 5,
    },
    itemTweaks: [],
  },
  nav: {
    label: "Navbar Split",
    container: {
      ...DEFAULTS.container,
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
      padding: 22,
      itemCount: 6,
    },
    itemTweaks: [],
  },
  gallery: {
    label: "Wrapping Gallery",
    container: {
      ...DEFAULTS.container,
      flexWrap: "wrap",
      justifyContent: "center",
      alignItems: "stretch",
      alignContent: "space-around",
      gap: 18,
      itemCount: 14,
    },
    itemTweaks: [],
  },
  stack: {
    label: "Column Stack",
    container: {
      ...DEFAULTS.container,
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      gap: 14,
      itemCount: 6,
    },
    itemTweaks: [],
  },
};

const challenges = [
  {
    title: "Make a centered button row",
    body: "Items should sit in the middle of the container with equal breathing room.",
    preset: "center",
  },
  {
    title: "Build a wrapping card gallery",
    body: "Turn wrapping on, add gap, and let the cards form multiple rows.",
    preset: "gallery",
  },
  {
    title: "Split a navigation bar",
    body: "Use main-axis spacing so the first item and last items pull apart.",
    preset: "nav",
  },
];

let activePreset = "starter";

function createItem(index) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "item";
  el.dataset.index = index;
  el.style.setProperty("--h", palette[index % palette.length]);
  el.textContent = `Item ${index + 1}`;
  setItemStyles(el, { ...DEFAULTS.item });
  el.addEventListener("click", () => selectItem(index));
  return el;
}

function setItemStyles(el, styles) {
  const normalized = {
    ...DEFAULTS.item,
    ...styles,
    order: Number(styles.order ?? DEFAULTS.item.order),
    grow: Number(styles.grow ?? DEFAULTS.item.grow),
    shrink: Number(styles.shrink ?? DEFAULTS.item.shrink),
    minWidth: Number(styles.minWidth ?? DEFAULTS.item.minWidth),
    maxWidth: Number(styles.maxWidth ?? DEFAULTS.item.maxWidth),
    basis: String(styles.basis ?? DEFAULTS.item.basis).trim() || DEFAULTS.item.basis,
  };

  el.style.order = normalized.order;
  el.style.flexGrow = normalized.grow;
  el.style.flexShrink = normalized.shrink;
  el.style.flexBasis = normalized.basis;
  el.style.alignSelf = normalized.alignSelf;
  el.style.minWidth = normalized.minWidth ? `${normalized.minWidth}px` : "";
  el.style.maxWidth = normalized.maxWidth ? `${normalized.maxWidth}px` : "";

  Object.entries(normalized).forEach(([key, value]) => {
    el.dataset[key] = value;
  });
}

function mountItems(count) {
  const selectedIndex = Number(itemControls.selectedItem.value || 0);
  container.innerHTML = "";

  for (let i = 0; i < count; i += 1) {
    container.appendChild(createItem(i));
  }

  populateItemSelect();
  selectItem(Math.min(selectedIndex, count - 1), false);
}

function populateItemSelect() {
  itemControls.selectedItem.innerHTML = "";

  $$(".item", container).forEach((el, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `Item ${index + 1}`;
    itemControls.selectedItem.appendChild(option);
  });
}

function getSelectedItem() {
  const index = Number(itemControls.selectedItem.value || 0);
  return $$(".item", container)[index] || null;
}

function selectItem(index, shouldSync = true) {
  itemControls.selectedItem.value = index;

  $$(".item", container).forEach((el, itemIndex) => {
    const isSelected = itemIndex === index;
    el.classList.toggle("selected", isSelected);
    el.setAttribute("aria-pressed", String(isSelected));
  });

  if (shouldSync) {
    syncSelectedItemControls();
    updateCSSPreview();
  }
}

function syncContainerControls(values = DEFAULTS.container) {
  controls.flexDirection.value = values.flexDirection;
  controls.flexWrap.value = values.flexWrap;
  controls.justifyContent.value = values.justifyContent;
  controls.alignItems.value = values.alignItems;
  controls.alignContent.value = values.alignContent;
  controls.gap.value = values.gap;
  controls.containerPadding.value = values.padding;
  controls.itemCount.value = values.itemCount;
  updateRangeLabels();
}

function applyContainerStyles() {
  container.style.flexDirection = controls.flexDirection.value;
  container.style.flexWrap = controls.flexWrap.value;
  container.style.justifyContent = controls.justifyContent.value;
  container.style.alignItems = controls.alignItems.value;
  container.style.alignContent = controls.alignContent.value;
  container.style.gap = `${controls.gap.value}px`;
  container.style.padding = `${controls.containerPadding.value}px`;

  axisOverlay.className = `axis-overlay direction-${controls.flexDirection.value}`;
  updateRangeLabels();
  updateHeaderStats();
  updateTeachingText();
  updateActivePreset();
  updateCSSPreview();
}

function updateRangeLabels() {
  controls.gapValue.textContent = `${controls.gap.value}px`;
  controls.padValue.textContent = `${controls.containerPadding.value}px`;
  controls.itemCountValue.textContent = controls.itemCount.value;
}

function updateHeaderStats() {
  controls.statDirection.textContent = controls.flexDirection.value;
  controls.statWrap.textContent = controls.flexWrap.value;
  controls.statItems.textContent = controls.itemCount.value;
}

function syncSelectedItemControls() {
  const el = getSelectedItem();
  if (!el) return;

  itemControls.order.value = Number(el.dataset.order ?? DEFAULTS.item.order);
  itemControls.grow.value = Number(el.dataset.grow ?? DEFAULTS.item.grow);
  itemControls.shrink.value = Number(el.dataset.shrink ?? DEFAULTS.item.shrink);
  itemControls.basis.value = el.dataset.basis ?? DEFAULTS.item.basis;
  itemControls.alignSelf.value = el.dataset.alignSelf ?? DEFAULTS.item.alignSelf;
  itemControls.minWidth.value = Number(el.dataset.minWidth ?? DEFAULTS.item.minWidth);
  itemControls.maxWidth.value = Number(el.dataset.maxWidth ?? DEFAULTS.item.maxWidth);
}

function applySelectedItemStyles() {
  const targets = itemControls.itemScope.value === "all" ? $$(".item", container) : [getSelectedItem()].filter(Boolean);
  if (!targets.length) return;

  const styles = {
    order: itemControls.order.value,
    grow: itemControls.grow.value,
    shrink: itemControls.shrink.value,
    basis: itemControls.basis.value,
    alignSelf: itemControls.alignSelf.value,
    minWidth: itemControls.minWidth.value,
    maxWidth: itemControls.maxWidth.value,
  };

  targets.forEach((el) => setItemStyles(el, styles));

  activePreset = "";
  updateActivePreset();
  updateTeachingText();
  updateCSSPreview();
}

function applyPreset(name) {
  const preset = presets[name];
  if (!preset) return;

  activePreset = name;
  syncContainerControls(preset.container);
  mountItems(preset.container.itemCount);

  preset.itemTweaks.forEach((tweak) => {
    const item = $$(".item", container)[tweak.index];
    if (item) setItemStyles(item, tweak);
  });

  selectItem(0);
  applyContainerStyles();
}

function updateActivePreset() {
  $$(".preset-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.preset === activePreset);
  });
}

function updateTeachingText() {
  const direction = controls.flexDirection.value;
  const wrap = controls.flexWrap.value;
  const justify = controls.justifyContent.value;
  const align = controls.alignItems.value;
  const selected = getSelectedItem();
  const selectedName = selected ? selected.textContent : "the selected item";
  const appliesToAll = itemControls.itemScope.value === "all";
  const isColumn = direction.includes("column");

  lessonText.textContent = isColumn
    ? "Because the direction is a column, the main axis now runs top-to-bottom. That flips what justify-content and align-items feel like."
    : "Because the direction is a row, the main axis runs left-to-right. Justify-content moves items along that horizontal path.";

  const clues = [
    `flex-direction is ${direction}, so the main axis is ${isColumn ? "vertical" : "horizontal"}.`,
    `justify-content is ${justify}, which distributes items along the main axis.`,
    `align-items is ${align}, which positions every item on the cross axis.`,
    wrap === "nowrap"
      ? "flex-wrap is nowrap, so extra items try to stay on one line."
      : `flex-wrap is ${wrap}, so align-content can control how multiple lines are spaced.`,
    appliesToAll
      ? `Item controls are set to all items, so the next child-property change will affect every tile.`
      : `${selectedName} has order ${selected?.dataset.order ?? 0}, grow ${selected?.dataset.grow ?? 0}, and basis ${selected?.dataset.basis ?? "auto"}.`,
  ];

  clueList.innerHTML = clues.map((clue) => `<div class="clue">${clue}</div>`).join("");
}

function renderChallenges() {
  challengeList.innerHTML = challenges
    .map((challenge) => `
      <article class="challenge-card">
        <strong>${challenge.title}</strong>
        <p>${challenge.body}</p>
        <button type="button" data-challenge-preset="${challenge.preset}">Load Setup</button>
      </article>
    `)
    .join("");
}

function shuffleItems() {
  const names = $$(".item", container)
    .map((_, index) => `Item ${index + 1}`)
    .sort(() => Math.random() - 0.5);

  $$(".item", container).forEach((el, index) => {
    const hue = palette[Math.floor(Math.random() * palette.length)];
    el.style.setProperty("--h", hue);
    el.textContent = names[index];
  });

  activePreset = "";
  updateActivePreset();
  updateTeachingText();
}

function updateCSSPreview() {
  const s = getComputedStyle(container);
  const rules = [
    ["display", "flex"],
    ["flex-direction", s.flexDirection],
    ["flex-wrap", s.flexWrap],
    ["justify-content", s.justifyContent],
    ["align-items", s.alignItems],
    ["align-content", s.alignContent],
    ["gap", s.gap],
    ["padding", s.padding],
  ];

  const lines = [
    "/* Parent container */",
    ".flex-container {",
    ...rules.map(([property, value]) => `  ${property}: ${value};`),
    "}",
  ];

  const item = getSelectedItem();
  if (item) {
    const index = Number(itemControls.selectedItem.value) + 1;
    const selector = itemControls.itemScope.value === "all" ? ".item" : `.item:nth-child(${index})`;
    const comment = itemControls.itemScope.value === "all" ? "All children" : `Selected child: item ${index}`;
    const itemRules = [
      ["order", item.style.order],
      ["flex-grow", item.style.flexGrow],
      ["flex-shrink", item.style.flexShrink],
      ["flex-basis", item.style.flexBasis || "auto"],
      ["align-self", item.style.alignSelf || "auto"],
    ];

    if (item.style.minWidth) itemRules.push(["min-width", item.style.minWidth]);
    if (item.style.maxWidth) itemRules.push(["max-width", item.style.maxWidth]);

    lines.push("", `/* ${comment} */`, `${selector} {`);
    lines.push(...itemRules.map(([property, value]) => `  ${property}: ${value};`));
    lines.push("}");
  }

  cssPreview.textContent = lines.join("\n");
}

async function copyCss() {
  const text = cssPreview.textContent;

  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "CSS copied to clipboard.";
  } catch (error) {
    copyStatus.textContent = "Select the code block and copy it manually.";
  }

  window.setTimeout(() => {
    copyStatus.textContent = "";
  }, 2500);
}

function wireEvents() {
  ["change", "input"].forEach((eventName) => {
    ["flexDirection", "flexWrap", "justifyContent", "alignItems", "alignContent", "gap", "containerPadding"]
      .forEach((key) => controls[key].addEventListener(eventName, () => {
        activePreset = "";
        applyContainerStyles();
      }));

    ["order", "grow", "shrink", "basis", "alignSelf", "minWidth", "maxWidth"]
      .forEach((key) => itemControls[key].addEventListener(eventName, applySelectedItemStyles));
  });

  controls.itemCount.addEventListener("input", () => {
    activePreset = "";
    mountItems(Number(controls.itemCount.value));
    applyContainerStyles();
  });

  itemControls.selectedItem.addEventListener("change", () => {
    selectItem(Number(itemControls.selectedItem.value));
  });

  itemControls.itemScope.addEventListener("change", () => {
    updateTeachingText();
    updateCSSPreview();
  });

  controls.shuffle.addEventListener("click", shuffleItems);
  controls.reset.addEventListener("click", () => applyPreset("starter"));
  controls.copyCss.addEventListener("click", copyCss);

  $("#presetGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-preset]");
    if (button) applyPreset(button.dataset.preset);
  });

  challengeList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-challenge-preset]");
    if (button) applyPreset(button.dataset.challengePreset);
  });
}

function init() {
  renderChallenges();
  wireEvents();
  applyPreset("starter");
}

init();
