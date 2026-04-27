const dashboardData = {
    labels: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
    investimento: [10, 15, 8, 12, 18, 5, 20, 14, 6, 16, 11, 22],
    vendas: [42, 65, 38, 58, 76, 28, 88, 72, 35, 70, 50, 95],
    cliques: [5.2, 7.1, 4.0, 6.5, 8.7, 3.2, 9.9, 7.8, 3.8, 8.2, 6.0, 10.5],
    conversao: [8.1, 9.3, 7.8, 8.9, 10.2, 6.5, 10.5, 9.7, 7.0, 9.5, 8.5, 11.0]
};

const palette = {
    blue: "#4ea5ff",
    blueSoft: "rgba(78, 165, 255, 0.18)",
    teal: "#2dd4bf",
    tealSoft: "rgba(45, 212, 191, 0.16)",
    amber: "#f59e0b",
    amberSoft: "rgba(245, 158, 11, 0.18)",
    pink: "#fb7185",
    pinkSoft: "rgba(251, 113, 133, 0.18)",
    grid: "rgba(148, 163, 184, 0.14)",
    text: "#f8fafc",
    muted: "#9fb1c8"
};

/**
 * Formata valores monetarios para os tooltips e eixos.
 */
function formatCurrency(value) {
    const digits = Number.isInteger(value) ? 0 : 2;
    return `R$ ${formatNumber(value, digits)} mil`;
}

/**
 * Formata numeros no padrao brasileiro.
 */
function formatNumber(value, digits = 2) {
    return value.toFixed(digits).replace(".", ",");
}

/**
 * Calcula a media de uma lista numerica.
 */
function calculateAverage(values) {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Calcula a correlacao entre duas variaveis.
 */
function calculateCorrelation(xValues, yValues) {
    const meanX = calculateAverage(xValues);
    const meanY = calculateAverage(yValues);

    let numerator = 0;
    let denominatorX = 0;
    let denominatorY = 0;

    xValues.forEach((x, index) => {
        const deltaX = x - meanX;
        const deltaY = yValues[index] - meanY;

        numerator += deltaX * deltaY;
        denominatorX += deltaX ** 2;
        denominatorY += deltaY ** 2;
    });

    return numerator / Math.sqrt(denominatorX * denominatorY);
}

/**
 * Regressao linear simples usada no problema.
 */
function calculateLinearRegression(xValues, yValues) {
    const meanX = calculateAverage(xValues);
    const meanY = calculateAverage(yValues);

    let numerator = 0;
    let denominator = 0;

    xValues.forEach((x, index) => {
        numerator += (x - meanX) * (yValues[index] - meanY);
        denominator += (x - meanX) ** 2;
    });

    const slope = numerator / denominator;
    const intercept = meanY - slope * meanX;
    const predictedValues = xValues.map((x) => intercept + slope * x);
    const totalVariation = yValues.reduce((sum, y) => sum + (y - meanY) ** 2, 0);
    const explainedVariation = predictedValues.reduce((sum, predicted) => sum + (predicted - meanY) ** 2, 0);

    return {
        slope,
        intercept,
        rSquared: explainedVariation / totalVariation
    };
}

const analysisResults = (() => {
    const investmentSalesCorrelation = calculateCorrelation(dashboardData.investimento, dashboardData.vendas);
    const clicksSalesCorrelation = calculateCorrelation(dashboardData.cliques, dashboardData.vendas);
    const conversionSalesCorrelation = calculateCorrelation(dashboardData.conversao, dashboardData.vendas);
    const regression = calculateLinearRegression(dashboardData.investimento, dashboardData.vendas);

    return {
        correlations: {
            investimento: investmentSalesCorrelation,
            cliques: clicksSalesCorrelation,
            conversao: conversionSalesCorrelation
        },
        conversionAverage: calculateAverage(dashboardData.conversao),
        regression: {
            ...regression,
            budgetFor80: (80 - regression.intercept) / regression.slope
        }
    };
})();

/**
 * Configuracao base para manter consistencia visual entre os graficos.
 */
function createBaseOptions() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: "index",
            intersect: false
        },
        animation: {
            duration: 1200,
            easing: "easeOutQuart"
        },
        plugins: {
            legend: {
                labels: {
                    color: palette.text,
                    usePointStyle: true,
                    pointStyle: "circle",
                    padding: 18,
                    font: {
                        family: "Inter",
                        size: 12
                    }
                }
            },
            tooltip: {
                backgroundColor: "rgba(7, 17, 31, 0.94)",
                titleColor: palette.text,
                bodyColor: "#dbeafe",
                borderColor: "rgba(148, 163, 184, 0.2)",
                borderWidth: 1,
                padding: 12,
                cornerRadius: 12
            }
        }
    };
}

