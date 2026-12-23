
import React, { useState } from "react";
import "./App.css";

const initialData = {
  budget: 15000,
  price: 12000,
  year: 2020,
  mileage: 65000,
  maxMileage: 100000,
  fuel: "Petrol",
  transmission: "Automatic",
  usage: "Daily commuting",
  engine: "Good",
  transmissionCondition: "Good",
  exterior: "Good",
  interior: "Good",
  accidents: "No",
  service: "Complete",
  ownership: "Valid",
  tires: "Good",
  testDrive: "Normal",
};

const selectFields = [
  {
    key: "fuel",
    label: "Fuel Type",
    options: ["Petrol", "Diesel", "Hybrid", "Electric", "LPG"],
  },
  {
    key: "transmission",
    label: "Preferred Transmission",
    options: ["Automatic", "Manual"],
  },
  {
    key: "usage",
    label: "Intended Usage",
    options: [
      "Daily commuting",
      "Family transportation",
      "Long-distance travel",
      "Business",
      "Occasional use",
    ],
  },
  {
    key: "engine",
    label: "Engine Condition",
    options: ["Excellent", "Good", "Fair", "Poor", "Unknown"],
  },
  {
    key: "transmissionCondition",
    label: "Transmission Condition",
    options: ["Excellent", "Good", "Fair", "Poor", "Unknown"],
  },
  {
    key: "exterior",
    label: "Exterior Condition",
    options: ["Excellent", "Good", "Fair", "Poor"],
  },
  {
    key: "interior",
    label: "Interior Condition",
    options: ["Excellent", "Good", "Fair", "Poor"],
  },
  {
    key: "accidents",
    label: "Accident History",
    options: ["No", "Minor accident", "Major accident", "Unknown"],
  },
  {
    key: "service",
    label: "Service History",
    options: ["Complete", "Partial", "Missing", "Unknown"],
  },
  {
    key: "ownership",
    label: "Ownership Documents",
    options: ["Valid", "Incomplete", "Unclear"],
  },
  {
    key: "tires",
    label: "Tire Condition",
    options: ["Excellent", "Good", "Fair", "Poor"],
  },
  {
    key: "testDrive",
    label: "Test Drive Results",
    options: ["Normal", "Minor issues", "Major issues", "Not tested"],
  },
];

