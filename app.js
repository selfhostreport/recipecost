/* RecipeCost calculator — everything runs in the browser, nothing is sent anywhere. */

var CONTACT_EMAIL = "hello@getrecipecost.com";

var SAMPLE = [
  { name: "Soy wax, 464", used: 2400, packSize: 5000, packPrice: 42.00 },
  { name: "Fragrance oil", used: 240, packSize: 500, packPrice: 38.00 },
  { name: "Cotton wick", used: 12, packSize: 100, packPrice: 9.00 },
  { name: "Amber jar, 8 oz", used: 12, packSize: 12, packPrice: 14.40 },
  { name: "Labels", used: 12, packSize: 100, packPrice: 12.00 },
  { name: "Shipping box", used: 12, packSize: 25, packPrice: 11.25 }
];

var state = {
  materials: SAMPLE.map(function (m) { return Object.assign({}, m); }),
  yieldUnits: 12,
  other: 0,
  margin: 65
};

var rowsEl = document.getElementById("material-rows");
var yieldEl = document.getElementById("yield");
var otherEl = document.getElementById("other");
var marginEl = document.getElementById("margin");

function money(n) {
  if (!isFinite(n)) return "$0.00";
  return "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function rowCost(m) {
  if (!(m.packSize > 0) || !(m.used > 0) || !(m.packPrice >= 0)) return 0;
  return (m.packPrice * m.used) / m.packSize;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function num(value) {
  var n = parseFloat(value);
  return isFinite(n) ? n : 0;
}

function render() {
  rowsEl.innerHTML = "";
  state.materials.forEach(function (m, i) {
    var row = document.createElement("div");
    row.className = "mat-row";
    row.innerHTML =
      '<div class="cell cell-name"><label class="sr" for="name-' + i + '">Material name</label>' +
      '<input class="input mat-name" id="name-' + i + '" type="text" value="' + escapeAttr(m.name) + '" placeholder="Material" data-field="name" data-i="' + i + '"></div>' +
      '<span class="strip-cap" aria-hidden="true">Amount used · Pack size · Pack price</span>' +
      '<div class="strip">' +
      '<input class="input num" type="number" min="0" step="any" inputmode="decimal" value="' + m.used + '" data-field="used" data-i="' + i + '" aria-label="Amount used in the batch">' +
      '<input class="input num" type="number" min="0" step="any" inputmode="decimal" value="' + m.packSize + '" data-field="packSize" data-i="' + i + '" aria-label="Pack size">' +
      '<input class="input num" type="number" min="0" step="any" inputmode="decimal" value="' + m.packPrice.toFixed(2) + '" data-field="packPrice" data-i="' + i + '" aria-label="Pack price in dollars">' +
      "</div>" +
      '<div class="cell cell-cost"><span class="mat-cost" data-cost="' + i + '">' + money(rowCost(m)) + "</span></div>" +
      '<button class="remove" type="button" data-remove="' + i + '" aria-label="Remove ' + escapeAttr(m.name || "material") + '">&times;</button>';
    rowsEl.appendChild(row);
  });
  update();
}

function escapeAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function update() {
  var batch = state.materials.reduce(function (sum, m) { return sum + rowCost(m); }, 0) + state.other;
  var perUnit = state.yieldUnits > 0 ? round2(batch / state.yieldUnits) : 0;
  var price = state.margin < 100 ? round2(perUnit / (1 - state.margin / 100)) : 0;
  var profitUnit = round2(price - perUnit);

  document.getElementById("cost-per-unit").textContent = money(perUnit);
  document.getElementById("batch-total").textContent =
    money(batch) + " for the batch of " + (state.yieldUnits || 0);
  document.getElementById("price-per-unit").textContent = money(price);
  document.getElementById("profit-per-unit").textContent = money(profitUnit);
  document.getElementById("profit-batch").textContent = money(profitUnit * state.yieldUnits);
  document.getElementById("margin-value").textContent = state.margin + "%";

  var mbCost = document.getElementById("mb-cost");
  if (mbCost) {
    mbCost.textContent = money(perUnit);
    document.getElementById("mb-price").textContent = money(price);
    document.getElementById("mb-profit").textContent = money(profitUnit);
  }

  state.materials.forEach(function (m, i) {
    var cell = rowsEl.querySelector('[data-cost="' + i + '"]');
    if (cell) cell.textContent = money(rowCost(m));
  });
}

rowsEl.addEventListener("input", function (e) {
  var t = e.target;
  var field = t.getAttribute("data-field");
  if (!field) return;
  var i = parseInt(t.getAttribute("data-i"), 10);
  if (field === "name") state.materials[i].name = t.value;
  else state.materials[i][field] = num(t.value);
  update();
});

rowsEl.addEventListener("click", function (e) {
  var btn = e.target.closest("[data-remove]");
  if (!btn) return;
  var i = parseInt(btn.getAttribute("data-remove"), 10);
  state.materials.splice(i, 1);
  /* Phone summary bar: hidden while a field is being edited so it never covers it. */
var bar = document.getElementById("mobile-bar");
var calc = document.getElementById("calc");

if (bar && calc) {
  calc.addEventListener("focusin", function () { bar.classList.add("is-hidden"); });
  calc.addEventListener("focusout", function () {
    window.setTimeout(function () {
      if (!calc.contains(document.activeElement)) bar.classList.remove("is-hidden");
    }, 120);
  });
  document.getElementById("mb-jump").addEventListener("click", function () {
    document.getElementById("calc-results").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

render();
});

document.getElementById("add-material").addEventListener("click", function () {
  state.materials.push({ name: "", used: 0, packSize: 0, packPrice: 0 });
  /* Phone summary bar: hidden while a field is being edited so it never covers it. */
var bar = document.getElementById("mobile-bar");
var calc = document.getElementById("calc");

if (bar && calc) {
  calc.addEventListener("focusin", function () { bar.classList.add("is-hidden"); });
  calc.addEventListener("focusout", function () {
    window.setTimeout(function () {
      if (!calc.contains(document.activeElement)) bar.classList.remove("is-hidden");
    }, 120);
  });
  document.getElementById("mb-jump").addEventListener("click", function () {
    document.getElementById("calc-results").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

render();
  var inputs = rowsEl.querySelectorAll('[data-field="name"]');
  if (inputs.length) inputs[inputs.length - 1].focus();
});

document.getElementById("reset-recipe").addEventListener("click", function () {
  state.materials = SAMPLE.map(function (m) { return Object.assign({}, m); });
  state.yieldUnits = 12;
  state.other = 0;
  state.margin = 65;
  yieldEl.value = "12";
  otherEl.value = "0";
  marginEl.value = "65";
  /* Phone summary bar: hidden while a field is being edited so it never covers it. */
var bar = document.getElementById("mobile-bar");
var calc = document.getElementById("calc");

if (bar && calc) {
  calc.addEventListener("focusin", function () { bar.classList.add("is-hidden"); });
  calc.addEventListener("focusout", function () {
    window.setTimeout(function () {
      if (!calc.contains(document.activeElement)) bar.classList.remove("is-hidden");
    }, 120);
  });
  document.getElementById("mb-jump").addEventListener("click", function () {
    document.getElementById("calc-results").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

render();
});

yieldEl.addEventListener("input", function () {
  state.yieldUnits = Math.max(0, num(yieldEl.value));
  update();
});

otherEl.addEventListener("input", function () {
  state.other = Math.max(0, num(otherEl.value));
  update();
});

marginEl.addEventListener("input", function () {
  state.margin = num(marginEl.value);
  update();
});

/* Early access: opens the visitor's mail app with the address ready to send.
   Nothing is stored, and the page says so. */
var form = document.getElementById("early-form");
var status = document.getElementById("early-status");

form.addEventListener("submit", function (e) {
  e.preventDefault();
  var email = document.getElementById("early-email").value.trim();
  var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!ok) {
    status.textContent = "That address does not look complete. Check it and try again.";
    status.style.color = "#a64b2a";
    document.getElementById("early-email").focus();
    return;
  }
  status.style.color = "";
  status.textContent = "Opening your email app — send the message and we will reply from there.";
  window.location.href =
    "mailto:" + CONTACT_EMAIL +
    "?subject=" + encodeURIComponent("RecipeCost early access") +
    "&body=" + encodeURIComponent("Add me to early access: " + email + "\n\nWhat I make: ");
});

var offerBody =
  "Recipe:\n" +
  "- material, amount used per batch, pack price, pack size (one line each)\n\n" +
  "Units per batch:\n" +
  "What I currently charge:\n" +
  "Where I sell (Etsy, markets, my own site):\n";

document.getElementById("offer-cta").href =
  "mailto:" + CONTACT_EMAIL +
  "?subject=" + encodeURIComponent("Cost sheet — my recipe") +
  "&body=" + encodeURIComponent(offerBody);

document.getElementById("footer-mail").href = "mailto:" + CONTACT_EMAIL;
document.getElementById("footer-mail").textContent = CONTACT_EMAIL;

/* Phone summary bar: hidden while a field is being edited so it never covers it. */
var bar = document.getElementById("mobile-bar");
var calc = document.getElementById("calc");

if (bar && calc) {
  calc.addEventListener("focusin", function () { bar.classList.add("is-hidden"); });
  calc.addEventListener("focusout", function () {
    window.setTimeout(function () {
      if (!calc.contains(document.activeElement)) bar.classList.remove("is-hidden");
    }, 120);
  });
  document.getElementById("mb-jump").addEventListener("click", function () {
    document.getElementById("calc-results").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

render();
