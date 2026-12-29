// The web page shown inside the map WebViews: MapLibre GL drawing OpenFreeMap
// tiles (OpenStreetMap data). Neither needs an API key.

export type MapPin = {
    id: string;
    title: string;
    date: string;
    latitude: number;
    longitude: number;
};

export type MapData = {
    pins: MapPin[];
    user?: { latitude: number; longitude: number };
};

// Gives the page a normal https origin. Nothing is loaded from it.
export const MAP_BASE_URL = "https://localhost/";

const MAPLIBRE = "https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl";
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

// JSON that is safe inside a <script> tag, whatever users type in a title.
const toScriptJson = (value: unknown) =>
    JSON.stringify(value)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");

// Script that hands new pins or a new location to a page that is already open.
export const updateMapScript = (data: MapData) =>
    `window.updateMap(${toScriptJson(data)}); true;`;

export const createMapHtml = (data: MapData, interactive: boolean) => `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<script>
    function send(message) {
        if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(message));
    }
</script>
<link rel="stylesheet" href="${MAPLIBRE}.css" crossorigin="anonymous"
    integrity="sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK">
<script src="${MAPLIBRE}.js" crossorigin="anonymous" onerror="send({ type: 'error' })"
    integrity="sha384-X6kbdejl82fAIaiA17OIV7LfhWyT6rQvwuUjE6h1+vcrMM+DMjVkzy6lgHDrNksF"></script>
<style>
    html, body, #map { margin: 0; width: 100%; height: 100%; }
    body { font-family: -apple-system, Roboto, sans-serif; }
    .popup { border: 0; padding: 4px 12px 4px 4px; background: none; text-align: left; font: inherit; }
    .popup b { display: block; font-size: 17px; color: #111827; }
    .popup span { font-size: 13px; color: #6b7280; }
    .user { width: 16px; height: 16px; border-radius: 50%; background: #2563eb; border: 3px solid #fff; box-shadow: 0 0 4px rgba(0, 0, 0, .5); }
    ${interactive ? "" : ".maplibregl-ctrl-attrib { font-size: 8px; line-height: 12px; }"}
</style>
</head>
<body>
<div id="map"></div>
<script>
    let map, userMarker;
    let pinMarkers = [];
    let centred = null; // what the view was last centred on: "pins" or "user"

    function popupFor(pin) {
        const button = document.createElement("button");
        button.className = "popup";
        const title = document.createElement("b");
        title.textContent = pin.title;
        const date = document.createElement("span");
        date.textContent = pin.date;
        button.append(title, date);
        button.onclick = () => send({ type: "open", id: pin.id });
        return new maplibregl.Popup({ offset: 36, focusAfterOpen: false }).setDOMContent(button);
    }

    window.updateMap = ({ pins, user }) => {
        if (!map) return;

        pinMarkers.forEach((marker) => marker.remove());
        pinMarkers = pins.map((pin) => {
            const marker = new maplibregl.Marker({ color: "#ef4444" }).setLngLat([pin.longitude, pin.latitude]);
            if (${interactive}) marker.setPopup(popupFor(pin));
            return marker.addTo(map);
        });

        if (user) {
            const position = [user.longitude, user.latitude];
            if (!userMarker) {
                const dot = document.createElement("div");
                dot.className = "user";
                userMarker = new maplibregl.Marker({ element: dot }).setLngLat(position).addTo(map);
            }
            userMarker.setLngLat(position);
        }

        // Only move the view when something better to centre on turns up,
        // so refreshing the pins never undoes the user's own panning.
        if (user && centred !== "user") {
            centred = "user";
            map.jumpTo({ center: [user.longitude, user.latitude], zoom: 15 });
        } else if (pins.length && !centred) {
            centred = "pins";
            const bounds = new maplibregl.LngLatBounds();
            pins.forEach((pin) => bounds.extend([pin.longitude, pin.latitude]));
            map.fitBounds(bounds, { padding: 60, maxZoom: 15, animate: false });
        }
    };

    try {
        map = new maplibregl.Map({
            container: "map",
            style: "${MAP_STYLE}",
            center: [103.82, 1.35],
            zoom: 9,
            interactive: ${interactive},
            attributionControl: { compact: true },
        });
        if (${interactive}) map.addControl(new maplibregl.NavigationControl({ showCompass: false }));
        window.updateMap(${toScriptJson(data)});
        send({ type: "ready" });
    } catch (error) {
        send({ type: "error" });
    }
</script>
</body>
</html>`;