function analyzeCar(data) {
  const budget = Number(data.budget);
  const price = Number(data.price);
  const year = Number(data.year);
  const mileage = Number(data.mileage);
  const maxMileage = Number(data.maxMileage);

  if (
    ![budget, price, year, mileage, maxMileage].every(Number.isFinite) ||
    budget <= 0 ||
    price <= 0 ||
    year < 1900 ||
    year > new Date().getFullYear() ||
    mileage < 0 ||
    maxMileage <= 0
  ) {
    return {
      valid: false,
      message: "Please enter valid positive financial and vehicle information.",
    };
  }

  let score = 100;
  let rules = [];
  let recommendations = [];
  let criticalIssues = [];

  const addRule = (type, title, message, penalty = 0) => {
    rules.push({ type, title, message });
    score -= penalty;
  };

  // RULE 1: Budget compatibility
  const priceRatio = price / budget;

  if (priceRatio > 1) {
    addRule(
      "danger",
      "Over Budget",
      `The car costs $${(price - budget).toLocaleString()} more than your available budget.`,
      25
    );
    recommendations.push("Negotiate the price or consider a less expensive vehicle.");
  } else if (priceRatio >= 0.9) {
    addRule(
      "warning",
      "Limited Budget Flexibility",
      "The vehicle consumes at least 90% of your available budget. Keep money aside for repairs, registration and insurance.",
      8
    );
  } else {
    addRule(
      "success",
      "Budget Compatible",
      "The vehicle price is within your available budget.",
      0
    );
  }

  // RULE 2: Vehicle age
  const age = new Date().getFullYear() - year;

  if (age > 15) {
    addRule(
      "warning",
      "Older Vehicle",
      `The vehicle is approximately ${age} years old. Older vehicles may require more maintenance.`,
      12
    );
    recommendations.push("Inspect the suspension, cooling system, seals and other age-related components.");
  } else if (age <= 5) {
    addRule(
      "success",
      "Relatively New Vehicle",
      `The vehicle is approximately ${age} years old.`,
      0
    );
  } else {
    addRule(
      "info",
      "Moderate Vehicle Age",
      `The vehicle is approximately ${age} years old.`,
      3
    );
  }

  // RULE 3: Mileage
  if (mileage > maxMileage) {
    addRule(
      "warning",
      "Mileage Exceeds Your Limit",
      `The vehicle has ${mileage.toLocaleString()} km, exceeding your preferred maximum of ${maxMileage.toLocaleString()} km.`,
      12
    );
    recommendations.push("Check the timing system, suspension, engine wear and maintenance records.");
  } else if (mileage > 150000) {
    addRule(
      "warning",
      "High Mileage",
      "The vehicle has relatively high mileage even though it meets your selected limit.",
      8
    );
  } else {
    addRule(
      "success",
      "Acceptable Mileage",
      "The vehicle meets your mileage requirement.",
      0
    );
  }

  // RULE 4: Engine
  const enginePenalties = {
    Excellent: 0,
    Good: 3,
    Fair: 12,
    Poor: 35,
    Unknown: 15,
  };

  addRule(
    data.engine === "Poor" ? "danger" :
    data.engine === "Unknown" || data.engine === "Fair" ? "warning" : "success",
    "Engine Assessment",
    `Engine condition reported as ${data.engine}.`,
    enginePenalties[data.engine]
  );

  if (data.engine === "Poor") {
    criticalIssues.push("Poor engine condition");
    recommendations.push("Avoid purchasing until the engine has been professionally diagnosed and repair costs are established.");
  } else if (data.engine === "Fair" || data.engine === "Unknown") {
    recommendations.push("Arrange a professional engine inspection before making a purchase.");
  }

  // RULE 5: Transmission
  const transmissionPenalties = {
    Excellent: 0,
    Good: 3,
    Fair: 12,
    Poor: 30,
    Unknown: 15,
  };

  addRule(
    data.transmissionCondition === "Poor" ? "danger" :
    data.transmissionCondition === "Unknown" || data.transmissionCondition === "Fair" ? "warning" : "success",
    "Transmission Assessment",
    `Transmission condition reported as ${data.transmissionCondition}.`,
    transmissionPenalties[data.transmissionCondition]
  );

  if (data.transmissionCondition === "Poor") {
    criticalIssues.push("Poor transmission condition");
    recommendations.push("Have a qualified mechanic inspect the transmission and estimate repair costs.");
  }

  // RULE 6: Accident history
  if (data.accidents === "Major accident") {
    addRule(
      "danger",
      "Major Accident History",
      "The vehicle has a reported major accident history. Structural damage may affect safety.",
      30
    );
    criticalIssues.push("Major accident history");
    recommendations.push("Do not proceed without an independent structural and safety inspection.");
  } else if (data.accidents === "Minor accident") {
    addRule(
      "warning",
      "Minor Accident History",
      "The vehicle has a reported minor accident history.",
      8
    );
    recommendations.push("Check repaired panels, paintwork and accident documentation.");
  } else if (data.accidents === "Unknown") {
    addRule(
      "warning",
      "Unverified Accident History",
      "Accident history has not been confirmed.",
      10
    );
    recommendations.push("Obtain an independent vehicle history report where available.");
  } else {
    addRule(
      "success",
      "No Reported Accidents",
      "No accidents have been reported. This should still be independently verified."
    );
  }

  // RULE 7: Maintenance history
  const servicePenalties = {
    Complete: 0,
    Partial: 7,
    Missing: 15,
    Unknown: 12,
  };

  addRule(
    data.service === "Complete" ? "success" :
    data.service === "Partial" ? "info" : "warning",
    "Maintenance History",
    `Maintenance records are ${data.service.toLowerCase()}.`,
    servicePenalties[data.service]
  );

  if (data.service !== "Complete") {
    recommendations.push("Request maintenance invoices, service records and evidence of major scheduled repairs.");
  }

  // RULE 8: Legal ownership
  if (data.ownership === "Valid") {
    addRule(
      "success",
      "Ownership Documents",
      "The seller reports that the ownership documents are valid."
    );
  } else {
    addRule(
      "danger",
      "Documentation Risk",
      "Ownership documents are incomplete or unclear.",
      30
    );
    criticalIssues.push("Unverified legal ownership");
    recommendations.push("Do not pay or sign until ownership, registration and legal transfer eligibility are verified.");
  }

  // RULE 9: Tires
  const tirePenalties = {
    Excellent: 0,
    Good: 1,
    Fair: 5,
    Poor: 10,
  };

  addRule(
    data.tires === "Poor" || data.tires === "Fair" ? "warning" : "success",
    "Tire Assessment",
    `Tire condition reported as ${data.tires}.`,
    tirePenalties[data.tires]
  );

  if (data.tires === "Poor" || data.tires === "Fair") {
    recommendations.push("Inspect tire wear and include replacement costs in your budget.");
  }

  // RULE 10: Test drive
  if (data.testDrive === "Major issues") {
    addRule(
      "danger",
      "Major Test Drive Problems",
      "Major problems were noticed during the test drive.",
      25
    );
    criticalIssues.push("Major test drive problems");
    recommendations.push("Investigate the reported problems before considering the vehicle.");
  } else if (data.testDrive === "Minor issues") {
    addRule(
      "warning",
      "Minor Test Drive Problems",
      "Some problems were noticed during the test drive.",
      10
    );
    recommendations.push("Have the reported problems diagnosed and priced.");
  } else if (data.testDrive === "Not tested") {
    addRule(
      "warning",
      "Test Drive Required",
      "The vehicle has not been test-driven.",
      10
    );
    recommendations.push("Complete a safe test drive and professional inspection before buying.");
  } else {
    addRule(
      "success",
      "Normal Test Drive",
      "No obvious issues were reported during the test drive."
    );
  }

  // RULE 11: Buyer preferences
  if (data.fuel === "Electric" && data.usage === "Long-distance travel") {
    addRule(
      "info",
      "Charging Suitability",
      "For long-distance use, evaluate charging access, driving range and charging times."
    );
    recommendations.push("Check battery health, charging compatibility and real-world range.");
  }

  if (data.transmission === "Automatic" && data.transmissionCondition === "Unknown") {
    recommendations.push("Pay special attention to automatic transmission operation and diagnostic codes.");
  }

  score = Math.max(0, Math.min(100, score));

  // Final inference
  let decision;
  let decisionType;

  if (criticalIssues.length > 0) {
  decision = "AVOID BUYING";
  decisionType = "danger";
} else if (score < 50) {
  decision = "NOT RECOMMENDED";
  decisionType = "danger";
} else if (priceRatio > 1) {
  decision = "NEGOTIATE THE PRICE";
  decisionType = "warning";
} else if (
  score < 75 ||
  data.engine === "Fair" ||
  data.transmissionCondition === "Fair" ||
  data.accidents !== "No" ||
  data.testDrive !== "Normal"
) {
  decision = "BUY ONLY AFTER INSPECTION";
  decisionType = "warning";
} else if (priceRatio >= 0.9 || data.service !== "Complete") {
  decision = "NEGOTIATE THE PRICE";
  decisionType = "info";
} else {
  decision = "GOOD POTENTIAL PURCHASE";
  decisionType = "success";
}

  if (recommendations.length === 0) {
    recommendations.push("The vehicle meets the evaluated criteria. Arrange an independent pre-purchase inspection before committing.");
  }

  return {
    valid: true,
    score,
    age,
    priceRatio,
    decision,
    decisionType,
    rules,
    recommendations,
    criticalIssues,
  };
}