/**
 * Estilo padrao dos eixos para os graficos cartesianos.
 */
function createAxisStyles(xTitle, yTitle) {
    return {
        x: {
            title: {
                display: true,
                text: xTitle,
                color: palette.muted
            },
            grid: {
                color: palette.grid
            },
            ticks: {
                color: palette.muted
            }
        },
        y: {
            title: {
                display: true,
                text: yTitle,
                color: palette.muted
            },
            grid: {
                color: palette.grid
            },
            ticks: {
                color: palette.muted
            }
        }
    };
}

/**
 * Calcula a linha de tendencia para reforcar a relacao positiva no scatter.
 */
function calculateTrendLine(xValues, yValues) {
    const totalPoints = xValues.length;
    const meanX = xValues.reduce((sum, value) => sum + value, 0) / totalPoints;
    const meanY = yValues.reduce((sum, value) => sum + value, 0) / totalPoints;

    let numerator = 0;
    let denominator = 0;

    xValues.forEach((x, index) => {
        numerator += (x - meanX) * (yValues[index] - meanY);
        denominator += (x - meanX) ** 2;
    });

    const slope = numerator / denominator;
    const intercept = meanY - slope * meanX;
    const minX = Math.min(...xValues);
    const maxX = Math.max(...xValues);

    return [
        { x: minX, y: slope * minX + intercept },
        { x: maxX, y: slope * maxX + intercept }
    ];
}

function createInvestmentSalesChart() {
    const context = document.getElementById("investmentSalesChart");
    const options = createBaseOptions();

    options.scales = createAxisStyles("Meses", "Valor (R$ mil)");
    options.scales.y.beginAtZero = true;
    options.plugins.tooltip.callbacks = {
        label(tooltipItem) {
            const label = tooltipItem.dataset.label || "Série";
            return `${label}: ${formatCurrency(tooltipItem.parsed.y)}`;
        }
    };

    new Chart(context, {
        type: "line",
        data: {
            labels: dashboardData.labels,
            datasets: [
                {
                    label: "Investimento",
                    data: dashboardData.investimento,
                    borderColor: palette.blue,
                    backgroundColor: palette.blueSoft,
                    fill: false,
                    borderWidth: 3,
                    tension: 0.34,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: palette.blue
                },
                {
                    label: "Vendas",
                    data: dashboardData.vendas,
                    borderColor: palette.teal,
                    backgroundColor: palette.tealSoft,
                    fill: false,
                    borderWidth: 3,
                    tension: 0.34,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: palette.teal
                }
            ]
        },
        options
    });
}

function createClicksChart() {
    const context = document.getElementById("clicksChart");
    const options = createBaseOptions();

    options.scales = createAxisStyles("Meses", "Cliques (mil)");
    options.scales.y.beginAtZero = true;
    options.plugins.tooltip.callbacks = {
        label(tooltipItem) {
            return `Cliques: ${tooltipItem.parsed.y.toFixed(1)} mil`;
        }
    };

    new Chart(context, {
        type: "bar",
        data: {
            labels: dashboardData.labels,
            datasets: [
                {
                    label: "Cliques",
                    data: dashboardData.cliques,
                    backgroundColor: [
                        "rgba(78, 165, 255, 0.65)",
                        "rgba(91, 175, 255, 0.65)",
                        "rgba(100, 188, 250, 0.65)",
                        "rgba(75, 196, 229, 0.65)",
                        "rgba(45, 212, 191, 0.65)",
                        "rgba(96, 165, 250, 0.65)",
                        "rgba(45, 212, 191, 0.82)",
                        "rgba(78, 165, 255, 0.72)",
                        "rgba(148, 163, 184, 0.55)",
                        "rgba(96, 165, 250, 0.78)",
                        "rgba(78, 165, 255, 0.58)",
                        "rgba(45, 212, 191, 0.9)"
                    ],
                    borderRadius: 10,
                    borderSkipped: false
                }
            ]
        },
        options
    });
}

