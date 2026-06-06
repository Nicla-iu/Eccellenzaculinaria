/**
 * ECOSISTEMA DASHBOARD CULINARIA ITALIANA AUTENTICA (2026)
 * Script di gestione delle visualizzazioni D3.js e delle interazioni d'interfaccia
 * Configurato per Layout Full-Page (100vh) ed eliminazione delle sovrapposizioni.
 */

// Costante globale per referenziare l'avatar dello chef
const getChefAvatar = () => document.getElementById('chef-avatar');

// 1. MAPPA DELLA DIFFUSIONE GLOBALE DEL MADE IN ITALY
const drawMap = () => {
  const svg = d3.select("#italy-map");
  if (svg.empty()) return;
  const rect = svg.node().parentNode.getBoundingClientRect();
  const w = rect.width; 
  const h = Math.min(500, window.innerHeight * 0.6);

  svg.attr("width", w).attr("height", h);
  svg.selectAll("*").remove();

  d3.json("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson").then(data => {
    const proj = d3.geoNaturalEarth1().scale(w / 1.8 / Math.PI).translate([w / 2, h / 2]);
    const path = d3.geoPath().projection(proj);

    const globalPresence = {
      "USA": 95, "FRA": 85, "DEU": 90, "GBR": 80, "BRA": 75, 
      "ARG": 95, "JPN": 70, "AUS": 65, "CAN": 80, "ITA": 100
    };

    const colorScale = d3.scaleLinear().domain([0, 100]).range(["#1a1816", "#c5a059"]);

    svg.selectAll("path")
      .data(data.features)
      .join("path")
      .attr("d", path)
      .attr("fill", d => {
        const code = d.id;
        return globalPresence[code] ? colorScale(globalPresence[code]) : "#1a1816";
      })
      .attr("stroke", "rgba(197,160,89,0.1)")
      .on("mouseover", function(e, d) {
        const code = d.id;
        const score = globalPresence[code];
        d3.select(this).attr("stroke", "#ffffff").attr("stroke-width", 1.5);
        
        // CORREZIONE FILTRO TOOLTIP MAPPA: Gestione del simbolo % per dati assenti
        let tooltipContent = "";
        if (score === undefined || score === null) {
          tooltipContent = `<strong>${d.properties.name}</strong><br>Dato non pervenuto`;
        } else {
          tooltipContent = `<strong>${d.properties.name}</strong><br>Indice Export Autentico: ${score}%`;
        }

        d3.select('#tooltip').style('opacity', 1).html(tooltipContent);
          
        // Lo chef elabora i dati geopolitici della mappa
        const chef = getChefAvatar();
        if (chef) chef.classList.add('chef-processing');
      })
      .on("mousemove", (e) => {
        d3.select("#tooltip").style("left", (e.pageX + 15) + "px").style("top", (e.pageY - 15) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).attr("stroke", "rgba(197,160,89,0.1)").attr("stroke-width", 1);
        d3.select("#tooltip").style("opacity", 0);
        
        // Lo chef torna a riposo
        const chef = getChefAvatar();
        if (chef) chef.classList.remove('chef-processing');
      });
  });
};

