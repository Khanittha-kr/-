// 1. เรียกใช้แผนที่
var map = L.map('map').setView([13.7563, 100.5018], 11);

// 2. Basemap
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

// 3. ฟังก์ชันสำหรับสร้าง Popup เมื่อคลิก
function onEachFeature(feature, layer) {
    if (feature.properties) {
        // ใช้ชื่อคอลัมน์ที่ตรงกับในไฟล์ GeoJSON ของคุณ
        let stationName = feature.properties.name || "สถานีรถไฟฟ้า";
        let stationId = feature.properties.id_station || "N/A";
        let stationLoc = feature.properties.location || "กรุงเทพมหานคร";

        // สร้างเนื้อหา Popup
        let popupContent = `
            <div style="font-family: 'Sarabun', sans-serif; min-width: 200px;">
                <strong style="color: #27ae60; font-size: 16px;">🚉 ${stationName}</strong>
                <hr style="margin: 8px 0;">
                <p style="margin: 5px 0;"><b>รหัสสถานี:</b> ${stationId}</p>
                <p style="margin: 5px 0; font-size: 12px; color: #666;">${stationLoc}</p>
                <p style="margin-top: 10px; font-size: 11px; color: #e74c3c;">* วงกลมแสดงรัศมีเข้าถึง 800 เมตร</p>
            </div>
        `;
        layer.bindPopup(popupContent);
    }
}

// 4. สร้างกลุ่มเลเยอร์รอไว้ (Layer Groups)
const stationLayer = L.layerGroup();
const landUseLayer = L.layerGroup();
const roadLayer = L.layerGroup();

// --- วัตถุประสงค์ที่ 1: สถานีรถไฟฟ้า (mrt_station) ---
fetch('data/mrt_station.geojson')
    .then(res => res.json())
    .then(data => {
        L.geoJSON(data, {
            pointToLayer: function (feature, latlng) {
                return L.circle(latlng, {
                    radius: 800,
                    color: '#27ae60',
                    fillOpacity: 0.2
                });
            },
            onEachFeature: onEachFeature
        }).addTo(stationLayer); // ใส่ในกลุ่ม stationLayer
    });

// --- วัตถุประสงค์ที่ 2: การใช้ประโยชน์ที่ดิน (LU_BKK_2566) ---
fetch('data/LU_BKK_2566.geojson')
    .then(res => res.json())
    .then(data => {
        L.geoJSON(data, {
            style: function(feature) {
                if (feature.properties.LU_CODE === 'พ.') {
                    return { color: "#f1c40f", weight: 1, fillOpacity: 0.5 };
                }
                return { color: "#bdc3c7", weight: 0.5, fillOpacity: 0.1 };
            },
            onEachFeature: onEachFeature
        }).addTo(landUseLayer); // ใส่ในกลุ่ม landUseLayer
    });

// --- วัตถุประสงค์ที่ 3: ถนน (THA_roads) ---
fetch('data/THA_roads.geojson')
    .then(res => res.json())
    .then(data => {
        L.geoJSON(data, {
            style: { color: "#34495e", weight: 1 },
            onEachFeature: onEachFeature
        }).addTo(roadLayer); // ใส่ในกลุ่ม roadLayer
    });

// 5. สร้างตัวควบคุมการเปิด-ปิดเลเยอร์ (Layer Control)
const overlayMaps = {
    "🚉 สถานีรถไฟฟ้า (800m)": stationLayer,
    "🏘️ การใช้ประโยชน์ที่ดิน": landUseLayer,
    "🛣️ เส้นทางถนน": roadLayer
};

// นำ Control ไปวางบนแผนที่
L.control.layers(null, overlayMaps, { collapsed: false }).addTo(map);

// สั่งให้เลเยอร์บางส่วนแสดงผลทันทีเมื่อเปิดเว็บ
stationLayer.addTo(map);
landUseLayer.addTo(map);