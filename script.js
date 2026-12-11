
// ==========================================================
// WILDFIRE & WILDLIFE HABITAT OVERLAP
// Ashley Teal | Final Web Mapping Project
// ==========================================================


// ==========================================================
// 1. INITIALIZE LEAFLET MAP
// ==========================================================

const map = L.map('map', {
    preferCanvas: true,
    zoomSnap: 0.25
}).setView([39.9, -107.4], 7);

L.tileLayer(
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }
).addTo(map);

const $ = id => document.getElementById(id);


// ==========================================================
// 2. WILDFIRE YEAR SYMBOLOGY
// ==========================================================

const colors = {
    2020: '#fbd7a2',
    2021: '#f5b96f',
    2022: '#ed9347',
    2023: '#df6b32',
    2024: '#c94b27',
    2025: '#a92d24',
    2026: '#741c26'
};


// ==========================================================
// 3. DATA FORMATTING FUNCTIONS
// ==========================================================

const year = p =>
    p.attr_FireDiscoveryDateTime == null
        ? 'Unknown'
        : new Date(
            p.attr_FireDiscoveryDateTime
        ).getUTCFullYear();

const name = p =>
    p.poly_IncidentName ||
    p.attr_IncidentName ||
    'Unnamed fire';

const esc = v =>
    String(v ?? 'Unknown').replace(
        /[&<>"']/g,
        c => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[c])
    );

const num = v =>
    v == null
        ? 'Unavailable'
        : Number(v).toLocaleString('en-US', {
            maximumFractionDigits: 2
        });

const date = v =>
    v == null
        ? 'Unavailable'
        : new Date(v).toISOString().slice(0, 10);

const pct = (a, b) =>
    a != null && b > 0
        ? (100 * a / b).toFixed(2) + '%'
        : 'Unavailable';


// ==========================================================
// 4. MAP LAYER CONFIGURATIONS
// ==========================================================

const configs = [
    {
        id: 'elk',
        title: 'Elk Winter Range',
        file: 'elk_winter_range',
        color: '#387e65',
        on: true
    },
    {
        id: 'deer',
        title: 'Mule Deer Winter Range',
        file: 'deer_winter_range',
        color: '#b49a32',
        on: true
    },
    {
        id: 'fires',
        title: 'Wildfire Perimeters',
        file: 'wildfires',
        color: '#b83d28',
        on: true
    },
    {
        id: 'eo',
        title: 'Elk Winter Range Overlap',
        file: 'elk_overlap',
        color: '#2463a5',
        on: false
    },
    {
        id: 'do',
        title: 'Mule Deer Winter Range Overlap',
        file: 'deer_overlap',
        color: '#8c48a0',
        on: false
    }
];

const data = {};
const layers = {};
const controls = {};

const fireIndex = new Map();

let extent;


// ==========================================================
// 5. INTERACTIVE WILDFIRE POPUPS
// ==========================================================

function firePopup(p) {

    return `
        <h3>${esc(name(p))}</h3>

        <div>
            Discovery Date:
            ${date(p.attr_FireDiscoveryDateTime)}
            <br>

            Fire Out Date:
            ${date(p.attr_FireOutDateTime)}
        </div>

        <hr>

        <div class="stat">
            Wildfire Acres (NW Region)
            <b>${num(p.Fire_Acres)}</b>
        </div>

        <div class="stat">
            Elk Overlap Acres
            <b>${num(p.SUM_Elk_Acres)}</b>
        </div>

        <div class="stat">
            Elk Overlap Percentage
            <b>
                ${pct(p.SUM_Elk_Acres, p.Fire_Acres)}
            </b>
        </div>

        <div class="stat">
            Mule Deer Overlap Acres
            <b>${num(p.SUM_Deer_Acres)}</b>
        </div>

        <div class="stat">
            Mule Deer Overlap Percentage
            <b>
                ${pct(p.SUM_Deer_Acres, p.Fire_Acres)}
            </b>
        </div>

        <p class="muted">
            Mapped winter range overlap does not
            necessarily indicate habitat loss.
        </p>
    `;
}