// 2. TIMELINE HISTORICAL TREND
const drawTrend = () => {
  const svg = d3.select("#chart-trend");
  if (svg.empty()) return;

  const parentNode = svg.node().parentNode;
  const w = parentNode.clientWidth;
  if (!w || w < 50) return;
  
  const h = Math.min(750, window.innerHeight * 0.9);

  svg.attr("width", w).attr("height", h);
  svg.selectAll("*").remove();

  const margin = { top: 40, right: 40, bottom: 60, left: 90 };
  const iW = w - margin.left - margin.right;
  const iH = h - margin.top - margin.bottom;

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  const trendData = [
    { year: 1880, value: 0.2, title: "1880: ORIGINI DELL'EXPORT REGIONALE", desc: "Primi scambi commerciali transoceanici documentati di olio d'oliva e conserve campane legati ai primi flussi migratori." },
    { year: 1915, value: 1.5, title: "1915: TUTELA DELLE AUTENTICITÀ", desc: "Istituzione dei primi standard industriali e doganali per contrastare le contraffazioni della pasta nei mercati del Nord America." },
    { year: 1950, value: 8.0, title: "1950: LA SCOPERTA SCIENTIFICA DEL VALORE", desc: "Inizio delle ricerche globali di Ancel Keys sulla Dieta Mediterranea nel Cilento: il modello culinario italiano diventa sinonimo di longevità." },
    { year: 1980, value: 24.5, title: "1980: SISTEMA DELLE CERTIFICAZIONI DOP/IGP", desc: "L'Italia guida l'Europa nella creazione di regolarizzazioni severe per blindare l'origine controllata di formaggi, salumi e vini." },
    { year: 2000, value: 41.0, title: "2000: RIGORE FILOLOGICO NELLA RISTORAZIONE", desc: "I ristoranti italiani nel mondo abbandonano i compromessi commerciali e abbracciano l'importazione diretta di materie prime pure." },
    { year: 2026, value: 64.0, title: "2026: APICE COMMERCIALE E CANDIDATURA UNESCO", desc: "Record storico assoluto dell'export agroalimentare. La cucina italiana è ufficialmente candidata a Patrimonio Immateriale dell'Umanità." }
  ];

  const x = d3.scaleLinear().domain([1880, 2026]).range([0, iW]);
  const y = d3.scaleLinear().domain([0, 70]).range([iH, 0]);

  const defs = svg.append("defs");
  const areaGradient = defs.append("linearGradient").attr("id", "area-grad-clean").attr("x1", "0%").attr("y1", "0%").attr("x2", "0%").attr("y2", "100%");
  areaGradient.append("stop").attr("offset", "0%").attr("stop-color", "#c5a059").attr("stop-opacity", 0.18);
  areaGradient.append("stop").attr("offset", "100%").attr("stop-color", "#c5a059").attr("stop-opacity", 0.0);

  g.selectAll(".grid-line").data([20, 40, 60]).join("line")
   .attr("x1", 0).attr("x2", iW).attr("y1", d => y(d)).attr("y2", d => y(d))
   .attr("stroke", "rgba(255, 255, 255, 0.04)").attr("stroke-width", 1);

  const areaGenerator = d3.area().x(d => x(d.year)).y0(iH).y1(d => y(d.value)).curve(d3.curveMonotoneX);
  const areaPath = g.append("path").datum(trendData).attr("d", areaGenerator).attr("fill", "url(#area-grad-clean)").style("opacity", 0);

  const lineGenerator = d3.line().x(d => x(d.year)).y(d => y(d.value)).curve(d3.curveMonotoneX);
  const linePath = g.append("path").datum(trendData).attr("fill", "none").attr("stroke", "#c5a059").attr("stroke-width", 2.5).attr("d", lineGenerator);

  const totalLength = linePath.node().getTotalLength();
  linePath.attr("stroke-dasharray", totalLength + " " + totalLength).attr("stroke-dashoffset", totalLength)
    .transition().duration(1800).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0)
    .end().then(() => { areaPath.transition().duration(400).style("opacity", 1); });

  const storyBox = d3.select("#dynamic-narrative-target");

  g.selectAll(".timeline-node")
    .data(trendData)
    .join("circle")
    .attr("class", "timeline-node")
    .attr("cx", d => x(d.year))
    .attr("cy", d => y(d.value))
    .attr("r", 5)
    .attr("fill", "#c5a059")
    .attr("stroke", "var(--grigio-scuro)")
    .attr("stroke-width", 1.5)
    .on("mouseover", function(e, d) {
      d3.select(this).attr("r", 8).attr("fill", "#ffffff");
      storyBox.html(`
        <h4>${d.year} — ${d.title}</h4>
        <p>${d.desc} <strong>(Valore export: € ${d.value} Mld)</strong></p>
      `).style("background", "rgba(197, 160, 89, 0.06)");

      const chef = getChefAvatar();
      if (chef) chef.classList.add('chef-processing');
    })
    .on("mouseout", function() {
      d3.select(this).attr("r", 5).attr("fill", "#c5a059");
      
      const chef = getChefAvatar();
      if (chef) chef.classList.remove('chef-processing');
    });

  const xAxis = d3.axisBottom(x).tickValues([1880, 1915, 1950, 1980, 2000, 2026]).tickFormat(d3.format("d"));
  g.append("g").attr("transform", `translate(0,${iH})`).call(xAxis)
   .call(g => g.select(".domain").style("stroke", "rgba(255,255,255,0.1)"));

  const yAxis = d3.axisLeft(y).ticks(4).tickFormat(d => `€ ${d} Mld`);
  g.append("g").call(yAxis)
   .call(g => g.select(".domain").remove())
   .call(g => g.selectAll(".tick line").style("stroke", "rgba(255,255,255,0.05)"));

  g.append("text")
   .attr("class", "axis-label")
   .attr("x", -margin.left + 15)
   .attr("y", -15)
   .attr("text-anchor", "start")
   .style("font-size", "32px")
   .text("Volume Export Annuo (Miliardi €)");
};

