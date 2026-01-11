// Multi-Item Comparison Dashboard - JavaScript
// LEARNING GOAL: Building complex data visualization and comparison tools
// CONCEPT: Advanced state management and data processing

// Global State
// CONCEPT: Application State Management
// LEARNING: Track multiple related pieces of data that work together
// DEBUGGING TIP: Use console.log() to inspect these state variables
// Think about: How do these variables work together to create the comparison experience?
let currentComparisonType = '';                    // Which type of items we're comparing
let comparisonItems = [];                         // Names/IDs of items being compared
let comparisonData = [];                          // Full API data for each item
let battleContestants = { contestant1: null, contestant2: null }; // Battle mode selections
let performanceMetrics = { apiCallDurations: [] }; // Tracks API call durations in ms

// API Configurations
const API_CONFIGS = {
    pokemon: {
        baseUrl: 'https://pokeapi.co/api/v2/pokemon',
        exampleItems: ['pikachu', 'charmander', 'squirtle', 'bulbasaur', 'eevee']
    },
    starwars: {
        baseUrl: 'https://swapi.tech/api/people',
        exampleItems: [1, 2, 3, 4, 5], // Luke, C-3PO, R2-D2, Darth Vader, Leia
        characterNames: ['Luke Skywalker', 'C-3PO', 'R2-D2', 'Darth Vader', 'Leia Organa']
    },
    weather: {
        baseUrl: 'https://api.openweathermap.org/data/2.5/weather',
        apiKey: 'demo_key', // Replace with actual key
        exampleItems: ['London', 'Paris', 'Tokyo', 'New York', 'Sydney']
    },
    countries: {
        baseUrl: 'https://restcountries.com/v3.1/name',
        exampleItems: ['United States', 'Japan', 'Germany', 'Brazil', 'Australia']
    }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeCodeTabs();
    setupEventListeners();
    console.log('🚀 Comparison Dashboard initialized');
});

// Event Listeners
function setupEventListeners() {
    // Enter key support for adding items
    document.getElementById('itemInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addItem();
        }
    });
}

// Code Tab Management
function initializeCodeTabs() {
    const tabButtons = document.querySelectorAll('.code-tab');
    const tabPanels = document.querySelectorAll('.code-panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.dataset.tab;

            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));

            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// Comparison Type Selection
async function startComparison(type) {
    currentComparisonType = type;
    comparisonItems = [];
    comparisonData = [];

    // Show dashboard
    document.getElementById('comparisonDashboard').style.display = 'block';
    document.getElementById('dashboardTitle').textContent = getComparisonTitle(type);

    // Setup quick start buttons
    setupQuickStartButtons(type);

    // Load initial examples
    await loadInitialExamples(type);

    // Scroll to dashboard
    document.getElementById('comparisonDashboard').scrollIntoView({ behavior: 'smooth' });
}

function getComparisonTitle(type) {
    const titles = {
        pokemon: '🔴 Pokemon Battle Stats Comparison',
        starwars: '⭐ Star Wars Characters Comparison',
        weather: '🌍 Weather Cities Comparison',
        countries: '🗺️ Country Facts Comparison'
    };
    return titles[type] || 'Comparison Dashboard';
}

function setupQuickStartButtons(type) {
    const container = document.getElementById('quickStartButtons');
    const examples = API_CONFIGS[type].exampleItems.slice(0, 4);

    container.innerHTML = examples.map(item => {
        const displayName = type === 'starwars'
            ? API_CONFIGS.starwars.characterNames[item - 1]
            : item;

        return `<button onclick="addQuickStartItem('${item}')" class="btn btn-outline">${displayName}</button>`;
    }).join('');
}

async function loadInitialExamples(type) {
    const examples = API_CONFIGS[type].exampleItems.slice(0, 2);

    for (const item of examples) {
        await addItemToComparison(item);
    }
}

// Item Management
async function addItem() {
    const input = document.getElementById('itemInput');
    const itemName = input.value.trim();

    if (!itemName) {
        alert('Please enter an item name');
        return;
    }

    // Check for duplicates
    if (comparisonItems.includes(itemName.toLowerCase())) {
        alert('Item already added to comparison');
        return;
    }

    await addItemToComparison(itemName);
    input.value = '';
}

