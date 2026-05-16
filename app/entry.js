// Production entry point — all modules loaded via side-effect imports
// Order must match app.html loading sequence

import "../UI.jsx";
import "./api.js";
import "./auth.jsx";
import "./router.js";
import "./i18n.js";

import "./pages/LoginPage.jsx";
import "./pages/DashboardPage.jsx";
import "./pages/VocabPage.jsx";
import "./pages/VocabReviewPage.jsx";
import "./pages/ReadingPage.jsx";
import "./pages/ListeningPage.jsx";
import "./pages/SpeakingPage.jsx";
import "./pages/WritingPage.jsx";
import "./pages/MistakesPage.jsx";
import "./pages/StatsPage.jsx";
import "./pages/SettingsPage.jsx";
import "./pages/FavoritesPage.jsx";
import "./pages/OnboardingModal.jsx";

import "./app.jsx";

// Mount the application (same as app.html bottom)
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(App));