// 3. BAR CHART: ECCELLENZE REGIONALI TUTELATE
// TRATTO DA drawGlocalChart: Sostituisci la parte iniziale della funzione con questa
const drawGlocalChart = () => {
  const svg = d3.select("#chart-glocal");
  if (svg.empty()) return;
  const parent = svg.node().parentNode;
  const w = parent.clientWidth || 400;
  const h = Math.min(600, window.innerHeight * 0.8);
  
  svg.attr("width", w).attr("height", h);
  svg.selectAll("*").remove();

  // MODIFICA CRUCIALI: Aumentato il margine destro (right: 90) per non tagliare le percentuali
  const margin = { top: 20, right: 90, bottom: 30, left: 200 };
  const iW = w - margin.left - margin.right;
  const iH = h - margin.top - margin.bottom;
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  const data = [
    { name: "Tagliatelle al Ragù", value: 96, origin: "Emilia-Romagna" },
    { name: "Spaghetti alla Carbonara", value: 94, origin: "Lazio" },
    { name: "Pesto alla Genovese", value: 89, origin: "Liguria" },
    { name: "Risotto alla Milanese", value: 78, origin: "Lombardia" },
    { name: "Fiorentina di Scottona", value: 72, origin: "Toscana" }
  ].sort((a, b) => b.value - a.value);

const x = d3.scaleLinear()
            .domain([0, 100])
            .range([0, iW]);

const y = d3.scaleBand()
            .domain(data.map(d => d.name))
            .range([0, iH])
            .padding(0.3);

  // ... (tieni i blocchi .bg-bar e .fill-bar identici a prima) ...
  g.selectAll(".bg-bar").data(data).join("rect").attr("y", d => y(d.name)).attr("x", 0).attr("width", iW).attr("height", y.bandwidth()).attr("fill", "rgba(255,255,255,0.03)").attr("rx", 2);

  g.selectAll(".fill-bar").data(data).join("rect").attr("y", d => y(d.name)).attr("x", 0).attr("height", y.bandwidth()).attr("fill", "var(--oro)").attr("opacity", 0.85).attr("rx", 2).attr("width", 0)
   .transition().duration(2000).delay((d, i) => i * 200).attr("width", d => x(d.value));

  g.selectAll(".bar-label").data(data).join("text").attr("class", "bar-label").attr("x", -15).attr("y", d => y(d.name) + y.bandwidth() / 2 + 4).attr("text-anchor", "end").text(d => d.name);

  // FINE DELLA FUNZIONE: Controllo allineamento del testo delle percentuali
  g.selectAll(".bar-value")
   .data(data)
   .join("text")
   .attr("class", "bar-value")
   .attr("x", d => x(d.value) + 12) // Sposta il testo leggermente più in là rispetto alla fine della barra
   .attr("y", d => y(d.name) + y.bandwidth() / 2 + 4)
   .attr("text-anchor", "start") // Forza la scrittura verso destra, impedendo tagli
   .text(d => `${d.value}%`)
   .style("opacity", 0)
   .transition().duration(500).delay(2000).style("opacity", 1);
};
// 4. RADIAL LAYERED PILLARS CHART
const drawPillarsChart = () => {
  const svg = d3.select("#chart-radial-layers");
  if (svg.empty()) return;
  const parent = svg.node().parentNode;
  
  // 1. Prendi la larghezza del padre
  const w = parent.clientWidth || 500;
  // 2. Forza un'altezza fissa e quadrata (o quasi), coerente con i box della dashboard
  const h = 500; 
  
  // 3. Assegna l'attributo viewBox per rendere l'SVG nativamente responsive
  svg.attr("width", "100%")
     .attr("height", h)
     .attr("viewBox", `0 0 ${w} ${h}`)
     .attr("preserveAspectRatio", "xMidYMid meet");
     
  svg.selectAll("*").remove();

  // 4. Ricalcola i raggi basandoti sulla nuova altezza stabile (h = 500)
  const outerRadius = Math.min(w, h) * 0.42 - 20; 
  const innerRadius = 75; 
  
  // Il centro deve essere matematicamente perfetto
  const g = svg.append("g").attr("transform", `translate(${w / 2}, ${h / 2})`);

  const months = ["Gen.", "Feb.", "Mar.", "Apr.", "Mag.", "Giu.", "Lug.", "Ago.", "Set.", "Ott.", "Nov.", "Dic."];
  const radialData = months.map((m, i) => {
    const angle = (i / 12) * 2 * Math.PI;
    return {
      month: m,
      grano:    160 + Math.sin(angle * 3) * 15 + (i % 2 * 8),
      olio:     130 + Math.cos(angle * 2) * 12 + (i % 3 * 5),
      formaggi: 100 + Math.sin(angle * 4) * 10 - (i % 2 * 6),
      pomodoro: 75   + Math.cos(angle * 3) * 8   + (i % 4 * 4)
    };
  });
  radialData.push({ ...radialData[0], month: "" });

  const angleScale = d3.scaleLinear().domain([0, 12]).range([0, 2 * Math.PI]);
  const radiusScale = d3.scaleLinear().domain([0, 200]).range([innerRadius, outerRadius]);

  const radialAreaGenerator = (key, currentRadiusScale) => {
    return d3.areaRadial().angle((d, i) => angleScale(i)).innerRadius(innerRadius).outerRadius(d => currentRadiusScale(d[key])).curve(d3.curveCardinalClosed.tension(0.1));
  };

  const radialLineGenerator = (key, currentRadiusScale) => {
    return d3.lineRadial().angle((d, i) => angleScale(i)).radius(d => currentRadiusScale(d[key])).curve(d3.curveCardinalClosed.tension(0.1));
  };

  const ticks = [60, 110, 160, 200];
  g.selectAll(".radial-axis-circle").data(ticks).join("circle").attr("class", "radial-axis-circle").attr("r", d => radiusScale(d));

  const axisLines = g.selectAll(".radial-axis").data(months).join("g").attr("class", "radial-axis");
  axisLines.append("line").attr("x1", 0).attr("y1", 0).attr("x2", (d, i) => radiusScale(200) * Math.sin((i/12) * 2 * Math.PI)).attr("y2", (d, i) => -radiusScale(200) * Math.cos((i/12) * 2 * Math.PI));

  axisLines.append("text").attr("class", "radial-label")
   .attr("transform", (d, i) => {
      const alpha = (i / 12) * 360;
      const textRotation = (alpha > 90 && alpha < 270) ? alpha + 180 : alpha;
      const dR = innerRadius - 20; 
      return `translate(${dR * Math.sin((i/12) * 2 * Math.PI)}, ${-dR * Math.cos((i/12) * 2 * Math.PI)}) rotate(${textRotation})`;
   }).attr("text-anchor", "middle").text(d => d);

  const layers = [
    { key: "grano",    color: "rgba(197, 160, 89, 0.12)", stroke: "rgba(197, 160, 89, 0.4)" },
    { key: "olio",     color: "rgba(163, 130, 67, 0.25)", stroke: "rgba(197, 160, 89, 0.6)" },
    { key: "formaggi", color: "rgba(126, 99, 47, 0.45)",  stroke: "rgba(197, 160, 89, 0.8)" },
    { key: "pomodoro", color: "rgba(91, 70, 31, 0.7)",    stroke: "#c5a059" }
  ];

  layers.forEach((layer, index) => {
    const pathArea = g.append("path").datum(radialData).attr("fill", layer.color).attr("d", radialAreaGenerator(layer.key, d3.scaleLinear().domain([0, 200]).range([innerRadius, innerRadius])));
    const pathLine = g.append("path").datum(radialData).attr("fill", "none").attr("stroke", layer.stroke).attr("stroke-width", index === layers.length - 1 ? 2.5 : 1.5).attr("d", radialLineGenerator(layer.key, d3.scaleLinear().domain([0, 200]).range([innerRadius, innerRadius])));

    pathArea.transition().delay(index * 400).duration(1800).ease(d3.easeElasticOut.amplitude(1).period(0.6))
      .attrTween("d", function(d) {
        const interpolator = d3.interpolate(innerRadius, outerRadius);
        return function(t) { return radialAreaGenerator(layer.key, d3.scaleLinear().domain([0, 200]).range([innerRadius, interpolator(t)]))(d); };
      });

    pathLine.transition().delay(index * 400).duration(1800).ease(d3.easeElasticOut.amplitude(1).period(0.6))
      .attrTween("d", function(d) {
        const interpolator = d3.interpolate(innerRadius, outerRadius);
        return function(t) { return radialLineGenerator(layer.key, d3.scaleLinear().domain([0, 200]).range([innerRadius, interpolator(t)]))(d); };
      });
  });
};

