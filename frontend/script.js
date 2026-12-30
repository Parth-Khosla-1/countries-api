const API_BASE = "https://countries-api-1-p8hj.onrender.com/api/countries";

// =========================================
// 1. STATE & DOM REFERENCES
// =========================================
let currentPage = 1;
let totalPages = 1;
const limit = 12;
let searchTimeout;

const themeToggle = document.getElementById("theme-toggle");
const searchInput = document.getElementById("search-input");
const regionFilter = document.getElementById("region-filter");
const sortSelect = document.getElementById("sort-select");
const statusMessage = document.getElementById("status-message");
const countriesGrid = document.getElementById("countries-grid");
const pagination = document.getElementById("pagination");
const prevBtn = document.getElementById("prev-btn");
const pageInfo = document.getElementById("page-info");
const nextBtn = document.getElementById("next-btn");
const countryModal = document.getElementById("country-modal");
const modalClose = document.getElementById("modal-close");
const modalBody = document.getElementById("modal-body");

// =========================================
// 2. THEME TOGGLE
// =========================================
themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  themeToggle.innerHTML = isDark
    ? '<span aria-hidden="true">☀</span> Light Mode'
    : '<span aria-hidden="true">☾</span> Dark Mode';
});

// =========================================
// 3. FETCH & LOAD COUNTRIES
// =========================================
// async/await lets us write asynchronous fetch() calls in a clean top-to-bottom flow.
// try/catch catches network failures and non-OK HTTP responses without crashing the page.
async function loadCountries() {
  const query = searchInput.value.trim();
  const region = regionFilter.value;
  const sort = sortSelect.value;

  statusMessage.textContent = "Loading countries...";
  countriesGrid.innerHTML = "";

  // Build the API URL depending on whether the user is searching by name
  // or browsing with pagination, region filter, and sort query parameters.
  let url;
  if (query) {
    // Maps to Express route: GET /api/countries/name/:name
    url = `${API_BASE}/name/${encodeURIComponent(query)}`;
    pagination.style.display = "none";
  } else {
    // URLSearchParams safely builds "?page=1&limit=12&region=Asia&sort=name:asc"
    // which maps to req.query in Express: GET /api/countries
    const params = new URLSearchParams({
      page: currentPage,
      limit: limit,
    });

    if (region) params.append("region", region);
    if (sort) params.append("sort", sort);

    url = `${API_BASE}?${params.toString()}`;
    pagination.style.display = "flex";
  }

  try {
    // fetch() sends the HTTP GET request and awaits the server's Response object
    const res = await fetch(url);

    // fetch() only rejects on network errors, so we check res.ok for 404/500 responses
    if (!res.ok) {
      if (res.status === 404) {
        statusMessage.textContent = "No countries found.";
        pagination.style.display = "none";
        return;
      }
      throw new Error(`Request failed with status ${res.status}`);
    }

    // Parse the JSON body returned by Express
    const result = await res.json();
    const countries = result.data || [];

    if (countries.length === 0) {
      statusMessage.textContent = "No countries found.";
      pagination.style.display = "none";
      return;
    }

    statusMessage.textContent = "";
    renderCountries(countries);

    // Update pagination controls only when not in name-search mode
    if (!query) {
      totalPages = result.totalPages || 1;
      pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
      prevBtn.disabled = currentPage <= 1;
      nextBtn.disabled = currentPage >= totalPages;
    }
  } catch (error) {
    console.error("Error loading countries:", error);
    statusMessage.textContent = "Failed to load countries. Please try again.";
    pagination.style.display = "none";
  }
}

// =========================================
// 4. RENDER COUNTRY CARDS
// =========================================
function renderCountries(countries) {
  countriesGrid.innerHTML = "";

  countries.forEach((country) => {
    const card = document.createElement("article");
    card.className = "country-card";
    // Store alpha3Code so Part 2 can fetch /api/countries/code/:code on click
    card.dataset.code = country.alpha3Code || "";

    const flag = document.createElement("img");
    flag.className = "country-flag";
    flag.src = country.flags?.png || country.flags?.svg || "";
    flag.alt = `Flag of ${country.name}`;
    flag.loading = "lazy";

    const info = document.createElement("div");
    info.className = "country-info";

    const name = document.createElement("h2");
    name.className = "country-name";
    name.textContent = country.name;

    const population = document.createElement("p");
    population.innerHTML = `<strong>Population:</strong> `;
    population.append(
      country.population != null
        ? country.population.toLocaleString()
        : "N/A"
    );

    const region = document.createElement("p");
    region.innerHTML = `<strong>Region:</strong> `;
    region.append(country.region || "N/A");

    const capital = document.createElement("p");
    capital.innerHTML = `<strong>Capital:</strong> `;
    capital.append(country.capital || "N/A");

    info.append(name, population, region, capital);
    card.append(flag, info);
    countriesGrid.appendChild(card);
  });
}