// ==========================================================
// 6. HABITAT POLYGON AREA ESTIMATION
// ==========================================================

// Estimates habitat polygon area using geographic coordinates.
// Wildfire statistics use acreage calculated in ArcGIS Pro.

function ringArea(r) {

    let s = 0;

    for (let i = 0; i < r.length - 1; i++) {

        const a = r[i];
        const b = r[i + 1];

        s +=
            (b[0] - a[0]) * Math.PI / 180 *
            (
                Math.sin(a[1] * Math.PI / 180) +
                Math.sin(b[1] * Math.PI / 180)
            );
    }

    return Math.abs(s) * 6371008.8 ** 2 / 2;
}


function habitatArea(g) {

    const polys =
        g.type === 'Polygon'
            ? [g.coordinates]
            : g.coordinates;

    return polys.reduce(
        (s, p) =>
            s + ringArea(p[0]) -
            p.slice(1).reduce(
                (a, r) => a + ringArea(r), 0
            ),
        0
    ) / 4046.8564224;
}


// ==========================================================
// 7. DISPLAY AND FILTER MAP LAYERS
// ==========================================================

function render(c) {

    if (layers[c.id]) {
        map.removeLayer(layers[c.id]);
    }

    const filtered =
        ['fires', 'eo', 'do'].includes(c.id);

    if (c.id === 'fires') {
        fireIndex.clear();
    }

    layers[c.id] = L.geoJSON(data[c.id], {

        // Filter wildfire and overlap layers by year.

        filter: f =>
            !filtered ||
            $('year').value === 'all' ||
            String(year(f.properties)) ===
                $('year').value,


        // Apply symbology to each spatial feature.

        style: f => ({

            color:
                c.id === 'fires'
                    ? '#803522'
                    : c.color,

            fillColor:
                c.id === 'fires'
                    ? colors[year(f.properties)] || '#888'
                    : c.color,

            weight:
                c.id === 'fires' ? 1.4 : 1,

            fillOpacity:
                c.id === 'fires'
                    ? 0.75
                    : filtered
                        ? 0.55
                        : 0.25
        }),


        // Create interactive popups for each feature.

        onEachFeature: (f, l) => {

            const p = f.properties;

            if (c.id === 'fires') {

                l.bindPopup(firePopup(p));

                l.bindTooltip(esc(name(p)), {
                    permanent: $('labels').checked,
                    direction: 'center',
                    className: 'firelabel'
                });

                fireIndex.set(p.OBJECTID, l);

            } else if (filtered) {

                l.bindPopup(`
                    <b>${esc(name(p))}</b>

                    <p>
                        ${c.title}:
                        ${num(p.Elk_Acres ?? p.Deer_Acres)}
                        acres
                    </p>
                `);

            } else {

                l.bindPopup(`
                    <b>${c.title}</b>

                    <p>
                        Approximate Polygon Area:
                        ${num(habitatArea(f.geometry))}
                        acres
                    </p>

                    <p>
                        Source: Colorado Parks and Wildlife
                    </p>
                `);
            }
        }
    });


    if (controls[c.id].checked) {
        layers[c.id].addTo(map);
    }
}


// ==========================================================
// 8. WILDFIRE SEARCH FUNCTION
// ==========================================================

function search() {

    const q = $('search').value
        .trim()
        .toLowerCase();

    $('results').replaceChildren();

    if (!q) return;


    // Loop through wildfire records to find matching names.

    for (const l of fireIndex.values()) {

        const p = l.feature.properties;

        if (!name(p).toLowerCase().includes(q)) {
            continue;
        }

        const b = document.createElement('button');

        b.textContent =
            `${name(p)} (${year(p)})`;


        // Click event zooms to the selected wildfire.

        b.onclick = () => {

            controls.fires.checked = true;

            if (!map.hasLayer(layers.fires)) {
                layers.fires.addTo(map);
            }

            map.fitBounds(l.getBounds(), {
                maxZoom: 15,
                padding: [35, 35]
            });

            l.openPopup();
        };

        $('results').append(b);
    }


    if (!$('results').children.length) {

        $('results').textContent =
            'No matching fires in selected year.';
    }
}