// 5. GESTIONE SCROLL STACKING DELLE IMMAGINI REALI
const initImageStack = () => {
  const container = document.querySelector('.scroll-stack-container');
  const images = document.querySelectorAll('.stack-img');
  
  if (!container || images.length === 0) return;

  window.addEventListener('scroll', () => {
    const containerTop = container.offsetTop;
    const containerHeight = container.offsetHeight;
    const windowHeight = window.innerHeight;
    const scrollTop = window.scrollY;

    const relativeScroll = scrollTop - containerTop;
    const maxScroll = containerHeight - windowHeight;

    if (relativeScroll >= 0 && relativeScroll <= maxScroll) {
      const progress = relativeScroll / maxScroll;
      const activeIndex = Math.min(Math.floor(progress * images.length), images.length - 1);

      images.forEach((img, index) => {
        if (index === activeIndex) img.classList.add('active');
        else img.classList.remove('active');
      });
    } else if (relativeScroll < 0) {
      images.forEach((img, index) => {
        if (index === 0) img.classList.add('active');
        else img.classList.remove('active');
      });
    }
  });
};

// 6. DISEGNO 1: INTERAZIONE HOVER SUL PIATTO DI PASTA SINGOLO
const initPastaAndSauceInteraction = () => {
  const sketchSvg = document.getElementById('pasta-vector-sketch');
  const targetTitle = document.getElementById('interactive-title');
  const targetDesc = document.getElementById('interactive-desc');

  if (!sketchSvg || !targetTitle || !targetDesc) return;

  sketchSvg.addEventListener('mouseenter', () => {
    targetTitle.style.color = 'var(--oro)';
    targetTitle.innerText = "AL DENTE E MANTECATO";
    targetDesc.innerHTML = "La simulazione evidenzia l'amido rilasciato e l'emulsione perfetta con l'olio extravergine d'oliva. Il calore sprigiona l'aroma molecolare del basilico fresco appena spezzato.";
    
    const chef = getChefAvatar();
    if (chef) chef.classList.add('chef-processing');
  });

  sketchSvg.addEventListener('mouseleave', () => {
    targetTitle.style.color = 'var(--avorio)';
    targetTitle.innerText = "L'ARCHITETTURA DELLO SPAGHETTO";
    targetDesc.innerText = "Lo spaghetto è il simbolo della cucina italiana, ma la sua storia riserva molte sorprese. I suoi veri antenati nacquero nell’XI secolo nella Sicilia araba, dove si produceva la itriyya, una pasta a forma di fili essiccata al sole. Il successo planetario arrivò nell'Ottocento a Napoli, grazie al matrimonio perfetto con la salsa di pomodoro. L'introduzione del sugo fu una rivoluzione tale che costrinse i napoletani a modificare la forchetta dell'epoca, aggiungendo il quarto rebbio proprio per arrotolarli senza macchiarsi. Oggi è un'icona intramontabile di gusto e convivialità.";
    
    const chef = getChefAvatar();
    if (chef) chef.classList.remove('chef-processing');
  });
};

