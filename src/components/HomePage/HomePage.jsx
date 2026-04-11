import Hero from '../Hero';
import FeaturesSummary from '../FeaturesSummary';
import TechEcosystem from '../TechEcosystem';
import CTA from '../CTA';

const HomePage = ({ onAction }) => (
  <>
    <Hero onAction={onAction} />
    <FeaturesSummary />
    <TechEcosystem />
    <CTA />
  </>
);

export default HomePage;