// ==========================================================
// 9. DYNAMIC ACREAGE STATISTICS
// ==========================================================

function refresh() {

    // Refresh all map layers.

    for (const c of configs) {
        render(c);
    }

    let totalFire = 0;
    let totalElk = 0;
    let totalDeer = 0;


    // Loop through selected wildfire records
    // and calculate cumulative acreage totals.

    for (const layer of fireIndex.values()) {

        const p = layer.feature.properties;

        totalFire += Number(p.Fire_Acres) || 0;

        totalElk += Number(p.SUM_Elk_Acres) || 0;

        totalDeer += Number(p.SUM_Deer_Acres) || 0;
    }


    // Update the HTML summary statistics.

    $('count').textContent =
        `${fireIndex.size} wildfire perimeter records`;

    $('totalFire').textContent =
        Math.round(totalFire).toLocaleString() +
        ' acres';

    $('totalElk').textContent =
        Math.round(totalElk).toLocaleString() +
        ' acres';

    $('totalDeer').textContent =
        Math.round(totalDeer).toLocaleString() +
        ' acres';

    search();
}


// ==========================================================
// 10. LOAD DATA AND INITIALIZE APPLICATION
// ==========================================================

async function init() {

    try {

        // Populate the year dropdown and legend.

        for (const [y, color] of Object.entries(colors)) {

            const opt = document.createElement('option');

            opt.value = y;
            opt.textContent = y;

            $('year').append(opt);


            const row = document.createElement('span');

            row.className = 'legendrow';

            row.innerHTML = `
                <i class="swatch"
                   style="background:${color}">
                </i>
                ${y}
            `;

            $('legend').append(row);
        }


        // Create layer toggle controls.

        for (const c of configs) {

            const label = document.createElement('label');

            const check = document.createElement('input');

            check.type = 'checkbox';
            check.checked = c.on;

            controls[c.id] = check;

            label.append(check);


            const sw = document.createElement('span');

            sw.className = 'swatch';
            sw.style.background = c.color;

            label.append(
                sw,
                document.createTextNode(c.title)
            );

            $('layers').append(label);


            // Layer toggle event listener.

            check.addEventListener('change', () => {

                if (!layers[c.id]) return;

                if (check.checked) {
                    layers[c.id].addTo(map);
                } else {
                    map.removeLayer(layers[c.id]);
                }
            });
        }


        // Load all five GeoJSON files.

        await Promise.all(

            configs.map(async c => {

                const r = await fetch(
                    `data/${c.file}.geojson`
                );

                if (!r.ok) {
                    throw Error(
                        c.file + ' could not load'
                    );
                }

                data[c.id] = await r.json();
            })
        );


        // Display all wildfire years by default.

        $('year').value = 'all';

        refresh();


        // Set initial map extent.

        extent = layers.elk.getBounds()
            .extend(layers.deer.getBounds())
            .extend(layers.fires.getBounds());

        map.fitBounds(extent, {
            padding: [25, 25]
        });


// ==========================================================
// 11. EVENT LISTENERS
// ==========================================================

        // Update layers and statistics when year changes.

        $('year').addEventListener(
            'change',
            refresh
        );


        // Turn wildfire name labels on or off.

        $('labels').addEventListener('change', () => {

            render(configs[2]);

            search();
        });


        // Update search results as the user types.

        $('search').addEventListener(
            'input',
            search
        );


        // Reset the map to its original extent.

        $('reset').addEventListener('click', () => {

            map.fitBounds(extent, {
                padding: [25, 25]
            });
        });


        $('status').textContent =
            'All spatial data loaded successfully.';


    } catch (e) {

        $('status').textContent =
            'Unable to load map data: ' +
            e.message +
            ' — Open using Live Server or GitHub Pages.';

        console.error(e);
    }
}


// ==========================================================
// 12. START APPLICATION
// ==========================================================

init();