export default function App() {
  const [data, setData] = useState(initialData);
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState("dashboard");

  const update = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const money = value =>
    "$" + Number(value || 0).toLocaleString("en-US");

  const runAnalysis = () => {
    const analysis = analyzeCar(data);
    setResult(analysis);
    setTab("results");
  };

  const reset = () => {
    setData(initialData);
    setResult(null);
    setTab("dashboard");
  };

  const renderSelect = (key, label, options) => (
    <div className="form-field" key={key}>
      <label>{label}</label>
      <select
        value={data[key]}
        onChange={e => update(key, e.target.value)}
      >
        {options.map(option => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );

  const renderNumber = (key, label, suffix = "") => (
    <div className="form-field" key={key}>
      <label>{label}</label>
      <div className="number-wrap">
        <input
          type="number"
          min="0"
          value={data[key]}
          onChange={e => update(key, e.target.value)}
        />
        {suffix && <span>{suffix}</span>}
      </div>
    </div>
  );

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">🚘</div>
          <div>
            <h2>AutoExpert</h2>
            <span>Used Car Advisor</span>
          </div>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <button
          className={tab === "dashboard" ? "nav active" : "nav"}
          onClick={() => setTab("dashboard")}
        >
          <span>▦</span> Dashboard
        </button>

        <button
          className={tab === "buyer" ? "nav active" : "nav"}
          onClick={() => setTab("buyer")}
        >
          <span>♙</span> Buyer Preferences
        </button>

        <button
          className={tab === "vehicle" ? "nav active" : "nav"}
          onClick={() => setTab("vehicle")}
        >
          <span>🚗</span> Vehicle Information
        </button>

        <button
          className={tab === "results" ? "nav active" : "nav"}
          onClick={() => setTab("results")}
        >
          <span>◈</span> Expert Analysis
        </button>

        <div className="sidebar-footer">
          <div className="sidebar-tip">
            <span>💡</span>
            <strong>Smart Buying Tip</strong>
            <p>Never purchase a used car without an independent mechanical inspection.</p>
          </div>
          <small>AUTOEXPERT VERSION 1.0</small>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Used Car Advisor</span>
            <h1>
              {tab === "dashboard" ? "Dashboard" :
               tab === "buyer" ? "Buyer Preferences" :
               tab === "vehicle" ? "Vehicle Information" :
               "Expert System Analysis"}
            </h1>
          </div>
          <div className="online">
            <span></span> Expert System Online
          </div>
        </header>

        <section className="hero">
          <div>
            <span className="hero-label">YOUR SMART CAR BUYING ASSISTANT</span>
            <h2>Find the right car. Make a smarter decision.</h2>
            <p>Evaluate a used vehicle before purchasing it with our rule-based expert system.</p>
          </div>
          <div className="hero-car">🚙</div>
        </section>

        {tab === "dashboard" && (
          <>
            <div className="section-title">
              <div>
                <h2>Overview</h2>
                <p>Your used car evaluation workspace.</p>
              </div>
              <button className="primary-btn" onClick={() => setTab("buyer")}>
                + Start Evaluation
              </button>
            </div>

            <div className="stats-grid">
              <Stat icon="💰" label="Your Budget" value={money(data.budget)} color="purple"/>
              <Stat icon="🚘" label="Car Price" value={money(data.price)} color="blue"/>
              <Stat icon="📅" label="Manufacturing Year" value={data.year} color="orange"/>
              <Stat icon="🛣️" label="Mileage" value={Number(data.mileage).toLocaleString() + " km"} color="green"/>
            </div>

            <div className="dashboard-grid">
              <div className="card">
                <div className="card-heading">
                  <div>
                    <h3>Evaluation Process</h3>
                    <p>Complete the following steps.</p>
                  </div>
                  <span>📋</span>
                </div>

                {[
                  ["01", "Buyer Preferences", "Set your budget and vehicle requirements.", "buyer"],
                  ["02", "Vehicle Information", "Provide the vehicle's specifications and condition.", "vehicle"],
                  ["03", "Expert Analysis", "Run the decision engine and view recommendations.", "results"],
                ].map(([number, title, description, target]) => (
                  <div className="step" key={number}>
                    <div className="step-number">{number}</div>
                    <div>
                      <strong>{title}</strong>
                      <p>{description}</p>
                    </div>
                    <button onClick={() => setTab(target)}>→</button>
                  </div>
                ))}
              </div>

              <div className="card decision-card">
                <span className="decision-icon">🧠</span>
                <h3>Expert System</h3>
                <p>Our inference engine evaluates vehicle condition, cost, mileage, accident history and ownership documents.</p>
                <div className="feature-tags">
                  <span>Rule-based</span>
                  <span>Risk detection</span>
                  <span>Smart advice</span>
                </div>
                <button className="primary-btn full" onClick={() => setTab("buyer")}>
                  Evaluate a Vehicle →
                </button>
              </div>
            </div>

            {result?.valid && (
              <div className="card last-result">
                <h3>Last Evaluation</h3>
                <div className="last-result-row">
                  <div>
                    <strong>{result.decision}</strong>
                    <p>Vehicle suitability score: {result.score}/100</p>
                  </div>
                  <button className="secondary-btn" onClick={() => setTab("results")}>
                    View Results →
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {tab === "buyer" && (
          <section className="card form-card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">STEP 01</span>
                <h2>Buyer Preferences</h2>
                <p>Tell us about your financial situation and vehicle requirements.</p>
              </div>
              <span className="large-icon">👤</span>
            </div>

            <div className="form-section">
              <h3>Financial Information</h3>
              <div className="form-grid">
                {renderNumber("budget", "Maximum Available Budget", "$")}
              </div>
            </div>

            <div className="form-section">
              <h3>Vehicle Preferences</h3>
              <div className="form-grid">
                {renderSelect("fuel", "Preferred Fuel Type", ["Petrol", "Diesel", "Hybrid", "Electric", "LPG"])}
                {renderSelect("transmission", "Preferred Transmission", ["Automatic", "Manual"])}
                {renderNumber("maxMileage", "Maximum Acceptable Mileage", "km")}
                {renderSelect("usage", "Intended Vehicle Usage", [
                  "Daily commuting",
                  "Family transportation",
                  "Long-distance travel",
                  "Business",
                  "Occasional use",
                ])}
              </div>
            </div>

            <div className="form-actions">
              <button className="secondary-btn" onClick={() => setTab("dashboard")}>Back</button>
              <button className="primary-btn" onClick={() => setTab("vehicle")}>
                Next: Vehicle Information →
              </button>
            </div>
          </section>
        )}

        {tab === "vehicle" && (
          <section className="card form-card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">STEP 02</span>
                <h2>Vehicle Information</h2>
                <p>Enter the vehicle details and its reported condition.</p>
              </div>
              <span className="large-icon">🚘</span>
            </div>

            <div className="form-section">
              <h3>Basic Vehicle Details</h3>
              <div className="form-grid">
                {renderNumber("price", "Asking Price", "$")}
                {renderNumber("year", "Manufacturing Year")}
                {renderNumber("mileage", "Current Mileage", "km")}
              </div>
            </div>

            <div className="form-section">
              <h3>Mechanical Condition</h3>
              <div className="form-grid">
                {selectFields.slice(3, 5).map(field =>
                  renderSelect(field.key, field.label, field.options)
                )}
                {renderSelect("tires", "Tire Condition", ["Excellent", "Good", "Fair", "Poor"])}
                {renderSelect("testDrive", "Test Drive Results", ["Normal", "Minor issues", "Major issues", "Not tested"])}
              </div>
            </div>

            <div className="form-section">
              <h3>Vehicle History & Appearance</h3>
              <div className="form-grid">
                {selectFields.slice(5, 10).map(field =>
                  renderSelect(field.key, field.label, field.options)
                )}
              </div>
            </div>

            <div className="form-actions">
              <button className="secondary-btn" onClick={() => setTab("buyer")}>← Back</button>
              <button className="primary-btn" onClick={runAnalysis}>
                ✦ Analyze This Car
              </button>
            </div>
          </section>
        )}

        {tab === "results" && (
          <section className="results">

            {!result?.valid ? (
              <div className="card empty">
                <span>🔍</span>
                <h2>No Evaluation Yet</h2>
                <p>Complete the buyer preferences and vehicle information to run the expert system.</p>
                <button className="primary-btn" onClick={() => setTab("buyer")}>
                  Start Evaluation
                </button>
              </div>
            ) : (
              <>
                <div className={`decision-banner ${result.decisionType}`}>
                  <div className="decision-symbol">
                    {result.decisionType === "success" ? "✓" :
                     result.decisionType === "danger" ? "!" :
                     result.decisionType === "warning" ? "⚠" : "◈"}
                  </div>
                  <div>
                    <span>FINAL EXPERT RECOMMENDATION</span>
                    <h2>{result.decision}</h2>
                    <p>Based on the information provided, the expert system has completed its assessment.</p>
                  </div>
                </div>

                <div className="result-stats">
                  <div className="card score-card">
                    <span>Vehicle Suitability Score</span>
                    <div className="score-circle" style={{
                      "--score": `${result.score * 3.6}deg`
                    }}>
                      <div>
                        <strong>{result.score}</strong>
                        <small>/100</small>
                      </div>
                    </div>
                    <strong className="score-caption">
                      {result.score >= 85 ? "Very Good" :
                       result.score >= 70 ? "Good" :
                       result.score >= 50 ? "Fair" : "Poor"}
                    </strong>
                  </div>

                  <div className="card result-details">
                    <h3>Vehicle Summary</h3>
                    {[
                      ["Asking Price", money(data.price)],
                      ["Your Budget", money(data.budget)],
                      ["Price Difference", money(Number(data.budget) - Number(data.price))],
                      ["Manufacturing Year", data.year],
                      ["Vehicle Age", result.age + " years"],
                      ["Mileage", Number(data.mileage).toLocaleString() + " km"],
                      ["Engine", data.engine],
                      ["Accident History", data.accidents],
                    ].map(([label, value]) => (
                      <div className="detail-row" key={label}>
                        <span>{label}</span>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <div className="card-heading">
                    <div>
                      <h3>Expert System Findings</h3>
                      <p>Rules activated by your input information.</p>
                    </div>
                    <span>🧠</span>
                  </div>

                  {result.rules.map((rule, index) => (
                    <div className={`rule ${rule.type}`} key={index}>
                      <span className="rule-mark">
                        {rule.type === "success" ? "✓" :
                         rule.type === "danger" ? "!" :
                         rule.type === "warning" ? "⚠" : "i"}
                      </span>
                      <div>
                        <strong>{rule.title}</strong>
                        <p>{rule.message}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {result.criticalIssues.length > 0 && (
                  <div className="card critical-card">
                    <h3>Critical Issues Detected</h3>
                    {result.criticalIssues.map((issue, index) => (
                      <p key={index}>⚠ {issue}</p>
                    ))}
                  </div>
                )}

                <div className="card">
                  <div className="card-heading">
                    <div>
                      <h3>Expert Recommendations</h3>
                      <p>Recommended actions before making a decision.</p>
                    </div>
                    <span>💡</span>
                  </div>

                  {result.recommendations.map((item, index) => (
                    <div className="recommendation" key={index}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{item}</p>
                    </div>
                  ))}
                </div>

                <div className="result-disclaimer">
                  <strong>Important:</strong> This evaluation is based on information entered by the user and seller. It does not verify vehicle history or diagnose mechanical faults. Obtain an independent inspection, verify legal ownership, and check local registration requirements before purchasing.
                </div>

                <div className="form-actions">
                  <button className="secondary-btn" onClick={reset}>New Evaluation</button>
                  <button className="primary-btn" onClick={() => setTab("vehicle")}>
                    Edit Vehicle Information
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        <footer>
          <span>AutoExpert © 2026</span>
          <span>Used Car Buying Advisor Expert System</span>
        </footer>
      </main>
    </div>
  );
}

function Stat({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <span>{label}</span>
      <h2>{value}</h2>
      <small>Current evaluation data</small>
    </div>
  );
}