// 7. DISEGNO 2: METAMORFOSI SEQUENZIALE REALE
const initCulinaryMorphInteraction = () => {
  const canvas = document.getElementById('canvas-trasformazione');
  const layers = {
    pizza: document.getElementById('layer-pizza'),
    pasta: document.getElementById('layer-pasta'),
    pollo: document.getElementById('layer-pollo')
  };
  const title = document.getElementById('morph-title');
  const desc = document.getElementById('morph-desc');
  const progressBar = document.getElementById('interaction-progress-bar');

  if (!canvas || !layers.pizza || !layers.pasta || !layers.pollo) return;

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left; 
    const width = rect.width;
    const pct = Math.max(0, Math.min(1, x / width));
    
    progressBar.style.width = `${pct * 100}%`;
    const chef = getChefAvatar();

    if (pct < 0.33) {
      layers.pizza.classList.add('active-layer');
      layers.pasta.classList.remove('active-layer');
      layers.pollo.classList.remove('active-layer');
      
      title.innerText = "1. PIZZA MARGHERITA STG";
      title.style.color = "#e74c3c";
      desc.innerText = "La struttura iniziale celebra l'autentica Pizza Napoletana: cornicione alveolato e rigonfio, contorni irregolari stesi a schiaffo, e la fluidità del pomodoro San Marzano DOP fuso col fior di latte.";
      
      if (chef) chef.classList.remove('chef-shocked', 'chef-processing');
    } 
    else if (pct >= 0.33 && pct < 0.66) {
      layers.pizza.classList.remove('active-layer');
      layers.pasta.classList.add('active-layer');
      layers.pollo.classList.remove('active-layer');
      
      title.innerText = "2. SPAGHETTI ALLA CHITARRA";
      title.style.color = "#f1c40f";
      desc.innerText = "Al centro, le geometrie si scompongono nei tratti rettilinei e porosi della pasta all'uovo lavorata al mattarello, capaci di trattenere il sugo senza scivolamenti cromatici.";
      
      if (chef) {
        chef.classList.add('chef-processing');
        chef.classList.remove('chef-shocked');
      }
    } 
    else {
      layers.pizza.classList.remove('active-layer');
      layers.pasta.classList.remove('active-layer');
      layers.pollo.classList.add('active-layer');
      
      title.innerText = "3. POLLO ALLA CACCIATORA TRADIZIONALE";
      title.style.color = "#e67e22";
      desc.innerText = "A destra, i tratti si uniscono nella complessa morfologia tridimensionale di un secondo storico toscano: cosce di pollo brasate lentamente con odori dell'orto, rosmarino e vino rosso.";
      
      if (chef) {
        chef.classList.add('chef-shocked');
        chef.classList.remove('chef-processing');
      }
    }
  });

  canvas.addEventListener('mouseleave', () => {
    layers.pizza.classList.add('active-layer');
    layers.pasta.classList.remove('active-layer');
    layers.pollo.classList.remove('active-layer');
    
    title.innerText = "IL TRATTO EVOLUTIVO CONTROLLATO";
    title.style.color = "var(--avorio)";
    desc.innerText = "Muovi il mouse da sinistra a destra all'interno del disegno per mutare la materia gastronomica. La Pizza si scompone in fili di Pasta e si evolve infine nella struttura di un Pollo arrosto.";
    progressBar.style.width = "33%";
    
    const chef = getChefAvatar();
    if (chef) chef.classList.remove('chef-shocked', 'chef-processing');
  });
};

