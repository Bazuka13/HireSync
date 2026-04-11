import { useState } from "react";
import { AnimatePresence } from "motion/react";

import Navbar from "./components/Navbar";
import HomePage from "./components/HomePage";
import DashboardPage from "./components/DashboardPage";
import CandidateProfilePage from "./components/CandidateProfilePage";
import LoginPage from "./components/LoginPage";
import SignUpPage from "./components/SignUpPage";
import AgentConfigurationPage from "./components/AgentConfigurationPage";
import PricingPage from "./components/PricingPage";
import HowItWorksPage from "./components/HowItWorksPage";
import FeaturesPage from "./components/FeaturesPage";
import Footer from "./components/Footer";

const APIPage = AgentConfigurationPage;

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const handleSelectCandidate = (candidate) => {
    setSelectedCandidate(candidate);
    setCurrentPage('candidate-profile');
  };

  const handleBackToDashboard = () => {
    setSelectedCandidate(null);
    setCurrentPage('dashboard');
  };

  return (
    <div className="min-h-screen">
      <Navbar currentPage={currentPage} setCurrentPage={(p) => {
        setCurrentPage(p);
        setSelectedCandidate(null);
      }} onLogin={() => setCurrentPage('login')} onSignUp={() => setCurrentPage('signup')} />
      <main>
        <AnimatePresence mode="wait">
          {currentPage === 'home' ? (
            <HomePage key="home" />
          ) : currentPage === 'dashboard' ? (
            <DashboardPage key="dashboard" onSelectCandidate={handleSelectCandidate} />
          ) : currentPage === 'candidate-profile' ? (
            <CandidateProfilePage key="profile" candidate={selectedCandidate} onBack={handleBackToDashboard} />
          ) : currentPage === 'login' ? (
            <LoginPage key="login" onSignUp={() => setCurrentPage('signup')} onLogin={() => setCurrentPage('dashboard')} />
          ) : currentPage === 'signup' ? (
            <SignUpPage key="signup" onLogin={() => setCurrentPage('login')} onComplete={() => setCurrentPage('dashboard')} />
          ) : currentPage === 'api' ? (
            <APIPage key="api" />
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
