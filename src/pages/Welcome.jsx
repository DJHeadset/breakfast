import { useNavigate } from "react-router-dom";
import welcome from "../resources/pic/Landing.png";
import springVillage from "../resources/pic/village/SpringVillage.png";
import summerVillage from "../resources/pic/village/SummerVillage.png";
import fallVillage from "../resources/pic/village/FallVillage.png";
import winterVillage from "../resources/pic/village/WinterVillage.png";
import clear from "../resources/pic/sky/Clear.png";
import partClear from "../resources/pic/sky/PartClear.png";
import partCloud from "../resources/pic/sky/PartCloud.png";
import fullCloud from "../resources/pic/sky/FullCloud.png";
import Rain from "../components/Rain";
import Snow from "../components/Snow";
import { useEffect, useState } from "react";

function Welcome() {
  const navigate = useNavigate();
  const [weather, setWeather] = useState(null);
  const [newVideos, setNewVideos] = useState(0);
  const [messages, setMessages] = useState([]);

  const month = new Date().getMonth();
  let village;

  function getSky(cloudCover) {
    if (cloudCover < 20) {
      return clear;
    } else if (cloudCover < 45) {
      return partClear;
    } else if (cloudCover < 75) {
      return partCloud;
    }
    return fullCloud;
  }

  function getWeatherEffect(code) {
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
      return "rain";
    } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
      return "snow";
    } else if (code >= 95 && code <= 99) {
      return "storm";
    }
    return null;
  }

  if (month >= 2 && month <= 4) {
    village = springVillage;
  } else if (month >= 5 && month <= 7) {
    village = summerVillage;
  } else if (month >= 8 && month <= 10) {
    village = fallVillage;
  } else {
    village = winterVillage;
  }

  const sky = weather ? getSky(weather.cloud_cover) : clear;

  const effect = weather ? getWeatherEffect(weather.weather_code) : null;

  useEffect(() => {
    const getWeather = async () => {
      try {
        const response = await fetch(
          "https://api.open-meteo.com/v1/forecast" +
            "?latitude=47.64" +
            "&longitude=20.19" +
            "&current=temperature_2m,relative_humidity_2m,weather_code,cloud_cover,wind_speed_10m,is_day" +
            "&timezone=Europe%2FBudapest",
        );

        if (!response.ok) {
          throw new Error(`Weather request failed: ${response.status}`);
        }

        const data = await response.json();

        setWeather(data.current);
      } catch (error) {
        console.error("Could not get weather:", error);
      }
    };

    const getWatchlistCount = async () => {
      try {
        const res = await fetch(
          `${process.env.REACT_APP_API_URL}/misc/get_watchlist`,
        );

        if (!res.ok) throw new Error("Watchlist request failed");

        const result = await res.json();
        const count = result.reduce(
          (total, creator) =>
            total + creator.videos.filter((video) => video.new === true).length,
          0,
        );

        setNewVideos(count);
      } catch (err) {
        console.error("Failed to get watchlist count:", err);
      }
    };

    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_API_URL}/misc/last_messages`,
        );

        if (!response.ok) throw new Error("Could not fetch messages");

        const data = await response.json();
        setMessages(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching machine logs:", err);
      }
    };

    const refreshDashboard = () => {
      getWeather();
      getWatchlistCount();
      fetchMessages();
    };

    refreshDashboard();

    const interval = setInterval(refreshDashboard, 15 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="fullscreen"
      style={{
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${sky})`,
          backgroundSize: "auto",
          backgroundPosition: "top left",
          backgroundRepeat: "no-repeat",
          transform: "scale(0.9)",
          transformOrigin: "top left",
          zIndex: 0,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${village})`,
          backgroundSize: "auto",
          backgroundPosition: "top left",
          backgroundRepeat: "no-repeat",
          transform: "scale(0.7)",
          transformOrigin: "top left",
          zIndex: 1,
        }}
      />

      {effect === "rain" && <Rain />}
      {effect === "snow" && <Snow />}

      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${welcome})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          zIndex: 3,
        }}
      />
      <div className="home-layout" style={{ zIndex: 4 }}>
        {/* LEFT: MENU */}
        <div className="menu-area">
          <div className="menu-buttons">
            <button
              className="btn btn-start"
              onClick={() => navigate("/breakfast")}
            >
              Reggeli Rulett
            </button>

            <button
              className="btn btn-start"
              onClick={() => navigate("/status")}
            >
              STATUS
            </button>

            <button className="btn btn-start" onClick={() => navigate("/math")}>
              Matek Gyakorlás
            </button>

            <button
              className="btn btn-start"
              onClick={() => navigate("/dashboard")}
            >
              Gyerekek
            </button>

            <button
              className="btn btn-start watchlist-button"
              onClick={() => navigate("/watchlist")}
            >
              Watchlist
              {newVideos > 0 && (
                <span className="notification-badge">{newVideos}</span>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT: MACHINE SPIRIT LOG */}
        <div className="machine-log">
          <h3>MACHINE SPIRIT LOG</h3>

          <div className="machine-log-messages">
            {messages.slice().map((item, index) => (
              <div className="machine-log-entry" key={item.timestamp || index}>
                <span className="machine-log-time">{item.displayTime}</span>
                <p>{item.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Welcome;