async function addQuickStartItem(item) {
    if (comparisonItems.length >= 6) {
        alert('Maximum 6 items allowed for comparison');
        return;
    }

    await addItemToComparison(item);
}

async function loadRandomItem() {
    const config = API_CONFIGS[currentComparisonType];
    const randomItem = config.exampleItems[Math.floor(Math.random() * config.exampleItems.length)];

    if (!comparisonItems.includes(randomItem.toString().toLowerCase())) {
        await addItemToComparison(randomItem);
    } else {
        // Try another random item
        loadRandomItem();
    }
}

async function addItemToComparison(item) {
    // CONCEPT: Input Validation and Limits
    // LEARNING: Set reasonable limits to prevent performance issues
    // UX PRINCIPLE: Explain limits to users clearly
    if (comparisonItems.length >= 6) {
        alert('Maximum 6 items allowed for comparison');
        return;
    }

    // CONCEPT: User Feedback During Async Operations
    // LEARNING: Always show loading states for network operations
    // DEBUGGING TIP: Check if loading indicators appear and disappear correctly
    showLoading(`Adding ${item} to comparison...`);

    try {
        // TODO 1: Side-by-side API calls (Easy)
        // CONCEPT: API Data Fetching
        // LEARNING: Each comparison item requires a separate API call
        // WATCH OUT: Multiple API calls can slow down the application
        // TASK: Track the start time before fetching data and calculate elapsed time after
        // HINT: Use Date.now() to get the current timestamp in milliseconds
        // SUCCESS CRITERIA: Console logs the fetch duration for each API call
        const startTime = Date.now();
        const data = await fetchItemData(item);
        const duration = Date.now() - startTime;
        console.log(`⏱️ Fetch duration for ${item}: ${duration}ms`);

        // CONCEPT: Parallel Array Management
        // LEARNING: Keep related data synchronized across multiple arrays
        // DEBUGGING TIP: Ensure arrays stay the same length and order
        comparisonItems.push(item.toString().toLowerCase());
        comparisonData.push(data);

        // CONCEPT: UI Updates After Data Changes
        // LEARNING: Update the display whenever the underlying data changes
        // UX PRINCIPLE: Keep the UI in sync with the data state
        renderComparisonGrid();
        updateComparisonStats();
        hideLoading();

    } catch (error) {
        // CONCEPT: Error Handling and User Communication
        // LEARNING: Provide specific error messages to help users understand problems
        hideLoading();
        alert(`Could not find ${item}: ${error.message}`);
    }
}

async function fetchItemData(item) {
    // TODO 2: Response time comparison (Medium)
    // CONCEPT: Dynamic URL Construction
    // LEARNING: Different APIs have different URL patterns - adapt to each one
    // DEBUGGING TIP: console.log() the URLs to verify they're correct
    // TASK: Capture the timestamp before the fetch, then calculate response time after
    // HINT: Store startTime before fetch, calculate (Date.now() - startTime) after
    // SUCCESS CRITERIA: Console logs response time in milliseconds for each API call
    const config = API_CONFIGS[currentComparisonType];
    let url;

    // CONCEPT: Switch Statement for Multiple Cases
    // LEARNING: Handle different API patterns in a clean, readable way
    // WATCH OUT: Each API has different URL structures and requirements
    switch (currentComparisonType) {
        case 'pokemon':
            url = `${config.baseUrl}/${item.toLowerCase()}`;
            break;
        case 'starwars':
            url = `${config.baseUrl}/${item}/`;
            break;
        case 'weather':
            // CONCEPT: Query Parameter Construction
            // LEARNING: Some APIs require API keys and additional parameters
            url = `${config.baseUrl}?q=${item}&appid=${config.apiKey}&units=metric`;
            break;
        case 'countries':
            url = `${config.baseUrl}/${item}`;
            break;
        default:
            throw new Error('Unknown comparison type');
    }

    console.log(`🔄 Fetching data for ${item} from ${url}`);

    // CONCEPT: HTTP Request with Error Handling
    // LEARNING: Always check if the response was successful
    // DEBUGGING TIP: Check the Network tab to see actual HTTP status codes
    const startTime = Date.now();
    const response = await fetch(url);
    const responseTime = Date.now() - startTime;
    console.log(`⏱️ Response time for ${item}: ${responseTime}ms`);
    performanceMetrics.apiCallDurations.push(responseTime);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    let data = await response.json();

    // TODO 3: Data structure comparison (Medium)
    // CONCEPT: API Response Normalization
    // LEARNING: Different APIs return data in different formats - normalize when needed
    // WATCH OUT: Some APIs return arrays, others return objects
    // TASK: Log the data structure type (array vs object) and key count for each API response
    // HINT: Use Array.isArray(data) to check type, Object.keys(data).length for key count
    // SUCCESS CRITERIA: Console logs "Type: array/object, Keys/Length: X" for each response
    // Handle different response formats
    if (currentComparisonType === 'countries' && Array.isArray(data)) {
        data = data[0]; // REST Countries returns an array
    }

    const isArray = Array.isArray(data);
    const structureType = isArray ? 'array' : 'object';
    const keyOrLengthCount = isArray ? data.length : Object.keys(data).length;
    console.log(`📦 Data structure for ${item}: Type: ${structureType}, Keys/Length: ${keyOrLengthCount}`);

    console.log(`✅ Successfully fetched data for ${item}`);
    return data;
}