// 8. LOGICA LOGISTICA INTERATTIVA AL CLICK SULL'AVATAR DELLO CHEF (Easter Eggs Culinari)
const initChefAvatarTriggers = () => {
  const chef = getChefAvatar();
  if (!chef) return;

  const chefQuotes = [
    "Chef: 'Rispetta rigorosamente le proporzioni geometriche del tracciato!'",
    "Chef: 'Attenzione alle derive molecolari nel laboratorio della pasta!'",
    "Chef: 'Il pomodoro San Marzano segue regole di rendering matematiche precise.'",
    "Chef: 'Chi ha ordinato una scomposizione vettoriale del pollo alla cacciatora?'"
  ];

  chef.addEventListener('click', (e) => {
    const tooltip = document.getElementById('tooltip');
    if (!tooltip) return;

    const randomQuote = chefQuotes[Math.floor(Math.random() * chefQuotes.length)];
    
    tooltip.innerHTML = `<strong>${randomQuote}</strong>`;
    tooltip.style.opacity = '1';
    tooltip.style.left = (e.clientX - 180) + "px";
    tooltip.style.top = (e.clientY - 60) + "px";
    
    chef.style.transform = 'scale(0.9) rotate(-5deg)';
    
    setTimeout(() => {
      chef.style.transform = '';
      tooltip.style.opacity = '0';
    }, 3000);
  });
};

// INIZIALIZZATORE DI EVENTI CENTRALIZZATO AL DOMCONTENTLOADED
window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    drawMap();
    drawTrend();
    drawGlocalChart();
    drawPillarsChart();

    initImageStack();
    initPastaAndSauceInteraction();
    initCulinaryMorphInteraction();
    initChefAvatarTriggers();

    // Resize responsive
    let resizeTimeout;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        drawMap();
        drawTrend();
        drawGlocalChart();
        drawPillarsChart();
      }, 150);
    });
  }, 300);
});