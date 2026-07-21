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

  const [coffeeChart, setCoffeeChart] = useState({
    labels: [],
    datasets: []
  });

  const [teaChart, setTeaChart] = useState({
    labels: [],
    datasets: []
  });


  async function loadData() {

    const { data, error } = await supabase
      .from("main")
      .select("*")
      .order("created_at", {
        ascending: true
      });


    if (error) {
      console.error(error);
      return;
    }

    console.log("Supabase Data:", data);

    const coffee = {};
    const tea = {};


    data.forEach((row)=>{

      const date = new Date(row.created_at)
        .toISOString()
        .split("T")[0];


      const drink = row.coffee_or_tea.toLowerCase();


      if (drink === "coffee") {

        if (!coffee[date]) {
          coffee[date] = {
            revenue:0,
            cost:0
          };
        }

        coffee[date].revenue += Number(row.revenue);
        coffee[date].cost += Number(row.cost);

      }


      if (drink === "tea") {

        if (!tea[date]) {
          tea[date] = {
            revenue:0,
            cost:0
          };
        }

        tea[date].revenue += Number(row.revenue);
        tea[date].cost += Number(row.cost);

      }

    });



    function createChart(dataset) {

      const labels = Object.keys(dataset);


      return {

        labels,

        datasets:[

          {
            label:"Revenue",

            data:
              labels.map(
                date => dataset[date].revenue
              ),

            borderColor:"green",

            backgroundColor:"green",

            borderWidth:3,

            tension:0.3
          },


          {
            label:"Cost of Goods Sold",

            data:
              labels.map(
                date => dataset[date].cost
              ),

            borderColor:"red",

            backgroundColor:"red",

            borderWidth:3,

            tension:0.3
          }

        ]

      };

    }


    setCoffeeChart(
      createChart(coffee)
    );


    setTeaChart(
      createChart(tea)
    );

  }



  useEffect(()=>{

    loadData();

  },[]);



  const chartOptions = (title)=>({

    responsive:true,

    plugins:{

      title:{
        display:true,
        text:title,
        font:{
          size:18
        }
      },


      legend:{
        position:"top"
      },


      tooltip:{

        callbacks:{

          label:function(context){

            return (
              context.dataset.label +
              ": $" +
              context.parsed.y.toLocaleString()
            );

          }

        }

      }

    },


    scales:{

      x:{
        title:{
          display:true,
          text:"Date"
        }
      },


      y:{

        beginAtZero:true,

        suggestedMax:20000,

        title:{
          display:true,
          text:"Amount ($)"
        },


        ticks:{

          callback:function(value){

            return "$" +
              Number(value).toLocaleString();

          }

        }

      }

    }

  });



  return (

    <div
      style={{
        width:"1000px",
        margin:"40px auto"
      }}
    >

      <h1 style={{textAlign:"center"}}>
        Coffee Shop Dashboard
      </h1>


      <div>

        <Line
          data={coffeeChart}
          options={
            chartOptions(
              "Coffee Sales Revenue vs COGS"
            )
          }
        />

      </div>


      <br />
      <br />


      <div>

        <Line
          data={teaChart}
          options={
            chartOptions(
              "Tea Sales Revenue vs COGS"
            )
          }
        />

      </div>


    </div>

  );

}


export default App;