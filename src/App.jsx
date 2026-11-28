
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";
const WS = "ws://127.0.0.1:8000/ws/updates";

const TOKEN_KEY = "visitready_access_token";

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (mode === "register" && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const endpoint =
        mode === "login" ? "/auth/login" : "/auth/register";

      const body =
        mode === "login"
          ? { email: email.trim(), password }
          : {
              name: name.trim(),
              email: email.trim(),
              password,
            };

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Authentication failed. Please try again."
        );
      }

      if (!data.access_token || !data.user) {
        throw new Error("The server returned an invalid login response.");
      }

      onLogin(data.access_token, data.user);
    } catch (err) {
      setError(
        err.message || "Unable to connect to the VisitReady server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={authStyles.page}>
      <div style={authStyles.left}>
        <div style={authStyles.brand}>
          <div style={authStyles.brandIcon}>V</div>
          <div>
            <h2 style={authStyles.brandName}>VisitReady</h2>
            <p style={authStyles.brandSubtitle}>
              Service Readiness Platform
            </p>
          </div>
        </div>

        <div style={authStyles.leftContent}>
          <span style={authStyles.eyebrow}>
            SMARTER VISITS. BETTER READINESS.
          </span>

          <h1 style={authStyles.heroTitle}>
            Know before
            <br />
            you visit.
          </h1>

          <p style={authStyles.heroDescription}>
            Check service availability, monitor resources and
            plan your visits with confidence using VisitReady.
          </p>

          <div style={authStyles.featureList}>
            {[
              "Real-time resource monitoring",
              "Intelligent service readiness checks",
              "Alternative locations and time slots",
              "Visit planning and notifications",
            ].map((item) => (
              <div key={item} style={authStyles.feature}>
                <span style={authStyles.featureCheck}>✓</span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <p style={authStyles.footer}>
          VisitReady · Service Readiness Platform
        </p>
      </div>

      <div style={authStyles.right}>
        <form style={authStyles.form} onSubmit={handleSubmit}>
          <div style={authStyles.formTop}>
            <span style={authStyles.formEyebrow}>
              WELCOME TO VISITREADY
            </span>

            <h1 style={authStyles.formTitle}>
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>

            <p style={authStyles.formDescription}>
              {mode === "login"
                ? "Sign in to access your workspace."
                : "Register to start using VisitReady."}
            </p>
          </div>

          {mode === "register" && (
            <div style={authStyles.field}>
              <label style={authStyles.label}>Full Name</label>
              <input
                style={authStyles.input}
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                required
              />
            </div>
          )}

          <div style={authStyles.field}>
            <label style={authStyles.label}>Email Address</label>
            <input
              style={authStyles.input}
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div style={authStyles.field}>
            <label style={authStyles.label}>Password</label>

            <div style={authStyles.passwordWrapper}>
              <input
                style={authStyles.passwordInput}
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                minLength={8}
                required
              />

              <button
                type="button"
                style={authStyles.showPassword}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {mode === "register" && (
              <small style={authStyles.hint}>
                Password must contain at least 8 characters.
              </small>
            )}
          </div>

          {error && (
            <div style={authStyles.error}>
              {error}
            </div>
          )}

          <button
            type="submit"
            style={{
              ...authStyles.submit,
              opacity: loading ? 0.7 : 1,
            }}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>

          <div style={authStyles.switchText}>
            {mode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              style={authStyles.switchButton}
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const authStyles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    background: "#f7f9fc",
    fontFamily: "Inter, Arial, sans-serif",
  },
  left: {
    background: "linear-gradient(145deg, #102c50, #174c77)",
    color: "white",
    padding: "45px 9%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    minHeight: "100vh",
    boxSizing: "border-box",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
  },
  brandIcon: {
    width: "46px",
    height: "46px",
    borderRadius: "13px",
    background: "#ffffff",
    color: "#174c77",
    display: "grid",
    placeItems: "center",
    fontSize: "24px",
    fontWeight: 800,
  },
  brandName: {
    margin: 0,
    fontSize: "22px",
  },
  brandSubtitle: {
    margin: "4px 0 0",
    fontSize: "12px",
    color: "#c8d9e9",
  },
  leftContent: {
    maxWidth: "480px",
    margin: "55px auto",
  },
  eyebrow: {
    fontSize: "11px",
    letterSpacing: "2px",
    fontWeight: 700,
    color: "#9ac7ef",
  },
  heroTitle: {
    fontSize: "clamp(42px, 5vw, 64px)",
    lineHeight: 1.08,
    margin: "22px 0",
    letterSpacing: "-2px",
  },
  heroDescription: {
    fontSize: "16px",
    lineHeight: 1.8,
    color: "#d5e2ef",
    maxWidth: "430px",
  },
  featureList: {
    display: "grid",
    gap: "19px",
    marginTop: "42px",
  },
  feature: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    fontSize: "14px",
    color: "#edf5fc",
  },
  featureCheck: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.16)",
    display: "grid",
    placeItems: "center",
    color: "#9ee6c2",
    fontWeight: 700,
  },
  footer: {
    fontSize: "12px",
    color: "#b5cce0",
  },
  right: {
    display: "grid",
    placeItems: "center",
    padding: "35px 22px",
    boxSizing: "border-box",
  },
  form: {
    width: "100%",
    maxWidth: "420px",
    background: "#ffffff",
    padding: "42px",
    borderRadius: "18px",
    boxShadow: "0 12px 45px rgba(20,45,75,0.08)",
    boxSizing: "border-box",
  },
  formTop: {
    marginBottom: "32px",
  },
  formEyebrow: {
    color: "#2670b2",
    fontSize: "10px",
    letterSpacing: "1.5px",
    fontWeight: 800,
  },
  formTitle: {
    fontSize: "30px",
    color: "#172d45",
    margin: "12px 0 8px",
  },
  formDescription: {
    color: "#738196",
    fontSize: "14px",
    lineHeight: 1.6,
    margin: 0,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "9px",
    marginBottom: "21px",
  },
  label: {
    color: "#273d54",
    fontSize: "13px",
    fontWeight: 700,
  },
  input: {
    width: "100%",
    padding: "14px",
    border: "1px solid #dce4ed",
    borderRadius: "9px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  },
  passwordWrapper: {
    display: "flex",
    border: "1px solid #dce4ed",
    borderRadius: "9px",
    alignItems: "center",
    overflow: "hidden",
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    padding: "14px",
    border: "none",
    outline: "none",
    fontSize: "14px",
  },
  showPassword: {
    border: "none",
    background: "white",
    color: "#2670b2",
    padding: "12px",
    cursor: "pointer",
    fontWeight: 700,
  },
  hint: {
    color: "#8492a4",
    fontSize: "11px",
  },
  error: {
    background: "#fff0f0",
    border: "1px solid #ffd5d5",
    color: "#b42318",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "13px",
    marginBottom: "18px",
  },
  submit: {
    width: "100%",
    padding: "15px",
    border: "none",
    borderRadius: "9px",
    background: "#1764a5",
    color: "white",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    marginTop: "5px",
  },
  switchText: {
    textAlign: "center",
    color: "#718096",
    fontSize: "13px",
    marginTop: "25px",
  },
  switchButton: {
    border: "none",
    background: "transparent",
    color: "#1764a5",
    fontWeight: 700,
    marginLeft: "5px",
    cursor: "pointer",
  },
};


function App() {
  // AUTHENTICATION
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // EXISTING WORKSPACE DATA
  const [organisations, setOrganisations] = useState([]);
  const [services, setServices] = useState([]);
  const [resources, setResources] = useState([]);

  const [selectedService, setSelectedService] = useState(null);
  const [readiness, setReadiness] = useState(null);

  const [loading, setLoading] = useState(false);
  const [updatingResource, setUpdatingResource] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [impactData, setImpactData] = useState(null);
  const [impactResource, setImpactResource] = useState("");
  const [impactLoading, setImpactLoading] = useState(false);
  const [impactReadinessResults, setImpactReadinessResults] = useState([]);

  const [automaticImpact, setAutomaticImpact] = useState(null);
  const [automaticImpactLoading, setAutomaticImpactLoading] = useState(false);

  const [alternatives, setAlternatives] = useState(null);
  const [alternativesLoading, setAlternativesLoading] = useState(false);
  const [alternativesError, setAlternativesError] = useState("");

  const [overviewReadiness, setOverviewReadiness] = useState([]);
  const [overviewLoading, setOverviewLoading] = useState(false);

  const [visitForms, setVisitForms] = useState({});
  const [bookingLoading, setBookingLoading] = useState(null);
  const [bookingResults, setBookingResults] = useState({});
  const [bookingErrors, setBookingErrors] = useState({});

  const [visits, setVisits] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [notificationUpdating, setNotificationUpdating] = useState(null);

  const [socketConnected, setSocketConnected] = useState(false);
  const [activePage, setActivePage] = useState("overview");

  // --------------------------------------------------
  // AUTHENTICATION FUNCTIONS
  // --------------------------------------------------

  function handleLogin(token, loggedInUser) {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(loggedInUser);
    setError("");
    setSuccess("");
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setOrganisations([]);
    setServices([]);
    setResources([]);
    setVisits([]);
    setNotifications([]);
    setActivePage("overview");
    setSocketConnected(false);
  }

  // VERIFY EXISTING SESSION
  useEffect(() => {
    async function verifySession() {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          localStorage.removeItem(TOKEN_KEY);
          setUser(null);
        } else {
          const data = await response.json();
          setUser(data.user);
        }
      } catch {
        setUser(null);
        localStorage.removeItem(TOKEN_KEY);
      } finally {
        setAuthLoading(false);
      }
    }

    verifySession();
  }, []);

  // --------------------------------------------------
  // LOAD DATA
  // --------------------------------------------------

  async function loadData() {
    try {
      setError("");

      const [orgResponse, serviceResponse, resourceResponse] =
        await Promise.all([
          fetch(`${API}/organisations`),
          fetch(`${API}/services`),
          fetch(`${API}/resources`),
        ]);

      if (!orgResponse.ok || !serviceResponse.ok || !resourceResponse.ok) {
        throw new Error("Unable to load project data.");
      }

      const [orgData, serviceData, resourceData] = await Promise.all([
        orgResponse.json(),
        serviceResponse.json(),
        resourceResponse.json(),
      ]);

      setOrganisations(Array.isArray(orgData) ? orgData : []);
      setServices(Array.isArray(serviceData) ? serviceData : []);
      setResources(Array.isArray(resourceData) ? resourceData : []);
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    }
  }

  async function loadWorkspaceData() {
    try {
      setWorkspaceLoading(true);

      const [visitResponse, notificationResponse] = await Promise.all([
        fetch(`${API}/visits`),
        fetch(`${API}/notifications`),
      ]);

      if (!visitResponse.ok || !notificationResponse.ok) {
        throw new Error("Unable to load visits or notifications.");
      }

      const [visitData, notificationData] = await Promise.all([
        visitResponse.json(),
        notificationResponse.json(),
      ]);

      setVisits(Array.isArray(visitData) ? visitData : []);
      setNotifications(Array.isArray(notificationData) ? notificationData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setWorkspaceLoading(false);
    }
  }

  // LOAD DATA AFTER LOGIN
  useEffect(() => {
    if (!user) return;

    loadData();
    loadWorkspaceData();
  }, [user]);

  // --------------------------------------------------
  // NOTIFICATIONS
  // --------------------------------------------------

  async function markNotificationRead(notificationId) {
    try {
      setNotificationUpdating(notificationId);

      const response = await fetch(
        `${API}/notifications/${notificationId}/read`,
        { method: "PATCH" }
      );

      if (!response.ok) {
        throw new Error("Unable to update notification.");
      }

      await loadWorkspaceData();
      setSuccess("Notification marked as read.");
    } catch (err) {
      setError(err.message);
    } finally {
      setNotificationUpdating(null);
    }
  }

  // --------------------------------------------------
  // ALTERNATIVE LOCATIONS
  // --------------------------------------------------

  async function findAlternativeLocations(serviceId) {
    try {
      setAlternativesLoading(true);
      setAlternatives(null);
      setAlternativesError("");

      const response = await fetch(`${API}/alternatives/${serviceId}`);

      if (!response.ok) {
        throw new Error("Unable to find alternative locations.");
      }

      setAlternatives(await response.json());
    } catch (err) {
      setAlternativesError(err.message);
    } finally {
      setAlternativesLoading(false);
    }
  }

  // --------------------------------------------------
  // READINESS
  // --------------------------------------------------

  async function checkReadiness(serviceId) {
    try {
      setSelectedService(serviceId);
      setReadiness(null);
      setAlternatives(null);
      setAlternativesError("");
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/readiness/${serviceId}`);

      if (!response.ok) {
        throw new Error("Unable to check service readiness.");
      }

      const data = await response.json();
      setReadiness(data);

      if (data.readiness !== "ready") {
        await findAlternativeLocations(serviceId);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // --------------------------------------------------
  // VISIT PLANNING
  // --------------------------------------------------

  function updateVisitForm(serviceId, field, value) {
    setVisitForms((previous) => ({
      ...previous,
      [serviceId]: {
        ...(previous[serviceId] || {
          visitor_name: "",
          contact: "",
          preferred_time: "",
        }),
        [field]: value,
      },
    }));

    setBookingErrors((previous) => ({
      ...previous,
      [serviceId]: "",
    }));
  }

  async function planVisit(serviceId, serviceName, organisationName) {
    const form = visitForms[serviceId] || {};

    if (!form.visitor_name?.trim()) {
      setBookingErrors((previous) => ({
        ...previous,
        [serviceId]: "Please enter your name.",
      }));
      return;
    }

    if (!form.preferred_time) {
      setBookingErrors((previous) => ({
        ...previous,
        [serviceId]: "Please select an available time slot.",
      }));
      return;
    }

    try {
      setBookingLoading(serviceId);

      setBookingErrors((previous) => ({
        ...previous,
        [serviceId]: "",
      }));

      setBookingResults((previous) => ({
        ...previous,
        [serviceId]: null,
      }));

      const response = await fetch(`${API}/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: serviceId,
          preferred_time: form.preferred_time,
          visitor_name: form.visitor_name.trim(),
          contact: form.contact?.trim() || "",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const detail = data.detail;
        throw new Error(
          typeof detail === "string"
            ? detail
            : detail?.message || "Unable to plan your visit."
        );
      }

      const visit = data.visit || data;

      setBookingResults((previous) => ({
        ...previous,
        [serviceId]: {
          ...visit,
          id: visit.id || visit.visit_id || "Visit saved",
          service_name: visit.service_name || serviceName,
          organisation_name: visit.organisation_name || organisationName,
          visitor_name: visit.visitor_name || form.visitor_name,
          preferred_time: visit.preferred_time || form.preferred_time,
        },
      }));

      await loadWorkspaceData();
      setSuccess("Visit planned successfully.");
    } catch (err) {
      setBookingErrors((previous) => ({
        ...previous,
        [serviceId]: err.message,
      }));
    } finally {
      setBookingLoading(null);
    }
  }

  function renderVisitPlanner(
    serviceId,
    serviceName,
    organisationName,
    availableTimes
  ) {
    const form = visitForms[serviceId] || {
      visitor_name: "",
      contact: "",
      preferred_time: "",
    };

    const result = bookingResults[serviceId];
    const isSubmitting = bookingLoading === serviceId;

    if (!availableTimes || availableTimes.length === 0) {
      return (
        <div className="result" style={{ marginTop: "16px" }}>
          <h3>Visit Planning</h3>
          <p>No time slots are currently configured for this service.</p>
        </div>
      );
    }

    return (
      <div className="result" style={{ marginTop: "18px" }}>
        <h3>Plan Your Visit</h3>
        <p className="panel-description">
          Select a time slot and enter your details to plan your visit.
        </p>

        {result ? (
          <div className="success" style={{ marginTop: "14px" }}>
            <h3>Visit Planned Successfully!</h3>
            <p>Your visit has been saved in VisitReady.</p>

            <div className="requirement">
              <span>Visit ID</span><strong>{result.id}</strong>
            </div>
            <div className="requirement">
              <span>Service</span><strong>{result.service_name}</strong>
            </div>
            <div className="requirement">
              <span>Organisation</span>
              <strong>{result.organisation_name}</strong>
            </div>
            <div className="requirement">
              <span>Visitor</span><strong>{result.visitor_name}</strong>
            </div>
            <div className="requirement">
              <span>Time</span><strong>{result.preferred_time}</strong>
            </div>
          </div>
        ) : (
          <div className="requirements">
            <label>Visitor Name</label>
            <input
              type="text"
              value={form.visitor_name}
              placeholder="Enter your name"
              onChange={(event) =>
                updateVisitForm(serviceId, "visitor_name", event.target.value)
              }
            />

            <label>Contact Number (Optional)</label>
            <input
              type="text"
              value={form.contact}
              placeholder="Enter your contact number"
              onChange={(event) =>
                updateVisitForm(serviceId, "contact", event.target.value)
              }
            />

            <label>Available Time Slots</label>
            <select
              value={form.preferred_time}
              onChange={(event) =>
                updateVisitForm(serviceId, "preferred_time", event.target.value)
              }
            >
              <option value="">Select a time</option>
              {availableTimes.map((time) => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>

            {bookingErrors[serviceId] && (
              <p className="error">{bookingErrors[serviceId]}</p>
            )}

            <button
              className="primary-button"
              onClick={() =>
                planVisit(serviceId, serviceName, organisationName)
              }
              disabled={isSubmitting}
            >
              {isSubmitting ? "Planning..." : "Confirm Visit"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------
  // IMPACT ANALYSIS
  // --------------------------------------------------

  async function analyzeImpact(resourceId) {
    if (!resourceId) return;

    try {
      setImpactLoading(true);
      setImpactData(null);
      setImpactReadinessResults([]);
      setImpactResource(resourceId);
      setError("");

      const response = await fetch(`${API}/impact/${resourceId}`);

      if (!response.ok) {
        throw new Error("Unable to analyse resource impact.");
      }

      const data = await response.json();
      setImpactData(data);

      const affected = data.affected_services || data.services || [];

      const serviceIds = affected
        .map((item) =>
          typeof item === "string" ? item : item.id || item.service_id
        )
        .filter(Boolean);

      const results = await Promise.all(
        serviceIds.map(async (serviceId) => {
          try {
            const result = await fetch(`${API}/readiness/${serviceId}`);

            if (!result.ok) {
              return {
                service_id: serviceId,
                readiness: "unknown",
                checked_resources: [],
                blockers: [],
              };
            }

            return await result.json();
          } catch {
            return {
              service_id: serviceId,
              readiness: "unknown",
              checked_resources: [],
              blockers: [],
            };
          }
        })
      );

      setImpactReadinessResults(results);
    } catch (err) {
      setError(err.message);
    } finally {
      setImpactLoading(false);
    }
  }

  async function generateAutomaticImpact(resourceId) {
    try {
      setAutomaticImpactLoading(true);
      setAutomaticImpact(null);

      const response = await fetch(`${API}/impact/${resourceId}`);

      if (!response.ok) {
        throw new Error("Unable to calculate automatic impact.");
      }

      const data = await response.json();

      const affected = Array.isArray(data.affected_services)
        ? data.affected_services
        : Array.isArray(data.services) ? data.services : [];

      const affectedIds = affected
        .map((item) =>
          typeof item === "string" ? item : item.id || item.service_id
        )
        .filter(Boolean);

      const readinessResults = await Promise.all(
        affectedIds.map(async (serviceId) => {
          try {
            const result = await fetch(`${API}/readiness/${serviceId}`);

            if (!result.ok) {
              return {
                service_id: serviceId,
                readiness: "unknown",
                message: "Could not retrieve readiness.",
              };
            }

            return await result.json();
          } catch {
            return {
              service_id: serviceId,
              readiness: "unknown",
              message: "Could not retrieve readiness.",
            };
          }
        })
      );

      setAutomaticImpact({
        resource: data.resource || null,
        resourceId,
        affectedServices: affected,
        readinessResults,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setAutomaticImpactLoading(false);
    }
  }

  async function handleResourceStatusChange(resourceId, newStatus) {
    try {
      setUpdatingResource(resourceId);
      setError("");
      setSuccess("");

      const response = await fetch(`${API}/resources/${resourceId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Unable to update resource status.");
      }

      await response.json();

      setSuccess("Resource status updated successfully.");

      await loadData();

      if (selectedService) {
        await checkReadiness(selectedService);
      }

      if (impactResource === resourceId) {
        await analyzeImpact(resourceId);
      }

      await generateAutomaticImpact(resourceId);
      await loadWorkspaceData();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingResource(null);
    }
  }

  // --------------------------------------------------
  // OVERVIEW AND REAL-TIME DATA
  // --------------------------------------------------

  useEffect(() => {
    async function loadOverviewReadiness() {
      if (services.length === 0) {
        setOverviewReadiness([]);
        return;
      }

      try {
        setOverviewLoading(true);

        const results = await Promise.all(
          services.map(async (service) => {
            try {
              const response = await fetch(
                `${API}/readiness/${service.id}`
              );

              if (!response.ok) {
                return {
                  service_id: service.id,
                  readiness: "unknown",
                };
              }

              const data = await response.json();

              return {
                ...data,
                service_id: service.id,
              };
            } catch {
              return {
                service_id: service.id,
                readiness: "unknown",
              };
            }
          })
        );

        setOverviewReadiness(results);
      } finally {
        setOverviewLoading(false);
      }
    }

    if (user) {
      loadOverviewReadiness();
    }
  }, [services, resources, user]);

  useEffect(() => {
    if (!user) return;

    const socket = new WebSocket(WS);

    socket.onopen = () => {
      console.log("VisitReady real-time connection established.");
      setSocketConnected(true);
    };

    socket.onmessage = async (event) => {
      try {
        const update = JSON.parse(event.data);

        if (update.event === "resource_status_changed") {
          await loadData();
          await loadWorkspaceData();

          if (selectedService) {
            const response = await fetch(
              `${API}/readiness/${selectedService}`
            );

            if (response.ok) {
              const data = await response.json();
              setReadiness(data);

              if (data.readiness !== "ready") {
                await findAlternativeLocations(selectedService);
              } else {
                setAlternatives(null);
                setAlternativesError("");
              }
            }
          }

          if (impactResource) {
            await analyzeImpact(impactResource);
          }

          setSuccess(
            `Live update: ${update.resource?.name || "Resource"} status changed.`
          );
        }
      } catch (err) {
        console.error("Real-time update error:", err);
      }
    };

    socket.onerror = () => {
      setSocketConnected(false);
    };

    socket.onclose = () => {
      setSocketConnected(false);
    };

    return () => {
      socket.close();
    };
  }, [user, selectedService, impactResource]);

  // --------------------------------------------------
  // COUNTS AND HELPERS
  // --------------------------------------------------

  const availableCount = resources.filter(
    (r) => r.status === "available"
  ).length;

  const unavailableCount = resources.filter(
    (r) => r.status === "unavailable"
  ).length;

  const unknownCount = resources.filter(
    (r) => r.status === "unknown"
  ).length;

  const unreadCount = notifications.filter((n) => !n.read).length;

  function getOrganisationName(organisationId) {
    const organisation = organisations.find(
      (org) => org.id === organisationId
    );

    return organisation?.name || "Organisation";
  }

  function getResourceName(resourceId) {
    const resource = resources.find((item) => item.id === resourceId);
    return resource?.name || resourceId;
  }

  function statusLabel(status) {
    if (status === "ready") return "READY";
    if (status === "at_risk") return "AT RISK";
    if (status === "blocked") return "BLOCKED";
    if (status === "available") return "Available";
    if (status === "unavailable") return "Unavailable";
    if (status === "unknown") return "Needs verification";
    return status || "Unknown";
  }

  // --------------------------------------------------
  // OVERVIEW PAGE
  // --------------------------------------------------

  function renderOverview() {
    const readyCount = overviewReadiness.filter(
      (item) => item.readiness === "ready"
    ).length;

    const blockedCount = overviewReadiness.filter(
      (item) => item.readiness === "blocked"
    ).length;

    const atRiskCount = overviewReadiness.filter(
      (item) => item.readiness === "at_risk"
    ).length;

    const unknownReadinessCount = overviewReadiness.filter(
      (item) =>
        !["ready", "blocked", "at_risk"].includes(item.readiness)
    ).length;

    const recentNotifications = [...notifications]
      .sort(
        (a, b) =>
          new Date(b.created_at || 0) - new Date(a.created_at || 0)
      )
      .slice(0, 4);

    const recentVisits = [...visits]
      .sort(
        (a, b) =>
          new Date(b.created_at || 0) - new Date(a.created_at || 0)
      )
      .slice(0, 3);

    return (
      <>
        <div className="overview-welcome">
          <div>
            <span className="overview-eyebrow">WORKSPACE OVERVIEW</span>
            <h1>Service Readiness Overview</h1>
            <p>
              Know before you visit. Monitor service availability,
              identify operational issues and plan visits confidently.
            </p>
          </div>

          <div className="overview-live">
            <span className={socketConnected ? "live-dot" : "offline-dot"} />
            {socketConnected ? "Live system connection" : "Reconnecting"}
          </div>
        </div>

        <div className="stats dashboard-stats">
          <div className="stat-card dashboard-stat">
            <div className="stat-top">
              <span>Organisations</span>
              <div className="dashboard-stat-icon blue-icon">⌂</div>
            </div>
            <h2>{organisations.length}</h2>
            <small>Registered locations</small>
          </div>

          <div className="stat-card dashboard-stat">
            <div className="stat-top">
              <span>Services</span>
              <div className="dashboard-stat-icon purple-icon">◉</div>
            </div>
            <h2>{services.length}</h2>
            <small>Configured services</small>
          </div>

          <div className="stat-card dashboard-stat">
            <div className="stat-top">
              <span>Available Resources</span>
              <div className="dashboard-stat-icon green-icon">✓</div>
            </div>
            <h2>{availableCount}</h2>
            <small>Currently operational</small>
          </div>

          <div className="stat-card dashboard-stat">
            <div className="stat-top">
              <span>Unavailable Resources</span>
              <div className="dashboard-stat-icon red-icon">!</div>
            </div>
            <h2>{unavailableCount}</h2>
            <small>Require attention</small>
          </div>
        </div>

        <section className="panel readiness-dashboard">
          <div className="panel-heading">
            <div>
              <h2>Service Readiness</h2>
              <p>Current operational status of all configured services.</p>
            </div>
            <div className="panel-icon">◉</div>
          </div>

          {overviewLoading ? (
            <p className="loading">Calculating service readiness...</p>
          ) : (
            <>
              <div className="readiness-cards">
                <div className="readiness-card ready-card">
                  <span>Ready</span>
                  <strong>{readyCount}</strong>
                  <small>Can be completed</small>
                </div>
                <div className="readiness-card risk-card">
                  <span>At Risk</span>
                  <strong>{atRiskCount}</strong>
                  <small>Needs attention</small>
                </div>
                <div className="readiness-card blocked-card">
                  <span>Blocked</span>
                  <strong>{blockedCount}</strong>
                  <small>Cannot be completed</small>
                </div>
                <div className="readiness-card unknown-card">
                  <span>Unknown</span>
                  <strong>{unknownReadinessCount}</strong>
                  <small>Needs verification</small>
                </div>
              </div>

              <div className="readiness-progress">
                <div
                  className="progress-ready"
                  style={{
                    width: `${
                      services.length
                        ? (readyCount / services.length) * 100
                        : 0
                    }%`,
                  }}
                />
                <div
                  className="progress-risk"
                  style={{
                    width: `${
                      services.length
                        ? (atRiskCount / services.length) * 100
                        : 0
                    }%`,
                  }}
                />
                <div
                  className="progress-blocked"
                  style={{
                    width: `${
                      services.length
                        ? (blockedCount / services.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              <div className="readiness-legend">
                <span><i className="legend-ready" /> Ready</span>
                <span><i className="legend-risk" /> At Risk</span>
                <span><i className="legend-blocked" /> Blocked</span>
              </div>
            </>
          )}
        </section>

        <section className="panel quick-actions-panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Navigate directly to important workspace operations.</p>
            </div>
          </div>

          <div className="quick-actions">
            {[
              ["Check Services", "Evaluate service readiness", "services", "◉"],
              ["Manage Resources", "Update resource availability", "resources", "▤"],
              ["Analyse Impact", "Identify affected services", "impact-analysis", "⌁"],
              ["View Visits", "Track planned visits", "visits", "▣"],
            ].map(([title, description, page, icon]) => (
              <button
                className="quick-action"
                key={page}
                onClick={() => {
                  setActivePage(page);
                  if (page === "visits") loadWorkspaceData();
                }}
              >
                <span className="quick-action-icon blue-icon">{icon}</span>
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
                <span className="quick-arrow">→</span>
              </button>
            ))}
          </div>
        </section>

        <div className="content-grid dashboard-lower">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Registered Organisations</h2>
                <p>Organisations connected to VisitReady.</p>
              </div>
              <div className="panel-icon">⌂</div>
            </div>

            <div className="organisation-list">
              {organisations.map((org) => (
                <div className="organisation" key={org.id}>
                  <div className="org-icon">⌂</div>
                  <div>
                    <strong>{org.name}</strong>
                    <span>{org.location || org.id}</span>
                  </div>
                </div>
              ))}
            </div>

            {organisations.length === 0 && (
              <p className="empty-dashboard">No organisations registered.</p>
            )}
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Resource Summary</h2>
                <p>Current monitored resource status.</p>
              </div>
              <div className="panel-icon">▤</div>
            </div>

            <div className="resource-summary">
              <div className="resource-row">
                <span>Available</span>
                <strong className="green">{availableCount}</strong>
              </div>
              <div className="resource-row">
                <span>Unavailable</span>
                <strong className="red">{unavailableCount}</strong>
              </div>
              <div className="resource-row">
                <span>Unknown</span>
                <strong>{unknownCount}</strong>
              </div>
              <div className="resource-row">
                <span>Total Resources</span>
                <strong>{resources.length}</strong>
              </div>
            </div>

            <button
              className="text-action"
              onClick={() => setActivePage("resources")}
            >
              View all resources →
            </button>
          </section>
        </div>

        <div className="content-grid dashboard-lower activity-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Recent Notifications</h2>
                <p>Latest system-generated updates.</p>
              </div>
              <div className="panel-icon">◌</div>
            </div>

            {recentNotifications.length > 0 ? (
              <div className="activity-list">
                {recentNotifications.map((notification) => (
                  <div className="activity-item" key={notification.id}>
                    <span className="activity-dot" />
                    <div>
                      <strong>{notification.message}</strong>
                      <small>
                        {notification.created_at
                          ? new Date(notification.created_at).toLocaleString()
                          : "Date unavailable"}
                      </small>
                    </div>
                    <span
                      className={`activity-status ${
                        notification.read ? "read" : "unread"
                      }`}
                    >
                      {notification.read ? "Read" : "New"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-dashboard">No recent notifications.</p>
            )}

            <button
              className="text-action"
              onClick={() => {
                setActivePage("notifications");
                loadWorkspaceData();
              }}
            >
              View all notifications →
            </button>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Recent Planned Visits</h2>
                <p>Latest visit records.</p>
              </div>
              <div className="panel-icon">▣</div>
            </div>

            {recentVisits.length > 0 ? (
              <div className="activity-list">
                {recentVisits.map((visit) => (
                  <div className="activity-item" key={visit.id}>
                    <span className="visit-activity-icon">▣</span>
                    <div>
                      <strong>{visit.service_name || "Service Visit"}</strong>
                      <small>
                        {visit.organisation_name || "Organisation"} ·{" "}
                        {visit.visitor_name || "Visitor"}
                      </small>
                      <small>Time: {visit.preferred_time || "Not specified"}</small>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-dashboard">No visits planned yet.</p>
            )}

            <button
              className="text-action"
              onClick={() => {
                setActivePage("visits");
                loadWorkspaceData();
              }}
            >
              View all visits →
            </button>
          </section>
        </div>
      </>
    );
  }

  // --------------------------------------------------
  // ALTERNATIVE LOCATIONS
  // --------------------------------------------------

  function renderAlternativeLocations() {
    if (alternativesLoading) {
      return (
        <div className="result" style={{ marginTop: "20px" }}>
          <h3>Finding Alternative Locations</h3>
          <p>
            Checking other organisations and evaluating their required resources...
          </p>
        </div>
      );
    }

    if (alternativesError) {
      return (
        <div className="result" style={{ marginTop: "20px" }}>
          <h3>Alternative Location Search</h3>
          <p>{alternativesError}</p>
        </div>
      );
    }

    if (!alternatives) return null;

    return (
      <div className="result" style={{ marginTop: "20px" }}>
        <div className="result-heading">
          <div>
            <h3>Alternative Locations</h3>
            <p>Other organisations offering this service.</p>
          </div>
          <span className="service-count">
            {alternatives.total_alternatives || 0} found
          </span>
        </div>

        {alternatives.alternatives?.length > 0 ? (
          alternatives.alternatives.map((alternative) => (
            <div
              className="panel"
              key={alternative.service_id}
              style={{ marginTop: "14px" }}
            >
              <div className="result-heading">
                <div>
                  <h3>{alternative.organisation}</h3>
                  <p>{alternative.location}</p>
                </div>
                <span className="status ready">
                  {statusLabel(alternative.readiness)}
                </span>
              </div>

              <p><strong>Service:</strong> {alternative.service_name}</p>

              <div className="requirements">
                <h4>Available Time Slots</h4>

                {alternative.available_times?.length > 0 ? (
                  <div className="resource-summary">
                    {alternative.available_times.map((time) => (
                      <span
                        key={time}
                        className="service-count"
                        style={{
                          display: "inline-block",
                          margin: "5px",
                          padding: "8px 14px",
                        }}
                      >
                        {time}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p>No time slots are currently configured.</p>
                )}
              </div>

              <p className="panel-description">
                All required resources at this location are currently available.
              </p>

              {renderVisitPlanner(
                alternative.service_id,
                alternative.service_name,
                alternative.organisation,
                alternative.available_times || []
              )}
            </div>
          ))
        ) : (
          <p>
            No ready alternative locations were found for this service.
            Please check again after resource statuses change.
          </p>
        )}
      </div>
    );
  }

  // --------------------------------------------------
  // SERVICES PAGE
  // --------------------------------------------------

  function renderServices() {
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>Services</h1>
            <p>
              Check whether a service is ready before visiting an organisation.
            </p>
          </div>
        </div>

        <div className="service-list">
          {services.map((service) => {
            const requiredResources = (service.required_resources || []).map(
              (id) => resources.find((resource) => resource.id === id)
            );

            const isSelected = selectedService === service.id;
            const showResult = isSelected && readiness;

            return (
              <section className="panel service-panel" key={service.id}>
                <div className="service-heading">
                  <div>
                    <h2>{service.name}</h2>
                    <p>{getOrganisationName(service.organisation_id)}</p>
                  </div>
                  <span className="service-count">
                    {requiredResources.length} requirements
                  </span>
                </div>

                <p>{service.description}</p>

                <div className="requirements">
                  <h3>Required Resources</h3>

                  {requiredResources.map((resource, index) => (
                    <div className="requirement" key={index}>
                      <span>
                        {resource?.name || service.required_resources[index]}
                      </span>
                      <span
                        className={`resource-status ${
                          resource?.status || "unknown"
                        }`}
                      >
                        {statusLabel(resource?.status || "unknown")}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  className="primary-button"
                  onClick={() => checkReadiness(service.id)}
                  disabled={loading && isSelected}
                >
                  {loading && isSelected ? "Checking..." : "Check Readiness"}
                </button>

                {showResult && (
                  <div className="result">
                    <div className="result-heading">
                      <div>
                        <h3>Readiness Assessment</h3>
                        <p>{readiness.service_name || service.name}</p>
                      </div>

                      <span
                        className={`status ${readiness.readiness || "unknown"}`}
                      >
                        {statusLabel(readiness.readiness)}
                      </span>
                    </div>

                    <p className="result-message">
                      {readiness.message || "Assessment completed."}
                    </p>

                    <div className="readiness-completion">
                      <strong>Service Completion</strong>
                      <span>
                        {readiness.can_complete_service
                          ? "Can be completed"
                          : "Cannot currently be completed"}
                      </span>
                    </div>

                    <div className="requirements">
                      <h4>Resource Assessment</h4>

                      {(readiness.checked_resources || []).map(
                        (resource, index) => (
                          <div className="requirement" key={index}>
                            <span>
                              {resource.resource_name ||
                                getResourceName(resource.resource_id)}
                            </span>
                            <span
                              className={`resource-status ${
                                resource.status || "unknown"
                              }`}
                            >
                              {statusLabel(resource.status)}
                            </span>
                          </div>
                        )
                      )}
                    </div>

                    {(readiness.blockers || []).length > 0 && (
                      <div className="blocker">
                        <h4>Blockers</h4>
                        <ul>
                          {readiness.blockers.map((item, index) => (
                            <li key={index}>
                              {typeof item === "string"
                                ? item
                                : item.message ||
                                  item.resource_name ||
                                  JSON.stringify(item)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(readiness.unknown_resources || []).length > 0 && (
                      <div className="verification-section">
                        <h4>Resources Needing Verification</h4>
                        <ul>
                          {readiness.unknown_resources.map((item, index) => (
                            <li key={index}>
                              {typeof item === "string"
                                ? getResourceName(item)
                                : item.resource_name ||
                                  item.name ||
                                  item.resource_id ||
                                  "Resource"}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {readiness.readiness === "ready" &&
                      renderVisitPlanner(
                        service.id,
                        service.name,
                        getOrganisationName(service.organisation_id),
                        service.available_slots || service.slots || []
                      )}

                    {readiness.readiness !== "ready" &&
                      renderAlternativeLocations()}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </>
    );
  }

  // --------------------------------------------------
  // RESOURCES PAGE
  // --------------------------------------------------

  function renderResources() {
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>Resource Management</h1>
            <p>
              Manage the availability of staff, equipment and operational systems.
            </p>
          </div>
        </div>

        <section className="panel">
          <h2>Monitored Resources</h2>

          {resources.map((resource) => (
            <div
              className="resource-row resource-management-row"
              key={resource.id}
            >
              <div>
                <strong>{resource.name}</strong>
                <p>{resource.id}</p>
              </div>

              <div className="resource-controls">
                <span className={`resource-status ${resource.status}`}>
                  {statusLabel(resource.status)}
                </span>

                <select
                  value={resource.status}
                  disabled={updatingResource === resource.id}
                  onChange={(event) =>
                    handleResourceStatusChange(resource.id, event.target.value)
                  }
                >
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            </div>
          ))}
        </section>

        {(automaticImpact || automaticImpactLoading) && (
          <section className="panel" style={{ marginTop: "24px" }}>
            <h2>Automatic Impact Report</h2>
            <p className="panel-description">
              Impact analysis triggered by your resource status update.
            </p>

            {automaticImpactLoading && (
              <p>Analysing affected services and recalculating readiness...</p>
            )}

            {automaticImpact && (
              <div className="result">
                <h3>
                  Updated Resource:{" "}
                  {automaticImpact.resource?.name ||
                    getResourceName(automaticImpact.resourceId)}
                </h3>

                <p>
                  Affected services:{" "}
                  <strong>{automaticImpact.affectedServices.length}</strong>
                </p>

                {automaticImpact.affectedServices.length === 0 ? (
                  <p>No dependent services were returned for this resource.</p>
                ) : (
                  automaticImpact.affectedServices.map((service, index) => {
                    const serviceId =
                      typeof service === "string"
                        ? service
                        : service.id || service.service_id;

                    const result =
                      automaticImpact.readinessResults.find(
                        (item) => item.service_id === serviceId
                      ) || automaticImpact.readinessResults[index];

                    const serviceName =
                      typeof service === "string"
                        ? services.find((item) => item.id === service)?.name ||
                          service
                        : service.name ||
                          service.service_name ||
                          services.find((item) => item.id === serviceId)?.name ||
                          serviceId;

                    return (
                      <div className="requirement" key={serviceId || index}>
                        <div>
                          <strong>{serviceName}</strong>
                          {result?.message && <p>{result.message}</p>}
                        </div>

                        <span
                          className={`status ${result?.readiness || "unknown"}`}
                        >
                          {statusLabel(result?.readiness || "unknown")}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </section>
        )}
      </>
    );
  }

  // --------------------------------------------------
  // IMPACT ANALYSIS PAGE
  // --------------------------------------------------

  function renderImpactAnalysis() {
    const affectedServices = impactData
      ? impactData.affected_services || impactData.services || []
      : [];

    return (
      <>
        <div className="page-heading">
          <div>
            <h1>Impact Analysis</h1>
            <p>
              Understand which services are affected by resource availability changes.
            </p>
          </div>
        </div>

        <section className="panel">
          <h2>Analyse Resource Impact</h2>
          <p className="panel-description">
            Select a resource to identify dependent services and their readiness.
          </p>

          <select
            value={impactResource}
            onChange={(event) => {
              setImpactResource(event.target.value);
              setImpactData(null);
              setImpactReadinessResults([]);
            }}
          >
            <option value="">Select a resource</option>
            {resources.map((resource) => (
              <option key={resource.id} value={resource.id}>
                {resource.name}
              </option>
            ))}
          </select>

          <button
            className="primary-button"
            onClick={() => analyzeImpact(impactResource)}
            disabled={!impactResource || impactLoading}
          >
            {impactLoading ? "Analysing..." : "Analyse Impact"}
          </button>

          {impactData && (
            <div className="result">
              <h3>Impact Analysis Report</h3>

              <div className="requirement">
                <span>Selected Resource</span>
                <strong>
                  {impactData.resource?.name || getResourceName(impactResource)}
                </strong>
              </div>

              <div className="requirement">
                <span>Current Resource Status</span>
                <span
                  className={`resource-status ${
                    impactData.resource?.status ||
                    resources.find((r) => r.id === impactResource)?.status ||
                    "unknown"
                  }`}
                >
                  {statusLabel(
                    impactData.resource?.status ||
                      resources.find((r) => r.id === impactResource)?.status
                  )}
                </span>
              </div>

              <div className="requirement">
                <span>Affected Services</span>
                <strong>{affectedServices.length}</strong>
              </div>

              <h3 style={{ marginTop: "24px" }}>Affected Service Details</h3>

              {affectedServices.length > 0 ? (
                affectedServices.map((service, index) => {
                  const serviceId =
                    typeof service === "string"
                      ? service
                      : service.id || service.service_id;

                  const serviceInfo = services.find(
                    (item) => item.id === serviceId
                  );

                  const result = impactReadinessResults.find(
                    (item) => item.service_id === serviceId
                  );

                  const checkedResources = result?.checked_resources || [];
                  const blockers = result?.blockers || [];

                  return (
                    <div
                      className="panel"
                      key={serviceId || index}
                      style={{ marginTop: "16px" }}
                    >
                      <div className="result-heading">
                        <div>
                          <h3>
                            {serviceInfo?.name ||
                              service.name ||
                              service.service_name ||
                              serviceId}
                          </h3>
                          <p>
                            {getOrganisationName(
                              serviceInfo?.organisation_id ||
                                service.organisation_id
                            )}
                          </p>
                        </div>

                        <span className={`status ${result?.readiness || "unknown"}`}>
                          {statusLabel(result?.readiness || "unknown")}
                        </span>
                      </div>

                      <div className="readiness-completion">
                        <strong>Service Completion</strong>
                        <span>
                          {result
                            ? result.can_complete_service
                              ? "Can be completed"
                              : "Cannot currently be completed"
                            : "Assessment unavailable"}
                        </span>
                      </div>

                      <h4 style={{ marginTop: "16px" }}>
                        Resource Assessment
                      </h4>

                      {checkedResources.length > 0 ? (
                        checkedResources.map((resource, resourceIndex) => (
                          <div
                            className="requirement"
                            key={resource.resource_id || resourceIndex}
                          >
                            <span>
                              {resource.resource_name ||
                                getResourceName(resource.resource_id)}
                            </span>
                            <span className={`resource-status ${resource.status || "unknown"}`}>
                              {statusLabel(resource.status)}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="panel-description">
                          Resource assessment details are unavailable.
                        </p>
                      )}

                      {blockers.length > 0 && (
                        <div className="blocker" style={{ marginTop: "14px" }}>
                          <h4>Unavailable Resources / Blockers</h4>
                          <ul>
                            {blockers.map((blocker, blockerIndex) => (
                              <li key={blockerIndex}>
                                {typeof blocker === "string"
                                  ? blocker
                                  : blocker.message ||
                                    blocker.resource_name ||
                                    "Unavailable resource"}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {result && blockers.length === 0 && (
                        <p className="panel-description">
                          {result.readiness === "ready"
                            ? "All required resources are available."
                            : "No blocker details were returned by the readiness assessment."}
                        </p>
                      )}
                    </div>
                  );
                })
              ) : (
                <p>No affected services were found for this resource.</p>
              )}
            </div>
          )}
        </section>
      </>
    );
  }

  // --------------------------------------------------
  // VISITS PAGE
  // --------------------------------------------------

  function renderVisits() {
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>Planned Visits</h1>
            <p>View and track visits saved in VisitReady.</p>
          </div>

          <button
            className="primary-button"
            onClick={loadWorkspaceData}
            disabled={workspaceLoading}
          >
            {workspaceLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <section className="panel">
          <div className="result-heading">
            <div>
              <h2>Visit Records</h2>
              <p className="panel-description">
                All visits currently stored in the system.
              </p>
            </div>

            <span className="service-count">{visits.length} visits</span>
          </div>

          {workspaceLoading && visits.length === 0 ? (
            <p>Loading visits...</p>
          ) : visits.length === 0 ? (
            <p>No visits have been planned yet.</p>
          ) : (
            visits.map((visit) => (
              <div className="panel" key={visit.id} style={{ marginTop: "16px" }}>
                <div className="result-heading">
                  <div>
                    <h3>{visit.service_name || "Service Visit"}</h3>
                    <p>{visit.organisation_name || "Organisation"}</p>
                  </div>

                  <span className={`status ${visit.status === "planned" ? "ready" : "unknown"}`}>
                    {(visit.status || "unknown").toUpperCase()}
                  </span>
                </div>

                <div className="requirement">
                  <span>Visit ID</span><strong>{visit.id}</strong>
                </div>
                <div className="requirement">
                  <span>Visitor</span><strong>{visit.visitor_name}</strong>
                </div>
                <div className="requirement">
                  <span>Contact</span><strong>{visit.contact || "Not provided"}</strong>
                </div>
                <div className="requirement">
                  <span>Time</span><strong>{visit.preferred_time}</strong>
                </div>
                <div className="requirement">
                  <span>Created</span>
                  <strong>
                    {visit.created_at
                      ? new Date(visit.created_at).toLocaleString()
                      : "Not available"}
                  </strong>
                </div>
              </div>
            ))
          )}
        </section>
      </>
    );
  }

  // --------------------------------------------------
  // NOTIFICATIONS PAGE
  // --------------------------------------------------

  function renderNotifications() {
    return (
      <>
        <div className="page-heading">
          <div>
            <h1>Notifications</h1>
            <p>Stay informed about planned visits and service changes.</p>
          </div>

          <button
            className="primary-button"
            onClick={loadWorkspaceData}
            disabled={workspaceLoading}
          >
            {workspaceLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="stats">
          <div className="stat-card">
            <span>Total Notifications</span>
            <h2>{notifications.length}</h2>
            <p>All system notifications</p>
          </div>

          <div className="stat-card red">
            <span>Unread</span>
            <h2>{unreadCount}</h2>
            <p>Require your attention</p>
          </div>

          <div className="stat-card green">
            <span>Read</span>
            <h2>{notifications.length - unreadCount}</h2>
            <p>Already viewed</p>
          </div>
        </div>

        <section className="panel">
          <h2>Notification Centre</h2>
          <p className="panel-description">
            Messages generated by VisitReady.
          </p>

          {workspaceLoading && notifications.length === 0 ? (
            <p>Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <p>No notifications available.</p>
          ) : (
            notifications.map((notification) => (
              <div
                className="panel"
                key={notification.id}
                style={{ marginTop: "14px" }}
              >
                <div className="result-heading">
                  <div>
                    <h3>{notification.message}</h3>
                    <p>
                      {notification.created_at
                        ? new Date(notification.created_at).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <span className={`status ${notification.read ? "ready" : "at_risk"}`}>
                    {notification.read ? "READ" : "UNREAD"}
                  </span>
                </div>

                <div className="requirement">
                  <span>Related Visit</span>
                  <strong>{notification.visit_id || "Not linked"}</strong>
                </div>

                {!notification.read && (
                  <button
                    className="primary-button"
                    onClick={() => markNotificationRead(notification.id)}
                    disabled={notificationUpdating === notification.id}
                  >
                    {notificationUpdating === notification.id
                      ? "Updating..."
                      : "Mark as Read"}
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      </>
    );
  }

  // --------------------------------------------------
  // AUTHENTICATION LOADING SCREEN
  // --------------------------------------------------

  if (authLoading) {
    return (
      <div style={authStyles.right}>
        <h2 style={{ color: "#174c77" }}>Loading VisitReady...</h2>
      </div>
    );
  }

  // SHOW LOGIN WHEN USER IS NOT AUTHENTICATED
  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  // --------------------------------------------------
  // MAIN WORKSPACE
  // --------------------------------------------------

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">V</div>
          <div>
            <h2>VisitReady</h2>
            <p>Service Readiness Platform</p>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          <button
            className={`nav-item ${activePage === "overview" ? "active" : ""}`}
            onClick={() => setActivePage("overview")}
          >
            ▦ <span>Overview</span>
          </button>

          <button
            className={`nav-item ${activePage === "services" ? "active" : ""}`}
            onClick={() => setActivePage("services")}
          >
            ◉ <span>Services</span>
          </button>

          <button
            className={`nav-item ${activePage === "resources" ? "active" : ""}`}
            onClick={() => setActivePage("resources")}
          >
            ▤ <span>Resources</span>
          </button>

          <button
            className={`nav-item ${activePage === "impact-analysis" ? "active" : ""}`}
            onClick={() => setActivePage("impact-analysis")}
          >
            ⌁ <span>Impact Analysis</span>
          </button>

          <button
            className={`nav-item ${activePage === "visits" ? "active" : ""}`}
            onClick={() => {
              setActivePage("visits");
              loadWorkspaceData();
            }}
          >
            ▣ <span>Visits</span>
          </button>

          <button
            className={`nav-item ${activePage === "notifications" ? "active" : ""}`}
            onClick={() => {
              setActivePage("notifications");
              loadWorkspaceData();
            }}
          >
            ◌ <span>Notifications {unreadCount > 0 && `(${unreadCount})`}</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <strong>{user.name}</strong>
            <p>{user.email}</p>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>
            Workspace / {activePage.replace("-", " ")}
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <span className="live-indicator">
              <span />
              {socketConnected ? "Live Connection" : "Connecting..."}
            </span>

            <button
              className="logout-button"
              onClick={logout}
              title="Sign out of VisitReady"
            >
              Sign Out
            </button>
          </div>
        </header>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        {activePage === "overview" && renderOverview()}
        {activePage === "services" && renderServices()}
        {activePage === "resources" && renderResources()}
        {activePage === "impact-analysis" && renderImpactAnalysis()}
        {activePage === "visits" && renderVisits()}
        {activePage === "notifications" && renderNotifications()}
      </main>
    </div>
  );
}

export default App;