// =========================================
// 5. EVENT LISTENERS & INITIAL LOAD
// =========================================
regionFilter.addEventListener("change", () => {
  currentPage = 1;
  loadCountries();
});

sortSelect.addEventListener("change", () => {
  currentPage = 1;
  loadCountries();
});

// Debounce search input so we wait 350ms after the user stops typing before fetching
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage = 1;
    loadCountries();
  }, 350);
});

prevBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    loadCountries();
  }
});

nextBtn.addEventListener("click", () => {
  if (currentPage < totalPages) {
    currentPage++;
    loadCountries();
  }
});

// Initial load
loadCountries();

// =========================================
// 6. COUNTRY DETAIL MODAL
// =========================================
// Helper to safely build "<p><strong>Label:</strong> value</p>" without innerHTML
function createDetailRow(label, value) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = `${label}: `;
  p.append(strong, value);
  return p;
}

function closeCountryModal() {
  countryModal.classList.add("hidden");
  countryModal.setAttribute("aria-hidden", "true");
  modalBody.innerHTML = "";
}

async function openCountryModal(code) {
  if (!code) return;

  // Show the modal immediately with a loading indicator
  countryModal.classList.remove("hidden");
  countryModal.setAttribute("aria-hidden", "false");
  modalBody.innerHTML = "";

  const loadingText = document.createElement("p");
  loadingText.className = "status-message";
  loadingText.textContent = "Loading details...";
  modalBody.appendChild(loadingText);

  try {
    // Maps to Express route: GET /api/countries/code/:code
    const res = await fetch(`${API_BASE}/code/${encodeURIComponent(code)}`);
    if (!res.ok) {
      throw new Error(
        res.status === 404
          ? "Country details not found."
          : `Request failed with status ${res.status}`
      );
    }

    const country = await res.json();
    modalBody.innerHTML = "";

    const detail = document.createElement("div");
    detail.className = "modal-detail";

    const flag = document.createElement("img");
    flag.className = "modal-flag";
    flag.src = country.flags?.svg || country.flags?.png || "";
    flag.alt = `Flag of ${country.name}`;

    const infoWrapper = document.createElement("div");

    const title = document.createElement("h2");
    title.textContent = country.name;

    const infoGrid = document.createElement("div");
    infoGrid.className = "modal-info-grid";

    // Column 1: Core geographic & demographic details
    const col1 = document.createElement("div");
    col1.append(
      createDetailRow("Native Name", country.nativeName || "N/A"),
      createDetailRow(
        "Population",
        country.population != null
          ? country.population.toLocaleString()
          : "N/A"
      ),
      createDetailRow("Region", country.region || "N/A"),
      createDetailRow("Sub Region", country.subregion || "N/A"),
      createDetailRow("Capital", country.capital || "N/A")
    );

    // Column 2: Domain, currencies, and languages
    const col2 = document.createElement("div");
    col2.append(
      createDetailRow(
        "Top Level Domain",
        country.topLevelDomain?.length
          ? country.topLevelDomain.join(", ")
          : "N/A"
      ),
      createDetailRow(
        "Currencies",
        country.currencies?.length
          ? country.currencies.map((c) => c.name).join(", ")
          : "N/A"
      ),
      createDetailRow(
        "Languages",
        country.languages?.length
          ? country.languages.map((l) => l.name).join(", ")
          : "N/A"
      )
    );

    infoGrid.append(col1, col2);

    // Border Countries section
    const bordersContainer = document.createElement("div");
    bordersContainer.className = "modal-borders";

    const bordersLabel = document.createElement("strong");
    bordersLabel.textContent = "Border Countries:";
    bordersContainer.appendChild(bordersLabel);

    if (country.borders?.length) {
      country.borders.forEach((borderCode) => {
        const btn = document.createElement("button");
        btn.className = "border-btn";
        btn.type = "button";
        btn.dataset.code = borderCode;
        btn.textContent = borderCode;
        btn.addEventListener("click", () => openCountryModal(borderCode));
        bordersContainer.appendChild(btn);
      });
    } else {
      const noneText = document.createElement("span");
      noneText.textContent = "None";
      bordersContainer.appendChild(noneText);
    }

    infoWrapper.append(title, infoGrid, bordersContainer);
    detail.append(flag, infoWrapper);
    modalBody.appendChild(detail);
  } catch (error) {
    console.error("Error loading country details:", error);
    modalBody.innerHTML = "";
    const errText = document.createElement("p");
    errText.className = "status-message";
    errText.textContent = "Failed to load country details. Please try again.";
    modalBody.appendChild(errText);
  }
}

// Event delegation: listen once on the grid instead of adding listeners to every card
countriesGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".country-card");
  if (!card) return;

  const code = card.dataset.code;
  if (code) {
    openCountryModal(code);
  }
});

modalClose.addEventListener("click", closeCountryModal);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !countryModal.classList.contains("hidden")) {
    closeCountryModal();
  }
});
