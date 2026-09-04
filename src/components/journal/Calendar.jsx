function Calendar() {
  const days = [
    "", "", "", "", "",
    "1", "2",
    "3", "4", "5", "6", "7", "8", "9",
    "10", "11", "12", "13", "14", "15", "16",
    "17", "18", "19", "20", "21", "22", "23",
    "24", "25", "26", "27", "28", "29", "30",
    "31",
  ];

  return (
    <div className="paper-widget calendar">

      <div className="widget-header">
        <h3>August 2026</h3>

        <div>
          <button>‹</button>
          <button>›</button>
        </div>
      </div>

      <div className="week">
        <span>M</span>
        <span>T</span>
        <span>W</span>
        <span>T</span>
        <span>F</span>
        <span>S</span>
        <span>S</span>
      </div>

      <div className="days">

        {days.map((day, index) => (
          <span
            key={index}
            className={day === "12" ? "today" : ""}
          >
            {day}
          </span>
        ))}

      </div>

    </div>
  );
}

export default Calendar;