function createImportanceChart() {
    const context = document.getElementById("importanceChart");
    const options = createBaseOptions();
    const correlationData = [
        analysisResults.correlations.investimento * 100,
        analysisResults.correlations.cliques * 100,
        analysisResults.correlations.conversao * 100
    ];

    options.plugins.tooltip.callbacks = {
        label(tooltipItem) {
            return `${tooltipItem.label}: r = ${formatNumber(tooltipItem.parsed / 100, 3)}`;
        }
    };

    new Chart(context, {
        type: "pie",
        data: {
            labels: ["Investimento", "Cliques", "Conversão"],
            datasets: [
                {
                    data: correlationData,
                    backgroundColor: [palette.blue, palette.amber, palette.pink],
                    hoverBackgroundColor: ["#78bbff", "#fbbf24", "#fda4af"],
                    borderColor: "rgba(7, 17, 31, 0.8)",
                    borderWidth: 4
                }
            ]
        },
        options
    });
}

function createScatterChart() {
    const context = document.getElementById("scatterChart");
    const options = createBaseOptions();
    const scatterData = dashboardData.investimento.map((value, index) => ({
        x: value,
        y: dashboardData.vendas[index]
    }));

    options.scales = createAxisStyles("Investimento (R$ mil)", "Vendas (R$ mil)");
    options.scales.x.beginAtZero = true;
    options.scales.y.beginAtZero = true;
    options.plugins.tooltip.callbacks = {
        label(tooltipItem) {
            const { x, y } = tooltipItem.raw;
            return `Investimento: ${formatCurrency(x)} | Vendas: ${formatCurrency(y)}`;
        }
    };

    new Chart(context, {
        type: "scatter",
        data: {
            datasets: [
                {
                    label: "Meses observados",
                    data: scatterData,
                    backgroundColor: "rgba(45, 212, 191, 0.85)",
                    borderColor: palette.teal,
                    pointRadius: 6,
                    pointHoverRadius: 8
                },
                {
                    label: "Tendência positiva",
                    type: "line",
                    data: calculateTrendLine(dashboardData.investimento, dashboardData.vendas),
                    borderColor: palette.pink,
                    borderWidth: 2,
                    borderDash: [8, 6],
                    pointRadius: 0,
                    tension: 0
                }
            ]
        },
        options
    });
}

/**
 * Ativa uma animacao de entrada suave nas secoes do dashboard.
 */
function activateSectionReveal() {
    if (!("IntersectionObserver" in window)) {
        document.querySelectorAll(".reveal").forEach((section) => section.classList.add("is-visible"));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
            }
        });
    }, { threshold: 0.18 });

    document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));
}

function setupCoverExperience() {
    const cover = document.getElementById("coverScreen");
    const scrollButton = document.querySelector("[data-scroll-target]");

    if (!cover) {
        return;
    }

    const updateCoverState = () => {
        const coverHeight = Math.max(window.innerHeight, cover.offsetHeight);
        const progress = Math.min(window.scrollY / (coverHeight * 0.85), 1);
        const opacity = Math.max(0, 1 - progress * 1.18);
        const shift = progress * 44;
        const scale = 1 - progress * 0.04;
        const blur = progress * 5;

        document.documentElement.style.setProperty("--cover-opacity", opacity.toFixed(3));
        document.documentElement.style.setProperty("--cover-shift", `${shift.toFixed(1)}px`);
        document.documentElement.style.setProperty("--cover-scale", scale.toFixed(3));
        document.documentElement.style.setProperty("--cover-blur", `${blur.toFixed(1)}px`);
        document.body.classList.toggle("cover-scrolled", window.scrollY > 36);
    };

    let ticking = false;
    const requestUpdate = () => {
        if (ticking) {
            return;
        }

        ticking = true;
        window.requestAnimationFrame(() => {
            updateCoverState();
            ticking = false;
        });
    };

    if (scrollButton) {
        scrollButton.addEventListener("click", () => {
            const targetId = scrollButton.dataset.scrollTarget;
            const target = document.getElementById(targetId);

            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    }

    updateCoverState();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
}

function showChartFallback() {
    document.querySelectorAll(".chart-wrap").forEach((container) => {
        container.innerHTML = "<p style='color:#9fb1c8;font-family:Inter,sans-serif;line-height:1.6;'>Não foi possível carregar o Chart.js via CDN. Verifique a conexão com a internet para exibir os gráficos.</p>";
    });
    activateSectionReveal();
}

function initializeDashboard() {
    setupCoverExperience();

    if (typeof Chart === "undefined") {
        showChartFallback();
        return;
    }

    createInvestmentSalesChart();
    createClicksChart();
    createImportanceChart();
    createScatterChart();
    activateSectionReveal();
}

document.addEventListener("DOMContentLoaded", initializeDashboard);
