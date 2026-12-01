import Header from "../components/header";
import Hero from "../components/hero";
import Content from "../components/content";
import Feature from "../components/feature";
import Footer from "../components/footer";

export default function Landing() {
  return (
    <>
      <Header showFeatures={true} showButton={true} to="#"/>
      <Hero />
      <Content />
      <Feature />
      <Footer />
    </>
  );
}
