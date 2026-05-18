       const chartTextColor = "#cbd5e1";
const gridColor = "rgba(226, 232, 240, 0.09)";
const panelColor = "rgba(255, 255, 255, 0.04)";

document.querySelectorAll("[data-target]").forEach((control) => {
  control.addEventListener("click", () => {
    const target = document.getElementById(control.dataset.target);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

const navButtons = [...document.querySelectorAll(".nav-dot")];
const slides = [...document.querySelectorAll(".slide")];
const revealBlocks = [...document.querySelectorAll(".reveal")];
const cover = document.getElementById("cover");

const slideObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) {
      return;
    }

    navButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.target === visible.target.id);
    });
  },
  { threshold: [0.48, 0.64, 0.82] }
);

slides.forEach((slide) => slideObserver.observe(slide));

if (cover) {
  const coverObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.55) {
        navButtons.forEach((button) => button.classList.remove("active"));
      }
    },
    { threshold: [0.56] }
  );

  coverObserver.observe(cover);
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.22 }
);

revealBlocks.forEach((block) => revealObserver.observe(block));

Chart.defaults.font.family = "Inter, system-ui, sans-serif";
Chart.defaults.color = chartTextColor;
Chart.defaults.plugins.legend.labels.boxWidth = 10;
Chart.defaults.plugins.legend.labels.boxHeight = 10;

new Chart(document.getElementById("demandChart"), {
  type: "line",
  data: {
    labels: ["08h", "10h", "12h", "14h", "16h", "18h", "20h", "22h"],
    datasets: [
      {
        label: "Chamadas por hora",
        data: [12, 14, 18, 20, 22, 30, 28, 16],
        borderColor: "#7db7ff",
        backgroundColor: "rgba(125, 183, 255, 0.12)",
        pointBackgroundColor: "#f8fafc",
        pointBorderColor: "#7db7ff",
        pointBorderWidth: 3,
        pointRadius: 5,
        pointHoverRadius: 6,
        borderWidth: 3,
        tension: 0.42,
        fill: true
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: "index"
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#0f172a",
        borderColor: "rgba(226, 232, 240, 0.18)",
        borderWidth: 1,
        padding: 12,
        displayColors: false
      }
    },
    scales: {
      x: {
        grid: { color: gridColor, drawBorder: false },
        ticks: { color: chartTextColor }
      },
      y: {
        beginAtZero: true,
        suggestedMax: 34,
        grid: { color: gridColor, drawBorder: false },
        ticks: { stepSize: 5, color: chartTextColor }
      }
    }
  }
});

new Chart(document.getElementById("probabilityChart"), {
  type: "bar",
  data: {
    labels: ["15 chamadas", "18 chamadas", "20 chamadas", ">25 chamadas", "30 chamadas"],
    datasets: [
      {
        label: "Probabilidade",
        data: [7.86, 9.36, 7.98, 4.46, 0.26],
        backgroundColor: [
          "rgba(125, 183, 255, 0.56)",
          "rgba(181, 167, 255, 0.56)",
          "rgba(143, 220, 194, 0.86)",
          "rgba(240, 201, 130, 0.58)",
          "rgba(181, 167, 255, 0.38)"
        ],
        borderColor: [
          "rgba(125, 183, 255, 0.9)",
          "rgba(181, 167, 255, 0.9)",
          "rgba(143, 220, 194, 1)",
          "rgba(240, 201, 130, 0.95)",
          "rgba(181, 167, 255, 0.72)"
        ],
        borderWidth: 1,
        borderRadius: 8,
        maxBarThickness: 54
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `${context.parsed.y}%`
        },
        backgroundColor: "#0f172a",
        borderColor: "rgba(226, 232, 240, 0.18)",
        borderWidth: 1,
        padding: 12,
        displayColors: false
      }
    },
    scales: {
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { color: chartTextColor, maxRotation: 0, minRotation: 0 }
      },
      y: {
        beginAtZero: true,
        suggestedMax: 11,
        grid: { color: gridColor, drawBorder: false },
        ticks: {
          callback: (value) => `${value}%`,
          color: chartTextColor
        }
      }
    }
  }
});

const centerTextPlugin = {
  id: "centerTextPlugin",
  afterDraw(chart) {
    if (chart.config.type !== "doughnut") {
      return;
    }

    const { ctx, chartArea } = chart;
    const centerX = (chartArea.left + chartArea.right) / 2;
    const centerY = (chartArea.top + chartArea.bottom) / 2;

    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 30px Inter, sans-serif";
    ctx.fillText("100%", centerX, centerY - 4);
    ctx.fillStyle = "#a8b3c7";
    ctx.font = "600 12px Inter, sans-serif";
    ctx.fillText("uso em pico", centerX, centerY + 22);
    ctx.restore();
  }
};

new Chart(document.getElementById("capacityChart"), {
  type: "doughnut",
  data: {
    labels: ["Uso em pico", "Margem disponível"],
    datasets: [
      {
        data: [30, 0.01],
        backgroundColor: ["rgba(125, 183, 255, 0.9)", panelColor],
        borderColor: ["rgba(125, 183, 255, 1)", "rgba(255, 255, 255, 0.06)"],
        borderWidth: 1,
        hoverOffset: 0
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "72%",
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    }
  },
  plugins: [centerTextPlugin]
});

new Chart(document.getElementById("automationChart"), {
  type: "bar",
  data: {
    labels: ["Antes do chatbot", "Depois do chatbot"],
    datasets: [
      {
        label: "Chamadas por hora",
        data: [18, 12.6],
        backgroundColor: ["rgba(125, 183, 255, 0.66)", "rgba(143, 220, 194, 0.86)"],
        borderColor: ["rgba(125, 183, 255, 1)", "rgba(143, 220, 194, 1)"],
        borderWidth: 1,
        borderRadius: 8,
        maxBarThickness: 88
      }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `λ = ${context.parsed.y}`
        },
        backgroundColor: "#0f172a",
        borderColor: "rgba(226, 232, 240, 0.18)",
        borderWidth: 1,
        padding: 12,
        displayColors: false
      }
    },
    scales: {
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { color: chartTextColor }
      },
      y: {
        beginAtZero: true,
        suggestedMax: 20,
        grid: { color: gridColor, drawBorder: false },
        ticks: { color: chartTextColor }
      }
    }
  }
});
