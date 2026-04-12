import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

// ── Components ──
import Navbar from "./components/Navbar/Navbar";
import HomePage from "./components/HomePage/HomePage";
import DashboardPage from "./components/DashboardPage/DashboardPage";
import CandidateProfilePage from "./components/CandidateProfilePage/CandidateProfilePage";
import SignUpPage from "./components/SignUpPage/SignUpPage";
import LoginPage from "./components/LoginPage/LoginPage";
import CompanyContextOnboarding from "./components/CompanyContextOnboarding/CompanyContextOnboarding";
import FeaturesPage from "./components/FeaturesPage/FeaturesPage";
import APIPage from "./components/APIPage/APIPage";
import AgentConfigurationPage from "./components/AgentConfigurationPage/AgentConfigurationPage";
import PricingPage from "./components/PricingPage/PricingPage";
import HowItWorksPage from "./components/HowItWorksPage/HowItWorksPage";
import Footer from "./components/Footer/Footer";

// ── Application Root ──

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [companyContext, setCompanyContext] = useState({
    mission: "",
    techStack: [],
    cultureTags: [],
    hiringPriority: "quality"
  });

  useEffect(() => {
    console.log("Checking session...");
    fetch('/api/auth/me', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          console.log("Session verified:", data.user.email);
          setCurrentUser(data.user);
        } else {
          console.log("No active session.");
          setCurrentUser(null);
        }
      })
      .catch(err => {
        console.error("Session check failed:", err.message);
        setCurrentUser(null);
      });
  }, []);

  const handleSelectCandidate = (candidate) => {
    setSelectedCandidate(candidate);
    setCurrentPage('candidate-profile');
  };

  const handleBackToDashboard = () => {
    setSelectedCandidate(null);
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      setCurrentUser(null);
      setCurrentPage('home');
      setSelectedCandidate(null);
    } catch (err) {
      console.error("Logout failed:", err.message);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar 
        currentPage={currentPage} 
        setCurrentPage={(p) => {
          setCurrentPage(p);
          setSelectedCandidate(null);
        }} 
        onLogin={() => setCurrentPage('login')} 
        onSignUp={() => setCurrentPage('signup')} 
        onLogout={handleLogout}
        currentUser={currentUser}
      />
      <main>
        <AnimatePresence mode="wait">
          {currentPage === 'home' ? (
            <HomePage key="home" onAction={() => setCurrentPage('dashboard')} />
          ) : currentPage === 'dashboard' ? (
            <DashboardPage 
              key="dashboard" 
              onSelectCandidate={handleSelectCandidate} 
              context={companyContext}
              onUpdateContext={() => setCurrentPage('company-onboarding')}
              currentUser={currentUser}
            />
          ) : currentPage === 'candidate-profile' ? (
            <CandidateProfilePage key="profile" candidate={selectedCandidate} onBack={handleBackToDashboard} />
          ) : currentPage === 'login' ? (
            <LoginPage key="login" onSignUp={() => setCurrentPage('signup')} onLogin={(user) => {
                if (user) setCurrentUser(user);
                setCurrentPage('dashboard');
            }} />
          ) : currentPage === 'signup' ? (
            <SignUpPage key="signup" onLogin={() => setCurrentPage('login')} onComplete={(user) => {
                if (user) setCurrentUser(user);
                setCurrentPage('company-onboarding');
            }} />
          ) : currentPage === 'company-onboarding' ? (
            <CompanyContextOnboarding 
              key="onboarding" 
              context={companyContext} 
              onUpdate={setCompanyContext} 
              onComplete={() => setCurrentPage('dashboard')} 
            />
          ) : currentPage === 'api' ? (
            <APIPage key="api" currentUser={currentUser} />
          ) : currentPage === 'agents' ? (
            <AgentConfigurationPage key="agents" />
          ) : currentPage === 'pricing' ? (
            <PricingPage key="pricing" />
          ) : currentPage === 'how-it-works' ? (
            <HowItWorksPage key="how-it-works" />
          ) : (
            <FeaturesPage key="features" />
          )}
        </AnimatePresence>
      </main>
      {currentPage !== 'login' && currentPage !== 'signup' && <Footer />}
    </div>
  );
}