function removeItem(index) {
    comparisonItems.splice(index, 1);
    comparisonData.splice(index, 1);

    renderComparisonGrid();
    updateComparisonStats();

    // Reset battle contestants if they were removed
    if (battleContestants.contestant1 === index || battleContestants.contestant2 === index) {
        battleContestants = { contestant1: null, contestant2: null };
        updateBattleMode();
    }
}

function clearAllItems() {
    if (comparisonItems.length === 0) {
        return;
    }

    if (confirm('Are you sure you want to clear all items?')) {
        comparisonItems = [];
        comparisonData = [];
        battleContestants = { contestant1: null, contestant2: null };

        renderComparisonGrid();
        updateComparisonStats();
        updateBattleMode();
    }
}

// Grid Rendering
function renderComparisonGrid() {
    const grid = document.getElementById('comparisonGrid');

    if (comparisonData.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📊</div>
                <h3>Start Your Comparison</h3>
                <p>Add items using the form above to begin comparing</p>
                <div class="quick-start">
                    <h4>Quick Start Examples:</h4>
                    <div id="quickStartButtons" class="quick-start-buttons">
                        ${document.getElementById('quickStartButtons').innerHTML}
                    </div>
                </div>
            </div>
        `;
        return;
    }

    grid.innerHTML = comparisonData.map((item, index) =>
        generateItemCard(item, index)
    ).join('');

    // Show comparison stats if we have items
    updateComparisonStats();
}

function generateItemCard(item, index) {
    switch (currentComparisonType) {
        case 'pokemon':
            return generatePokemonCard(item, index);
        case 'starwars':
            return generateStarWarsCard(item, index);
        case 'weather':
            return generateWeatherCard(item, index);
        case 'countries':
            return generateCountryCard(item, index);
        default:
            return '<div class="comparison-card">Unknown item type</div>';
    }
}

function generatePokemonCard(pokemon, index) {
    const stats = pokemon.stats;
    const types = pokemon.types.map(t => t.type.name).join(', ');

    return `
        <div class="comparison-card" data-index="${index}">
            <div class="card-header">
                <h3>${pokemon.name}</h3>
                <button onclick="removeItem(${index})" class="remove-btn">×</button>
            </div>
            <div class="card-content">
                <div class="card-image">
                    <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}">
                </div>
                <div class="card-stats">
                    <div class="stat-item">
                        <span class="stat-label">Type</span>
                        <span class="stat-value">${types}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">⚔️ Attack</span>
                        <span class="stat-value">${getStatValue(pokemon, 'attack')}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">🛡️ Defense</span>
                        <span class="stat-value">${getStatValue(pokemon, 'defense')}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">❤️ HP</span>
                        <span class="stat-value">${getStatValue(pokemon, 'hp')}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">💨 Speed</span>
                        <span class="stat-value">${getStatValue(pokemon, 'speed')}</span>
                    </div>
                </div>
            </div>
            <div class="card-actions">
                <button onclick="selectForBattle(${index})" class="btn btn-primary">Select for Battle</button>
            </div>
        </div>
    `;
}

function generateStarWarsCard(character, index) {
    return `
        <div class="comparison-card" data-index="${index}">
            <div class="card-header">
                <h3>${character.name}</h3>
                <button onclick="removeItem(${index})" class="remove-btn">×</button>
            </div>
            <div class="card-content">
                <div class="card-stats">
                    <div class="stat-item">
                        <span class="stat-label">📏 Height</span>
                        <span class="stat-value">${character.height} cm</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">⚖️ Mass</span>
                        <span class="stat-value">${character.mass} kg</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">🎂 Birth Year</span>
                        <span class="stat-value">${character.birth_year}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">👁️ Eye Color</span>
                        <span class="stat-value">${character.eye_color}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">💇 Hair Color</span>
                        <span class="stat-value">${character.hair_color}</span>
                    </div>
                </div>
            </div>
            <div class="card-actions">
                <button onclick="selectForBattle(${index})" class="btn btn-primary">Select for Battle</button>
            </div>
        </div>
    `;
}

function generateWeatherCard(weather, index) {
    return `
        <div class="comparison-card" data-index="${index}">
            <div class="card-header">
                <h3>${weather.name}, ${weather.sys.country}</h3>
                <button onclick="removeItem(${index})" class="remove-btn">×</button>
            </div>
            <div class="card-content">
                <div class="card-stats">
                    <div class="stat-item">
                        <span class="stat-label">🌡️ Temperature</span>
                        <span class="stat-value">${Math.round(weather.main.temp)}°C</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">🌤️ Condition</span>
                        <span class="stat-value">${weather.weather[0].description}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">💧 Humidity</span>
                        <span class="stat-value">${weather.main.humidity}%</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">💨 Wind Speed</span>
                        <span class="stat-value">${weather.wind.speed} m/s</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">🔽 Pressure</span>
                        <span class="stat-value">${weather.main.pressure} hPa</span>
                    </div>
                </div>
            </div>
            <div class="card-actions">
                <button onclick="selectForBattle(${index})" class="btn btn-primary">Weather Showdown</button>
            </div>
        </div>
    `;
}

function generateCountryCard(country, index) {
    const population = country.population ? country.population.toLocaleString() : 'N/A';
    const area = country.area ? country.area.toLocaleString() : 'N/A';
    const capital = country.capital ? country.capital[0] : 'N/A';
    const currencies = country.currencies ? Object.keys(country.currencies)[0] : 'N/A';

    return `
        <div class="comparison-card" data-index="${index}">
            <div class="card-header">
                <h3>${country.name.common}</h3>
                <button onclick="removeItem(${index})" class="remove-btn">×</button>
            </div>
            <div class="card-content">
                <div class="card-image">
                    <img src="${country.flags.png}" alt="${country.name.common} flag" style="max-width: 100px;">
                </div>
                <div class="card-stats">
                    <div class="stat-item">
                        <span class="stat-label">🏛️ Capital</span>
                        <span class="stat-value">${capital}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">👥 Population</span>
                        <span class="stat-value">${population}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">📐 Area</span>
                        <span class="stat-value">${area} km²</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">💰 Currency</span>
                        <span class="stat-value">${currencies}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">🌍 Region</span>
                        <span class="stat-value">${country.region}</span>
                    </div>
                </div>
            </div>
            <div class="card-actions">
                <button onclick="selectForBattle(${index})" class="btn btn-primary">Country Face-off</button>
            </div>
        </div>
    `;
}

// Statistics and Analytics
// TODO 4: Performance metrics tracking (Hard)
// CONCEPT: Application Performance Monitoring
// LEARNING: Track and display performance metrics across multiple API calls
// TASK: Create a global performanceMetrics object to track API call times
// REQUIREMENTS:
//   1. Store each API call duration in an array
//   2. Calculate average response time across all calls
//   3. Find fastest and slowest API response times
//   4. Add a new stat card showing these metrics
// HINT: Use an array to store all fetch durations, then use reduce() for average
// SUCCESS CRITERIA: New "Performance Metrics" card displays avg/min/max response times
function updateComparisonStats() {
    const statsDiv = document.getElementById('comparisonStats');

    if (comparisonData.length < 2) {
        statsDiv.style.display = 'none';
        return;
    }

    statsDiv.style.display = 'block';

    const stats = generateComparisonStats();
    const statsContent = document.getElementById('statsContent');

    statsContent.innerHTML = stats.map(stat => `
        <div class="stat-card">
            <h4>${stat.title}</h4>
            <div class="stat-highlight">${stat.value}</div>
            <p>${stat.description}</p>
        </div>
    `).join('');
}

function generateComparisonStats() {
    // TODO 5: Comparison visualization (Hard)
    // CONCEPT: Advanced Data Visualization and Comparison
    // LEARNING: Present comparison data in multiple visual formats
    // TASK: Create a comparison visualization that shows relative differences
    // REQUIREMENTS:
    //   1. For each comparison type, add visual progress bars showing relative stats
    //   2. Highlight the "winner" in each category with a distinct color
    //   3. Add percentage comparisons (e.g., "25% faster than average")
    //   4. Create a summary card showing which item "wins" overall
    // HINT: Use CSS classes for styling, calculate percentages using (value/max)*100
    // SUCCESS CRITERIA:
    //   - Visual bars appear for each stat comparison
    //   - Winner highlighting works correctly
    //   - Overall winner card displays at the top of stats
    const stats = [];

    stats.push({
        title: '📊 Total Items',
        value: comparisonData.length,
        description: 'Items in comparison'
    });

    if (performanceMetrics.apiCallDurations.length > 0) {
        const durations = performanceMetrics.apiCallDurations;
        const total = durations.reduce((sum, d) => sum + d, 0);
        const avg = Math.round(total / durations.length);
        const min = Math.min(...durations);
        const max = Math.max(...durations);

        stats.push({
            title: '⏱️ Performance Metrics',
            value: `Avg: ${avg}ms | Fastest: ${min}ms | Slowest: ${max}ms`,
            description: 'API response times across all calls'
        });
    }

    // Add an overall winner summary card for each comparison type
    if (comparisonData.length > 1) {
        switch (currentComparisonType) {
            case 'pokemon': {
                const scores = comparisonData.map(p =>
                    getStatValue(p, 'attack') +
                    getStatValue(p, 'defense') +
                    getStatValue(p, 'speed')
                );
                const maxScore = Math.max(...scores);
                const winnerIndex = scores.indexOf(maxScore);
                const winner = comparisonData[winnerIndex];

                stats.unshift({
                    title: '🏆 Overall Winner',
                    value: winner.name,
                    description: `Total battle score: ${maxScore}`
                });
                break;
            }
            case 'starwars': {
                const scores = comparisonData.map(c =>
                    (parseFloat(c.height) || 0) + (parseFloat(c.mass) || 0)
                );
                const maxScore = Math.max(...scores);
                const winnerIndex = scores.indexOf(maxScore);
                const winner = comparisonData[winnerIndex];

                stats.unshift({
                    title: '🏆 Overall Winner',
                    value: winner.name,
                    description: `Combined height + mass score: ${maxScore.toFixed(1)}`
                });
                break;
            }
            case 'weather': {
                const scores = comparisonData.map(w =>
                    w.main.temp + (w.main.humidity / 10)
                );
                const maxScore = Math.max(...scores);
                const winnerIndex = scores.indexOf(maxScore);
                const winner = comparisonData[winnerIndex];

                stats.unshift({
                    title: '🏆 Overall Winner',
                    value: winner.name,
                    description: `Best combined temperature + humidity comfort score`
                });
                break;
            }
            case 'countries': {
                const scores = comparisonData.map(c =>
                    (c.population || 0) / 1_000_000 + (c.area || 0) / 10_000
                );
                const maxScore = Math.max(...scores);
                const winnerIndex = scores.indexOf(maxScore);
                const winner = comparisonData[winnerIndex];

                stats.unshift({
                    title: '🏆 Overall Winner',
                    value: winner.name.common,
                    description: 'Largest combined population and area score'
                });
                break;
            }
        }
    }

    switch (currentComparisonType) {
        case 'pokemon':
            return [...stats, ...generatePokemonStats()];
        case 'starwars':
            return [...stats, ...generateStarWarsStats()];
        case 'weather':
            return [...stats, ...generateWeatherStats()];
        case 'countries':
            return [...stats, ...generateCountryStats()];
        default:
            return stats;
    }
}

function generatePokemonStats() {
    // CONCEPT: Data Analysis and Processing
    // LEARNING: Extract specific values from complex data structures for analysis
    // DEBUGGING TIP: console.log() the arrays to verify the extracted values
    const attacks = comparisonData.map(p => getStatValue(p, 'attack'));
    const defenses = comparisonData.map(p => getStatValue(p, 'defense'));
    const speeds = comparisonData.map(p => getStatValue(p, 'speed'));

    // CONCEPT: Finding Maximum Values and Corresponding Objects
    // LEARNING: Use Math.max() with array.indexOf() to find the best performers
    // WATCH OUT: Math.max(...array) spreads the array for the max function
    // Think about: How do you find which Pokemon has the highest stat?
    const strongestAttacker = comparisonData[attacks.indexOf(Math.max(...attacks))];
    const strongestDefender = comparisonData[defenses.indexOf(Math.max(...defenses))];
    const fastest = comparisonData[speeds.indexOf(Math.max(...speeds))];

    // CONCEPT: Structured Data Return
    // LEARNING: Return data in a consistent format for UI consumption
    // UX PRINCIPLE: Provide meaningful titles and descriptions for users
    const maxAttack = Math.max(...attacks);
    const maxDefense = Math.max(...defenses);
    const maxSpeed = Math.max(...speeds);

    return [
        {
            title: '⚔️ Strongest Attacker',
            value: strongestAttacker.name,
            description: `Attack: ${maxAttack}${createPercentBar(maxAttack, maxAttack)}`
        },
        {
            title: '🛡️ Best Defender',
            value: strongestDefender.name,
            description: `Defense: ${maxDefense}${createPercentBar(maxDefense, maxDefense)}`
        },
        {
            title: '💨 Fastest',
            value: fastest.name,
            description: `Speed: ${maxSpeed}${createPercentBar(maxSpeed, maxSpeed)}`
        }
    ];
}

function generateStarWarsStats() {
    const heights = comparisonData.map(c => parseFloat(c.height) || 0);
    const masses = comparisonData.map(c => parseFloat(c.mass) || 0);

    const tallest = comparisonData[heights.indexOf(Math.max(...heights))];
    const heaviest = comparisonData[masses.indexOf(Math.max(...masses))];

    const maxHeight = Math.max(...heights);
    const maxMass = Math.max(...masses);

    return [
        {
            title: '📏 Tallest',
            value: tallest.name,
            description: `Height: ${tallest.height} cm${createPercentBar(maxHeight, maxHeight)}`
        },
        {
            title: '⚖️ Heaviest',
            value: heaviest.name,
            description: `Mass: ${heaviest.mass} kg${createPercentBar(maxMass, maxMass)}`
        }
    ];
}

function generateWeatherStats() {
    const temps = comparisonData.map(w => w.main.temp);
    const humidities = comparisonData.map(w => w.main.humidity);

    const hottest = comparisonData[temps.indexOf(Math.max(...temps))];
    const coldest = comparisonData[temps.indexOf(Math.min(...temps))];
    const avgTemp = (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1);

    const maxTemp = Math.max(...temps);

    return [
        {
            title: '🔥 Hottest',
            value: hottest.name,
            description: `${Math.round(hottest.main.temp)}°C${createPercentBar(hottest.main.temp, maxTemp)}`
        },
        {
            title: '❄️ Coldest',
            value: coldest.name,
            description: `${Math.round(coldest.main.temp)}°C${createPercentBar(coldest.main.temp, maxTemp)}`
        },
        {
            title: '📊 Average Temp',
            value: `${avgTemp}°C`,
            description: 'Across all cities'
        }
    ];
}

function generateCountryStats() {
    const populations = comparisonData.map(c => c.population || 0);
    const areas = comparisonData.map(c => c.area || 0);

    const mostPopulous = comparisonData[populations.indexOf(Math.max(...populations))];
    const largest = comparisonData[areas.indexOf(Math.max(...areas))];

    const maxPopulation = Math.max(...populations);
    const maxArea = Math.max(...areas);

    return [
        {
            title: '👥 Most Populous',
            value: mostPopulous.name.common,
            description: `${mostPopulous.population.toLocaleString()} people${createPercentBar(mostPopulous.population, maxPopulation)}`
        },
        {
            title: '📐 Largest',
            value: largest.name.common,
            description: `${largest.area.toLocaleString()} km²${createPercentBar(largest.area, maxArea)}`
        }
    ];
}

function createPercentBar(value, maxValue) {
    if (!maxValue || maxValue <= 0) {
        return '';
    }

    const percent = Math.round((value / maxValue) * 100);

    return `
        <div style="margin-top: 6px; width: 100%; background: #eee; border-radius: 999px; overflow: hidden; height: 6px;">
            <div style="width: ${percent}%; height: 100%; background: linear-gradient(90deg, #22c55e, #16a34a);"></div>
        </div>
    `;
}

// Battle Mode
function selectForBattle(index) {
    if (!battleContestants.contestant1) {
        battleContestants.contestant1 = index;
    } else if (!battleContestants.contestant2 && index !== battleContestants.contestant1) {
        battleContestants.contestant2 = index;
    } else {
        // Reset and select new contestant
        battleContestants = { contestant1: index, contestant2: null };
    }

    updateBattleMode();
}

function updateBattleMode() {
    const battleDiv = document.getElementById('battleMode');

    if (comparisonData.length < 2) {
        battleDiv.style.display = 'none';
        return;
    }

    battleDiv.style.display = 'block';

    const contestant1Div = document.getElementById('contestant1');
    const contestant2Div = document.getElementById('contestant2');

    if (battleContestants.contestant1 !== null) {
        const contestant = comparisonData[battleContestants.contestant1];
        contestant1Div.innerHTML = `
            <h4>${contestant.name || contestant.name?.common}</h4>
            <p>Ready for battle!</p>
        `;
        contestant1Div.classList.add('selected');
    } else {
        contestant1Div.innerHTML = '<h4>Select First Contestant</h4>';
        contestant1Div.classList.remove('selected');
    }

    if (battleContestants.contestant2 !== null) {
        const contestant = comparisonData[battleContestants.contestant2];
        contestant2Div.innerHTML = `
            <h4>${contestant.name || contestant.name?.common}</h4>
            <p>Ready for battle!</p>
        `;
        contestant2Div.classList.add('selected');
    } else {
        contestant2Div.innerHTML = '<h4>Select Second Contestant</h4>';
        contestant2Div.classList.remove('selected');
    }
}

function startBattle() {
    if (battleContestants.contestant1 === null || battleContestants.contestant2 === null) {
        alert('Please select two contestants for battle');
        return;
    }

    const contestant1 = comparisonData[battleContestants.contestant1];
    const contestant2 = comparisonData[battleContestants.contestant2];

    const results = generateBattleResults(contestant1, contestant2);
    document.getElementById('battleResults').innerHTML = results;
}

function generateBattleResults(contestant1, contestant2) {
    switch (currentComparisonType) {
        case 'pokemon':
            return generatePokemonBattle(contestant1, contestant2);
        case 'starwars':
            return generateCharacterBattle(contestant1, contestant2);
        case 'weather':
            return generateWeatherBattle(contestant1, contestant2);
        case 'countries':
            return generateCountryBattle(contestant1, contestant2);
        default:
            return '<p>Battle mode not available for this comparison type</p>';
    }
}

function generatePokemonBattle(pokemon1, pokemon2) {
    const p1Attack = getStatValue(pokemon1, 'attack');
    const p1Defense = getStatValue(pokemon1, 'defense');
    const p1Speed = getStatValue(pokemon1, 'speed');

    const p2Attack = getStatValue(pokemon2, 'attack');
    const p2Defense = getStatValue(pokemon2, 'defense');
    const p2Speed = getStatValue(pokemon2, 'speed');

    const p1Score = p1Attack + p1Defense + p1Speed;
    const p2Score = p2Attack + p2Defense + p2Speed;

    const winner = p1Score > p2Score ? pokemon1 : pokemon2;
    const winnerScore = Math.max(p1Score, p2Score);

    return `
        <h4>⚔️ Battle Results</h4>
        <p><strong>Winner:</strong> ${winner.name} (Total Score: ${winnerScore})</p>
        <div style="margin-top: 15px;">
            <p>${pokemon1.name}: Attack ${p1Attack} + Defense ${p1Defense} + Speed ${p1Speed} = ${p1Score}</p>
            <p>${pokemon2.name}: Attack ${p2Attack} + Defense ${p2Defense} + Speed ${p2Speed} = ${p2Score}</p>
        </div>
    `;
}

function generateCharacterBattle(char1, char2) {
    const height1 = parseFloat(char1.height) || 0;
    const mass1 = parseFloat(char1.mass) || 0;
    const height2 = parseFloat(char2.height) || 0;
    const mass2 = parseFloat(char2.mass) || 0;

    const score1 = height1 + mass1;
    const score2 = height2 + mass2;

    const winner = score1 > score2 ? char1 : char2;

    return `
        <h4>⭐ Character Showdown</h4>
        <p><strong>Physical Superiority:</strong> ${winner.name}</p>
        <div style="margin-top: 15px;">
            <p>${char1.name}: Height ${char1.height}cm + Mass ${char1.mass}kg</p>
            <p>${char2.name}: Height ${char2.height}cm + Mass ${char2.mass}kg</p>
        </div>
    `;
}

function generateWeatherBattle(weather1, weather2) {
    const score1 = weather1.main.temp + (weather1.main.humidity / 10);
    const score2 = weather2.main.temp + (weather2.main.humidity / 10);

    const winner = score1 > score2 ? weather1 : weather2;

    return `
        <h4>🌤️ Weather Showdown</h4>
        <p><strong>Better Weather:</strong> ${winner.name}</p>
        <div style="margin-top: 15px;">
            <p>${weather1.name}: ${Math.round(weather1.main.temp)}°C, ${weather1.main.humidity}% humidity</p>
            <p>${weather2.name}: ${Math.round(weather2.main.temp)}°C, ${weather2.main.humidity}% humidity</p>
        </div>
    `;
}

function generateCountryBattle(country1, country2) {
    const pop1 = country1.population || 0;
    const area1 = country1.area || 0;
    const pop2 = country2.population || 0;
    const area2 = country2.area || 0;

    const score1 = (pop1 / 1000000) + (area1 / 10000);
    const score2 = (pop2 / 1000000) + (area2 / 10000);

    const winner = score1 > score2 ? country1 : country2;

    return `
        <h4>🗺️ Country Face-off</h4>
        <p><strong>Overall Larger:</strong> ${winner.name.common}</p>
        <div style="margin-top: 15px;">
            <p>${country1.name.common}: ${pop1.toLocaleString()} people, ${area1.toLocaleString()} km²</p>
            <p>${country2.name.common}: ${pop2.toLocaleString()} people, ${area2.toLocaleString()} km²</p>
        </div>
    `;
}

// Utility Functions
function getStatValue(pokemon, statName) {
    const stat = pokemon.stats.find(s => s.stat.name === statName);
    return stat ? stat.base_stat : 0;
}

function showLoading(message) {
    document.getElementById('loadingStatus').textContent = message;
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

function closeDashboard() {
    document.getElementById('comparisonDashboard').style.display = 'none';
    currentComparisonType = '';
    comparisonItems = [];
    comparisonData = [];
    battleContestants = { contestant1: null, contestant2: null };
}

function exportComparison() {
    if (comparisonData.length === 0) {
        alert('No data to export');
        return;
    }

    const exportData = {
        type: currentComparisonType,
        items: comparisonItems,
        data: comparisonData,
        exported: new Date().toISOString(),
        stats: generateComparisonStats()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentComparisonType}-comparison-${Date.now()}.json`;
    a.click();

    URL.revokeObjectURL(url);
}

// Demo data for offline testing
const DEMO_DATA = {
    pokemon: {
        pikachu: {
            id: 25,
            name: 'pikachu',
            sprites: { front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png' },
            types: [{ type: { name: 'electric' } }],
            stats: [
                { stat: { name: 'hp' }, base_stat: 35 },
                { stat: { name: 'attack' }, base_stat: 55 },
                { stat: { name: 'defense' }, base_stat: 40 },
                { stat: { name: 'speed' }, base_stat: 90 }
            ]
        }
    }
};

// Global function exports
window.startComparison = startComparison;
window.addItem = addItem;
window.addQuickStartItem = addQuickStartItem;
window.loadRandomItem = loadRandomItem;
window.removeItem = removeItem;
window.clearAllItems = clearAllItems;
window.selectForBattle = selectForBattle;
window.startBattle = startBattle;
window.closeDashboard = closeDashboard;
window.exportComparison = exportComparison;