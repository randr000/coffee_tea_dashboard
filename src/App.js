import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function App() {
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [],
  });

  async function loadData() {
    const { data, error } = await supabase
      .from("main") // <-- Your table name
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Supabase Error:", error);
      return;
    }

    console.log("Supabase Data:", data);

    // Group by date
    const grouped = {};

    data.forEach((row) => {
      const date = row.created_at;

      if (!grouped[date]) {
        grouped[date] = {
          revenue: 0,
          cost: 0,
        };
      }

      grouped[date].revenue += Number(row.revenue);
      grouped[date].cost += Number(row.cost);
    });

    const labels = Object.keys(grouped);

    setChartData({
      labels,
      datasets: [
        {
          label: "Sales Revenue",
          data: labels.map((date) => grouped[date].revenue),
          borderColor: "#2E8B57",
          backgroundColor: "#2E8B57",
          borderWidth: 3,
          pointRadius: 4,
          tension: 0.3,
        },
        {
          label: "Cost of Goods Sold",
          data: labels.map((date) => grouped[date].cost),
          borderColor: "#DC143C",
          backgroundColor: "#DC143C",
          borderWidth: 3,
          pointRadius: 4,
          tension: 0.3,
        },
      ],
    });
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div
      style={{
        width: "1000px",
        margin: "40px auto",
      }}
    >
      <h1 style={{ textAlign: "center" }}>
        Coffee Shop Dashboard
      </h1>

      <Line
        data={chartData}
        options={{
          responsive: true,
          maintainAspectRatio: true,

          plugins: {
            title: {
              display: true,
              text: "Daily Sales Revenue vs Cost of Goods Sold",
              font: {
                size: 18,
              },
            },

            legend: {
              position: "top",
            },

            tooltip: {
              callbacks: {
                label: function (context) {
                  return (
                    context.dataset.label +
                    ": $" +
                    context.parsed.y.toLocaleString()
                  );
                },
              },
            },
          },

          scales: {
            x: {
              title: {
                display: true,
                text: "Date",
              },
            },

            y: {
              beginAtZero: true,

              suggestedMax: 20000,

              title: {
                display: true,
                text: "Amount ($)",
              },

              ticks: {
                callback: function (value) {
                  return "$" + Number(value).toLocaleString();
                },
              },
            },
          },
        }}
      />
    </div>
  );
}

export default App;