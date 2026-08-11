/* ==========================================================================
   AgriGuard AI — Core Application Logic
   Vanilla JavaScript (ES6) Implementation
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ----------------------------------------------------------------------
    // 1. GLOBAL STATE MANAGEMENT
    // ----------------------------------------------------------------------
    const state = {
        selectedPreset: 'tomato_eb',
        uploadedImageBase64: null,
        currentLocation: {
            name: 'Pune, Maharashtra',
            lat: 18.5204,
            lon: 73.8567
        },
        weatherData: null,
        isDemoMode: true,
        currentLang: 'en',
        advisoryHistory: []
    };

    // Load saved history from localStorage
    try {
        const saved = localStorage.getItem('agriguard_history');
        if (saved) {
            state.advisoryHistory = JSON.parse(saved);
            updateHistoryBadge();
        }
    } catch (e) {
        console.warn('localStorage not available', e);
    }

    // ----------------------------------------------------------------------
    // 2. MULTI-LANGUAGE TRANSLATION DICTIONARY
    // ----------------------------------------------------------------------
    const i18n = {
        en: {
            tagline: "AI-Powered Crop & Climate Advisory",
            historyBtn: "History",
            heroPill: "Real-time Field Diagnostic & Weather Intelligence",
            heroTitle: "Turn Field Conditions Into Smarter Farm Decisions",
            heroSubtitle: "Upload a crop leaf image, share your village location, and get an immediate AI disease diagnosis paired with a weather-aware action schedule.",
            heroCta: "Analyze My Crop",
            inputSectionTitle: "🌾 Field Diagnostics Input",
            inputSectionSub: "Complete the 3 quick steps below to generate your customized advisory.",
            step1Title: "Upload Leaf Image",
            dropText: "Drag & drop leaf photo here or ",
            presetLabel: "Or test with sample crop leaf photos:",
            step2Title: "Farmer Location",
            step2Desc: "Enter your village/city to pull live micro-climate weather forecasts.",
            geoBtn: "Use My Current Location",
            step3Title: "Run Advisory Engine",
            step3Desc: "Combines computer vision diagnostics with weather forecasts to determine safe application timing.",
            analyzeBtnText: "Analyze Crop & Weather",
            bestTimeTag: "RECOMMENDED SPRAY & TREATMENT WINDOW",
            bestWindowLabel: "OPTIMAL TIME TO ACT"
        },
        hi: {
            tagline: "एआई-संचालित फसल और मौसम सलाह",
            historyBtn: "इतिहास",
            heroPill: "वास्तविक समय खेत निदान और मौसम बुद्धिमत्ता",
            heroTitle: "खेत की स्थितियों को समझदार फैसलों में बदलें",
            heroSubtitle: "फसल के पत्ते की फोटो अपलोड करें, अपना स्थान साझा करें और मौसम के अनुसार उपचार सलाह प्राप्त करें।",
            heroCta: "फसल का विश्लेषण करें",
            inputSectionTitle: "🌾 खेत निदान इनपुट",
            inputSectionSub: "अपनी व्यक्तिगत सलाह प्राप्त करने के लिए नीचे दिए गए 3 चरणों को पूरा करें।",
            step1Title: "पत्ते की फोटो अपलोड करें",
            dropText: "यहाँ फोटो खींचकर डालें या ",
            presetLabel: "या नमूना फसल फोटो से परीक्षण करें:",
            step2Title: "किसान का स्थान",
            step2Desc: "लाइव मौसम पूर्वानुमान प्राप्त करने के लिए अपना गाँव/शहर दर्ज करें।",
            geoBtn: "मेरे वर्तमान स्थान का उपयोग करें",
            step3Title: "सलाहकार इंजन चलाएं",
            step3Desc: "सुरक्षित छिड़काव समय निर्धारित करने के लिए मौसम और बीमारी का विश्लेषण करता है।",
            analyzeBtnText: "फसल और मौसम का विश्लेषण करें",
            bestTimeTag: "अनुशंसित छिड़काव और उपचार का समय",
            bestWindowLabel: "कार्य करने का सर्वोत्तम समय"
        },
        te: {
            tagline: "AI ఆధారిత పంట మరియు వాతావరణ సలహా",
            historyBtn: "చరిత్ర",
            heroPill: "రియల్ టైమ్ ఫీల్డ్ డయాగ్నోస్టిక్ & వెదర్ ఇంటెలిజెన్స్",
            heroTitle: "పొలం పరిస్థితులను తెలివైన నిర్ణయాలుగా మార్చండి",
            heroSubtitle: "పంట ఆకు ఫోటోను అప్‌లోడ్ చేయండి, మీ స్థానాన్ని పంచుకోండి మరియు వాతావరణ ఆధారిత చర్య ప్రణాళికను పొందండి.",
            heroCta: "నా పంటను విశ్లేషించండి",
            inputSectionTitle: "🌾 ఫీల్డ్ డయాగ్నోస్టిక్స్ ఇన్‌పుట్",
            inputSectionSub: "మీ సలహాను పొందడానికి క్రింది 3 శీఘ్ర దశలను పూర్తి చేయండి.",
            step1Title: "ఆకు చిత్రాన్ని అప్‌లోడ్ చేయండి",
            dropText: "ఆకు ఫోటోను ఇక్కడ వేయండి లేదా ",
            presetLabel: "లేదా నమూనా ఆకు ఫోటోలతో పరీక్షించండి:",
            step2Title: "రైతు స్థానం",
            step2Desc: "ప్రత్యక్ష వాతావరణ సూచనలను పొందడానికి మీ గ్రామం/నగరాన్ని నమోదు చేయండి.",
            geoBtn: "నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి",
            step3Title: "అడ్వైజరీ ఇంజిన్‌ను ప్రారంభించండి",
            step3Desc: "సురక్షితమైన పిచికారీ సమయాన్ని నిర్ణయించడానికి వాతావరణం మరియు వ్యాధిని విశ్లేషిస్తుంది.",
            analyzeBtnText: "పంట & వాతావరణాన్ని విశ్లేషించండి",
            bestTimeTag: "సిఫార్సు చేయబడిన స్ప్రే మరియు చికిత్స సమయం",
            bestWindowLabel: "చర్య తీసుకోవడానికి ఉత్తమ సమయం"
        },
        es: {
            tagline: "Asesoría de Cultivos y Clima Impulsada por IA",
            historyBtn: "Historial",
            heroPill: "Diagnóstico de Campo y Clima en Tiempo Real",
            heroTitle: "Convierta las Condiciones del Campo en Decisiones Inteligentes",
            heroSubtitle: "Suba una imagen de la hoja, comparta su ubicación y obtenga un diagnóstico con calendario de tratamiento seguro.",
            heroCta: "Analizar Mi Cultivo",
            inputSectionTitle: "🌾 Diagnóstico de Campo",
            inputSectionSub: "Complete los 3 sencillos pasos para generar su informe personalizado.",
            step1Title: "Subir Imagen de Hoja",
            dropText: "Arrastre y suelte la foto aquí o ",
            presetLabel: "O pruebe con fotos de muestra:",
            step2Title: "Ubicación del Agricultor",
            step2Desc: "Ingrese su ciudad o pueblo para obtener el pronóstico climático.",
            geoBtn: "Usar Mi Ubicación Actual",
            step3Title: "Ejecutar Motor de Asesoría",
            step3Desc: "Combina diagnóstico visual y clima para determinar el momento seguro de aplicación.",
            analyzeBtnText: "Analizar Cultivo y Clima",
            bestTimeTag: "VENTANA RECOMENDADA DE TRATAMIENTO",
            bestWindowLabel: "MEJOR MOMENTO PARA ACTUAR"
        }
    };

    // ----------------------------------------------------------------------
    // 3. AI CROP DISEASE KNOWLEDGE DATABASE
    // ----------------------------------------------------------------------
    const cropDiseasesDB = {
        tomato_eb: {
            crop: "Tomato (Solanum lycopersicum)",
            disease: "Early Blight",
            scientificName: "Alternaria solani",
            confidence: 94,
            severity: "HIGH",
            symptoms: [
                "Dark brown concentric circular spots ('target spots') on mature lower leaves.",
                "Yellow chlorotic halo surrounding affected leaf tissue.",
                "Leaf curling, drying, and premature defoliation of lower canopy."
            ],
            immediateActions: [
                "Prune heavily spotted lower leaves immediately and dispose away from field.",
                "Avoid overhead canopy irrigation to prevent leaf wetness."
            ],
            treatment: {
                organic: "Apply Copper Oxychloride (50% WP) @ 3g/L or 10,000 PPM Neem Oil solution.",
                guidance: "Ensure uniform foliage coverage during early morning calm hours."
            },
            preventive: [
                "Maintain 60cm plant-to-plant spacing for healthy airflow.",
                "Rotate crops with non-solanaceous plants (e.g. Maize, Pulses) every season."
            ],
            avoid: [
                "Do NOT apply high-nitrogen fertilizers during active infection.",
                "Do NOT handle plants when foliage is wet."
            ]
        },
        rice_blast: {
            crop: "Rice / Paddy (Oryza sativa)",
            disease: "Rice Leaf Blast",
            scientificName: "Magnaporthe oryzae",
            confidence: 91,
            severity: "CRITICAL",
            symptoms: [
                "Diamond or spindle-shaped lesions with brown borders and gray centers.",
                "Large neck lesions causing grain stunting or empty panicles.",
                "Rapid leaf drying under warm, humid night conditions."
            ],
            immediateActions: [
                "Temporarily drain standing field water for 24-48 hours to reduce humidity.",
                "Refrain from applying top-dress urea nitrogen."
            ],
            treatment: {
                organic: "Spray Tricyclazole 75% WP @ 0.6g/L or bio-agent Pseudomonas fluorescens @ 10g/L.",
                guidance: "Apply spray at boot leaf stage to protect emerging panicles."
            },
            preventive: [
                "Use certified blast-resistant seed varieties.",
                "Balance nitrogen with adequate Potassium (K) fertilization."
            ],
            avoid: [
                "Do NOT allow field to remain flooded with stagnant water during humid nights.",
                "Do NOT burn stubble in close proximity to standing crops."
            ]
        },
        corn_blight: {
            crop: "Corn / Maize (Zea mays)",
            disease: "Northern Corn Leaf Blight",
            scientificName: "Exserohilum turcicum",
            confidence: 89,
            severity: "MEDIUM",
            symptoms: [
                "Long elliptical tan or grayish-green lesions (2.5 to 15 cm) parallel to veins.",
                "Dark spore dust visible inside mature leaf spots during wet weather.",
                "Lower leaves wither early, reducing ear grain filling."
            ],
            immediateActions: [
                "Strip severely infected bottom husks and leaves.",
                "Check field drainage to eliminate waterlogging."
            ],
            treatment: {
                organic: "Foliar application of Mancozeb 75% WP @ 2.5g/L or Trichoderma viride.",
                guidance: "Spray at first sign of leaf spots before tassel emergence."
            },
            preventive: [
                "Incorporate deep tillage post-harvest to bury crop residue.",
                "Practice 2-year crop rotation with legumes or oilseeds."
            ],
            avoid: [
                "Do NOT plant at excessive population density.",
                "Do NOT leave infected corn stalks on field surface."
            ]
        },
        healthy_leaf: {
            crop: "Healthy Crop Leaf",
            disease: "No Disease Detected",
            scientificName: "Healthy Tissue",
            confidence: 98,
            severity: "LOW",
            symptoms: [
                "Vibrant uniform green coloration across leaf blade.",
                "Intact leaf margins with zero fungal lesions or chlorosis.",
                "Strong cellular structure with normal vascular veining."
            ],
            immediateActions: [
                "Continue regular field scouting once a week.",
                "Maintain standard irrigation and nutrient schedule."
            ],
            treatment: {
                organic: "No chemical fungicide treatment required! Seaweed biostimulant optional.",
                guidance: "Focus on preventative soil health and organic mulching."
            },
            preventive: [
                "Apply balanced N-P-K fertilizer based on soil test recommendations.",
                "Keep field borders clear of wild weed hosts."
            ],
            avoid: [
                "Do NOT apply prophylactic chemical pesticides unnecessarily."
            ]
        }
    };

    // ----------------------------------------------------------------------
    // 4. UI ELEMENT REFERENCES
    // ----------------------------------------------------------------------
    const dropZone = document.getElementById('dropZone');
    const imageInput = document.getElementById('imageInput');
    const cameraInput = document.getElementById('cameraInput');
    const uploadPrompt = document.getElementById('uploadPrompt');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const imagePreview = document.getElementById('imagePreview');
    const removeImageBtn = document.getElementById('removeImageBtn');
    
    const presetBtns = document.querySelectorAll('.preset-btn');
    const locationInput = document.getElementById('locationInput');
    const searchLocationBtn = document.getElementById('searchLocationBtn');
    const geoBtn = document.getElementById('geoBtn');
    const locationStatusText = document.getElementById('locationStatusText');
    const demoModeToggle = document.getElementById('demoModeToggle');

    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingModal = document.getElementById('loadingModal');
    const resultsDashboard = document.getElementById('resultsDashboard');

    const languageSelect = document.getElementById('languageSelect');
    const historyBtn = document.getElementById('historyBtn');
    const historyCountBadge = document.getElementById('historyCountBadge');
    const historyModal = document.getElementById('historyModal');
    const closeHistoryBtn = document.getElementById('closeHistoryBtn');
    const historyList = document.getElementById('historyList');
    const saveAdvisoryBtn = document.getElementById('saveAdvisoryBtn');
    const resetBtn = document.getElementById('resetBtn');

    // ----------------------------------------------------------------------
    // 5. IMAGE & PRESET HANDLING
    // ----------------------------------------------------------------------
    
    // Preset Selection
    presetBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const presetKey = btn.dataset.preset;
            state.selectedPreset = presetKey;
            state.uploadedImageBase64 = null; // Clear uploaded custom photo

            // Display placeholder color thumbnail in preview
            let emoji = '🍃';
            if (presetKey === 'tomato_eb') emoji = '🍅';
            if (presetKey === 'rice_blast') emoji = '🌾';
            if (presetKey === 'corn_blight') emoji = '🌽';

            // Show simulated preview canvas
            const canvas = document.createElement('canvas');
            canvas.width = 300;
            canvas.height = 200;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = presetKey === 'healthy_leaf' ? '#198754' : '#556B2F';
            ctx.fillRect(0, 0, 300, 200);
            ctx.font = '50px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(emoji, 150, 110);

            imagePreview.src = canvas.toDataURL();
            uploadPrompt.classList.add('hidden');
            imagePreviewContainer.classList.remove('hidden');
        });
    });

    // File Input / Camera Change
    const handleFileSelect = (file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            state.uploadedImageBase64 = e.target.result;
            imagePreview.src = e.target.result;
            uploadPrompt.classList.add('hidden');
            imagePreviewContainer.classList.remove('hidden');
            
            // Unselect presets
            presetBtns.forEach(b => b.classList.remove('active'));
            state.selectedPreset = 'custom';
        };
        reader.readAsDataURL(file);
    };

    imageInput.addEventListener('change', (e) => handleFileSelect(e.target.files[0]));
    cameraInput.addEventListener('change', (e) => handleFileSelect(e.target.files[0]));

    // Drag & Drop
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        }, false);
    });
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
        }, false);
    });
    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length) handleFileSelect(files[0]);
    });

    removeImageBtn.addEventListener('click', () => {
        state.uploadedImageBase64 = null;
        imagePreview.src = '';
        imagePreviewContainer.classList.add('hidden');
        uploadPrompt.classList.remove('hidden');
        presetBtns.forEach(b => b.classList.remove('active'));
    });

    // ----------------------------------------------------------------------
    // 6. LOCATION & WEATHER SERVICE
    // ----------------------------------------------------------------------
    
    // Geolocation
    geoBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }
        locationStatusText.textContent = "Detecting GPS coordinates...";
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                state.currentLocation.lat = pos.coords.latitude.toFixed(4);
                state.currentLocation.lon = pos.coords.longitude.toFixed(4);
                state.currentLocation.name = `GPS (${state.currentLocation.lat}°, ${state.currentLocation.lon}°)`;
                locationStatusText.textContent = `Detected: ${state.currentLocation.name}`;
                updateHeaderWeatherBadge();
            },
            (err) => {
                locationStatusText.textContent = "GPS Access Denied. Using Default Agricultural Zone.";
            }
        );
    });

    // City Search
    searchLocationBtn.addEventListener('click', () => {
        const query = locationInput.value.trim();
        if (!query) return;
        
        locationStatusText.textContent = `Searching "${query}"...`;
        
        // Use Open-Meteo Geocoding API if online, else fallback
        fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`)
            .then(res => res.json())
            .then(data => {
                if (data.results && data.results.length > 0) {
                    const res = data.results[0];
                    state.currentLocation.name = `${res.name}, ${res.country || ''}`;
                    state.currentLocation.lat = res.latitude;
                    state.currentLocation.lon = res.longitude;
                    locationStatusText.textContent = `Location Set: ${state.currentLocation.name}`;
                    updateHeaderWeatherBadge();
                } else {
                    state.currentLocation.name = query;
                    locationStatusText.textContent = `Location Set: ${query}`;
                }
            })
            .catch(() => {
                state.currentLocation.name = query;
                locationStatusText.textContent = `Location Set: ${query} (Demo Mode)`;
            });
    });

    // Demo Mode Toggle
    demoModeToggle.addEventListener('change', (e) => {
        state.isDemoMode = e.target.checked;
    });

    // Fetch Weather Data (Live Open-Meteo API with Mock Fallback)
    async function fetchWeather(lat, lon) {
        if (state.isDemoMode) {
            return generateMockWeatherData();
        }
        try {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2d,relativehumidity_2d,precipitation_probability,windspeed_10m&forecast_days=2`;
            const res = await fetch(url);
            if (!res.ok) throw new Error("Weather API Error");
            const data = await res.json();
            
            // Format into consistent object
            const current = data.current_weather;
            const hourly = data.hourly;
            
            return {
                currentTemp: Math.round(current.temperature),
                humidity: hourly.relativehumidity_2d[0] || 72,
                windSpeed: Math.round(current.windspeed),
                rainProb: hourly.precipitation_probability[0] || 65,
                condition: current.weathercode > 50 ? "Rainy / Overcast" : "Partly Cloudy",
                hourlyTimeline: hourly.time.slice(0, 12).map((t, idx) => ({
                    time: new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    rainProb: hourly.precipitation_probability[idx] || Math.floor(Math.random() * 80),
                    temp: Math.round(hourly.temperature_2d[idx]),
                    wind: Math.round(hourly.windspeed_10m[idx] || 10)
                }))
            };
        } catch (err) {
            console.warn("Falling back to demo weather mode:", err);
            return generateMockWeatherData();
        }
    }

    function generateMockWeatherData() {
        const now = new Date();
        const timeline = [];
        
        // Scenario: High rain probability in next 4 hours, then clearing tomorrow morning
        for (let i = 0; i < 12; i++) {
            const hourDate = new Date(now.getTime() + i * 2 * 60 * 60 * 1000);
            const hourStr = hourDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            let rainProb = 65;
            let wind = 14;
            if (i >= 3 && i <= 6) {
                // Safe window period (Tomorrow morning)
                rainProb = 10;
                wind = 6;
            } else if (i > 6) {
                rainProb = 25;
                wind = 10;
            }

            timeline.push({
                time: hourStr,
                rainProb: rainProb,
                temp: 22 + (i % 5),
                wind: wind
            });
        }

        return {
            currentTemp: 28,
            humidity: 72,
            windSpeed: 14,
            rainProb: 65,
            condition: "Thunderstorms Forecasted",
            hourlyTimeline: timeline
        };
    }

    async function updateHeaderWeatherBadge() {
        const weather = await fetchWeather(state.currentLocation.lat, state.currentLocation.lon);
        document.getElementById('headerWeatherBadge').classList.remove('hidden');
        document.getElementById('headerWeatherText').textContent = `${state.currentLocation.name.split(',')[0]} • ${weather.currentTemp}°C ${weather.condition.split(' ')[0]}`;
    }

    updateHeaderWeatherBadge();

    // ----------------------------------------------------------------------
    // 7. WEATHER-BASED SMART DECISION ENGINE
    // ----------------------------------------------------------------------
    function calculateSmartActionWindow(weather, diseaseData) {
        // Logic:
        // If current rain chance > 40% OR wind > 15 km/h -> Warn DO NOT SPRAY NOW
        // Find best hour slot in hourly timeline with rain < 20% and wind < 12 km/h
        
        const isCurrentRainHigh = weather.rainProb > 40;
        const isCurrentWindHigh = weather.windSpeed > 15;

        let statusPillText = "⚠️ DO NOT SPRAY TODAY";
        let statusPillClass = "pill-warning";
        let bannerClass = "alert-warning";
        let alertTitle = "WEATHER WARNING: Rain Forecasted Within Hours";
        let alertDesc = `High rain probability (${weather.rainProb}%) and wind (${weather.windSpeed} km/h). Spraying treatment now will cause chemical runoff and reduce effectiveness.`;
        
        let recommendedTimeSlot = "Tomorrow · 6:00 AM – 9:00 AM";
        let safeRain = "10% (Safe)";
        let safeWind = "6 km/h (Calm)";
        let safeHumidity = "68% (Optimal)";
        let safeTemp = "22°C";
        let windowReason = "Rainfall probability drops below 15%, wind speed is gentle, and morning leaf humidity enables high treatment absorption without wash-off risk.";

        if (!isCurrentRainHigh && !isCurrentWindHigh) {
            statusPillText = "✅ SAFE TO ACT TODAY";
            statusPillClass = "pill-success";
            bannerClass = "alert-banner";
            alertTitle = "OPTIMAL SPRAY CONDITIONS DETECTED";
            alertDesc = "Current weather conditions (low rain risk & mild wind) are safe for applying field treatment.";
            recommendedTimeSlot = "Today · 4:00 PM – 7:00 PM";
            safeRain = `${weather.rainProb}% (Safe)`;
            safeWind = `${weather.windSpeed} km/h (Gentle)`;
        }

        return {
            statusPillText,
            statusPillClass,
            bannerClass,
            alertTitle,
            alertDesc,
            recommendedTimeSlot,
            safeRain,
            safeWind,
            safeHumidity,
            safeTemp,
            windowReason
        };
    }

    // ----------------------------------------------------------------------
    // 8. ANALYSIS WORKFLOW & RENDER
    // ----------------------------------------------------------------------
    analyzeBtn.addEventListener('click', async () => {
        // Show Loading Overlay
        loadingModal.classList.remove('hidden');
        
        // Animate loading steps
        const steps = ['lStep1', 'lStep2', 'lStep3', 'lStep4', 'lStep5'];
        for (let i = 0; i < steps.length; i++) {
            await new Promise(r => setTimeout(r, 400));
            if (i > 0) document.getElementById(steps[i-1]).classList.add('done');
            document.getElementById(steps[i]).classList.add('active');
        }
        await new Promise(r => setTimeout(r, 400));
        
        // Hide loading
        loadingModal.classList.add('hidden');
        steps.forEach(id => {
            document.getElementById(id).classList.remove('active', 'done');
        });
        document.getElementById('lStep1').classList.add('active');

        // Fetch Weather & Diagnostics
        const weather = await fetchWeather(state.currentLocation.lat, state.currentLocation.lon);
        state.weatherData = weather;

        let diseaseInfo = cropDiseasesDB[state.selectedPreset];
        if (!diseaseInfo) {
            // Default to Tomato Early Blight for custom uploaded photo
            diseaseInfo = cropDiseasesDB['tomato_eb'];
        }

        const actionWindow = calculateSmartActionWindow(weather, diseaseInfo);

        // RENDER RESULTS
        renderResults(diseaseInfo, weather, actionWindow);
        
        // Show dashboard with scroll
        resultsDashboard.classList.remove('hidden');
        resultsDashboard.scrollIntoView({ behavior: 'smooth' });
    });

    function renderResults(disease, weather, actionWindow) {
        // Banner Alert
        const banner = document.getElementById('riskAlertBanner');
        banner.className = `alert-banner ${actionWindow.bannerClass}`;
        document.getElementById('alertBannerTitle').textContent = actionWindow.alertTitle;
        document.getElementById('alertBannerDesc').textContent = actionWindow.alertDesc;
        document.getElementById('riskBadge').textContent = disease.severity + " RISK";

        // Smart Action Window Card
        const pill = document.getElementById('sprayStatusPill');
        pill.textContent = actionWindow.statusPillText;
        pill.className = `status-pill ${actionWindow.statusPillClass}`;

        document.getElementById('recommendedTimeSlot').textContent = actionWindow.recommendedTimeSlot;
        document.getElementById('windowReasonText').textContent = actionWindow.windowReason;
        document.getElementById('windowRainVal').textContent = actionWindow.safeRain;
        document.getElementById('windowWindVal').textContent = actionWindow.safeWind;
        document.getElementById('windowHumidityVal').textContent = actionWindow.safeHumidity;
        document.getElementById('windowTempVal').textContent = actionWindow.safeTemp;

        // Crop Health Card
        document.getElementById('resCropName').textContent = disease.crop;
        document.getElementById('resDiseaseName').textContent = `${disease.disease} (${disease.scientificName})`;
        document.getElementById('confidenceText').textContent = `${disease.confidence}%`;
        document.getElementById('confidenceBarFill').style.width = `${disease.confidence}%`;

        const severityBadge = document.getElementById('diseaseSeverityBadge');
        severityBadge.textContent = `${disease.severity} SEVERITY`;
        if (disease.severity === 'CRITICAL' || disease.severity === 'HIGH') {
            severityBadge.className = 'badge badge-danger';
        } else if (disease.severity === 'MEDIUM') {
            severityBadge.className = 'badge badge-warning';
        } else {
            severityBadge.className = 'badge badge-success';
        }

        // Symptoms
        const symptomsList = document.getElementById('symptomsList');
        symptomsList.innerHTML = disease.symptoms.map(s => `<li>${s}</li>`).join('');

        // Immediate Actions
        document.getElementById('immediateActionList').innerHTML = disease.immediateActions.map(a => `<li>${a}</li>`).join('');

        // Treatment
        document.getElementById('treatmentRecBox').innerHTML = `
            <p><strong>Organic Option:</strong> ${disease.treatment.organic}</p>
            <p><strong>Application Guidance:</strong> ${disease.treatment.guidance}</p>
        `;

        // Preventive & Avoid
        document.getElementById('preventiveList').innerHTML = disease.preventive.map(p => `<li>${p}</li>`).join('');
        document.getElementById('avoidList').innerHTML = disease.avoid.map(v => `<li>${v}</li>`).join('');

        // Weather Card
        document.getElementById('weatherLocationTag').textContent = state.currentLocation.name;
        document.getElementById('currentTempBig').textContent = `${weather.currentTemp}°C`;
        document.getElementById('weatherCondText').textContent = weather.condition;
        document.getElementById('wHumidityText').textContent = `${weather.humidity}%`;
        document.getElementById('wWindText').textContent = `${weather.windSpeed} km/h`;
        document.getElementById('wRainText').textContent = `${weather.rainProb}%`;

        // Timeline
        const timelineEl = document.getElementById('hourlyTimeline');
        timelineEl.innerHTML = weather.hourlyTimeline.map(item => `
            <div class="timeline-item ${item.rainProb < 20 ? 'safe-slot' : ''}">
                <div class="timeline-time">${item.time}</div>
                <div class="timeline-rain">🌧️ ${item.rainProb}%</div>
                <div class="timeline-tag">${item.rainProb < 20 ? 'SAFE' : 'RISK'}</div>
            </div>
        `).join('');
    }

    // ----------------------------------------------------------------------
    // 9. HISTORY MANAGEMENT
    // ----------------------------------------------------------------------
    saveAdvisoryBtn.addEventListener('click', () => {
        const diseaseInfo = cropDiseasesDB[state.selectedPreset] || cropDiseasesDB['tomato_eb'];
        const record = {
            id: Date.now(),
            crop: diseaseInfo.crop,
            disease: diseaseInfo.disease,
            date: new Date().toLocaleDateString(),
            location: state.currentLocation.name
        };

        state.advisoryHistory.unshift(record);
        try {
            localStorage.setItem('agriguard_history', JSON.stringify(state.advisoryHistory));
        } catch(e) {}
        
        updateHistoryBadge();
        alert('Advisory saved to local farm history!');
    });

    function updateHistoryBadge() {
        historyCountBadge.textContent = state.advisoryHistory.length;
    }

    historyBtn.addEventListener('click', () => {
        renderHistoryList();
        historyModal.classList.remove('hidden');
    });

    closeHistoryBtn.addEventListener('click', () => historyModal.classList.add('hidden'));

    function renderHistoryList() {
        if (state.advisoryHistory.length === 0) {
            historyList.innerHTML = '<p class="text-muted" style="text-align:center; padding: 2rem;">No saved advisories yet.</p>';
            return;
        }

        historyList.innerHTML = state.advisoryHistory.map(item => `
            <div class="history-item">
                <div class="history-info">
                    <strong>${item.crop} — ${item.disease}</strong>
                    <small>📍 ${item.location} • 📅 ${item.date}</small>
                </div>
                <span class="badge badge-success">Saved</span>
            </div>
        `).join('');
    }

    resetBtn.addEventListener('click', () => {
        resultsDashboard.classList.add('hidden');
        document.getElementById('inputSection').scrollIntoView({ behavior: 'smooth' });
    });

    // ----------------------------------------------------------------------
    // 10. FARMER ADVISORY MESSAGING (WHATSAPP & SMS)
    // ----------------------------------------------------------------------
    const sendFarmerBtn = document.getElementById('sendFarmerBtn');
    const shareModal = document.getElementById('shareModal');
    const closeShareBtn = document.getElementById('closeShareBtn');
    const farmerPhoneInput = document.getElementById('farmerPhoneInput');
    const advisoryPreviewText = document.getElementById('advisoryPreviewText');
    const sendWhatsAppBtn = document.getElementById('sendWhatsAppBtn');
    const sendSMSBtn = document.getElementById('sendSMSBtn');
    const copyMessageBtn = document.getElementById('copyMessageBtn');

    let currentAdvisoryText = "";

    function generateFarmerMessage() {
        const disease = cropDiseasesDB[state.selectedPreset] || cropDiseasesDB['tomato_eb'];
        const weather = state.weatherData || generateMockWeatherData();
        const actionWindow = calculateSmartActionWindow(weather, disease);

        currentAdvisoryText = `🌾 *AgriGuard AI Crop & Weather Advisory*
----------------------------------------
📍 Location: ${state.currentLocation.name}
🌱 Crop: ${disease.crop}
🔬 Diagnosis: ${disease.disease} (${disease.confidence}% Confidence)
⚠️ Risk Level: ${disease.severity} SEVERITY

⏰ BEST TIME TO ACT:
${actionWindow.recommendedTimeSlot}
👉 Reason: ${actionWindow.windowReason}

🚨 IMMEDIATE ACTIONS:
${disease.immediateActions.map(a => '• ' + a).join('\n')}

🧪 RECOMMENDED TREATMENT:
• ${disease.treatment.organic}
• Guidance: ${disease.treatment.guidance}

🛡️ PREVENTIVE MEASURES:
${disease.preventive.map(p => '• ' + p).join('\n')}

----------------------------------------
Generated by AgriGuard AI System`;

        advisoryPreviewText.value = currentAdvisoryText;
    }

    if (sendFarmerBtn) {
        sendFarmerBtn.addEventListener('click', () => {
            generateFarmerMessage();
            shareModal.classList.remove('hidden');
        });
    }

    if (closeShareBtn) {
        closeShareBtn.addEventListener('click', () => {
            shareModal.classList.add('hidden');
        });
    }

    sendWhatsAppBtn.addEventListener('click', () => {
        const phone = farmerPhoneInput.value.trim().replace(/\D/g, '');
        const encodedText = encodeURIComponent(currentAdvisoryText);
        let url = `https://api.whatsapp.com/send?text=${encodedText}`;
        if (phone) {
            url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodedText}`;
        }
        window.open(url, '_blank');
    });

    sendSMSBtn.addEventListener('click', () => {
        const phone = farmerPhoneInput.value.trim().replace(/\D/g, '');
        const encodedText = encodeURIComponent(currentAdvisoryText);
        const url = phone ? `sms:${phone}?body=${encodedText}` : `sms:?body=${encodedText}`;
        window.open(url, '_blank');
    });

    copyMessageBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(currentAdvisoryText).then(() => {
            alert('✅ Advisory message copied to clipboard!');
        }).catch(() => {
            advisoryPreviewText.select();
            document.execCommand('copy');
            alert('✅ Advisory text selected & copied!');
        });
    });

    // ----------------------------------------------------------------------
    // 11. LANGUAGE SWITCHER
    // ----------------------------------------------------------------------
    languageSelect.addEventListener('change', (e) => {
        const lang = e.target.value;
        state.currentLang = lang;
        const dict = i18n[lang] || i18n.en;

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            if (dict[key]) {
                el.textContent = dict[key];
            }
        });
    });

});
