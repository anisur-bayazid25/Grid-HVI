// Initialize map
var map = L.map('map', {
    zoomControl: true
}).setView([23.8103, 90.4125], 11);

// OSM basemap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Color scale (adjust breaks to your data distribution)
function getColor(d) {
    return d > 0.8 ? '#67000d' :
           d > 0.6 ? '#a50f15' :
           d > 0.4 ? '#de2d26' :
           d > 0.2 ? '#fb6a4a' :
                     '#fee5d9';
}

function style(feature) {
    return {
        fillColor: getColor(feature.properties.HVI),
        weight: 0.2,
        opacity: 1,
        color: '#ffffff',
        fillOpacity: 0.8
    };
}

// Highlight on hover
function highlightFeature(e) {
    var layer = e.target;

    layer.setStyle({
        weight: 1,
        color: '#000',
        fillOpacity: 1
    });

    layer.bringToFront();
}

function resetHighlight(e) {
    geojson.resetStyle(e.target);
}

function onEachFeature(feature, layer) {

    layer.on({
        mouseover: highlightFeature,
        mouseout: resetHighlight
    });

    layer.bindPopup(
        "<b>Grid ID:</b> " + feature.properties.id +
        "<br><b>HVI:</b> " + feature.properties.HVI.toFixed(3) +
        "<br><b>Exposure:</b> " + feature.properties.Exposure +
        "<br><b>Sensitivity:</b> " + feature.properties.Sensitivity +
        "<br><b>Adaptive Capacity:</b> " + feature.properties.Adaptive
    );
}

// Load GeoJSON
var geojson;

fetch('data/hvi_grid.geojson')
  .then(response => response.json())
  .then(data => {

      geojson = L.geoJson(data, {
          style: style,
          onEachFeature: onEachFeature
      }).addTo(map);

      map.fitBounds(geojson.getBounds());
  });


// Legend
var legend = L.control({position: 'bottomright'});

legend.onAdd = function (map) {

    var div = L.DomUtil.create('div', 'info legend'),
        grades = [0, 0.2, 0.4, 0.6, 0.8],
        labels = [];

    for (var i = 0; i < grades.length; i++) {
        div.innerHTML +=
            '<i style="background:' + getColor(grades[i] + 0.01) + '"></i> ' +
            grades[i] + (grades[i + 1] ? '&ndash;' + grades[i + 1] + '<br>' : '+');
    }

    return div;
};

legend.addTo(map);