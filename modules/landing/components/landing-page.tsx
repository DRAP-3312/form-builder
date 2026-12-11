import { AboutProject } from "./about-project";
import { ScreenshotsGallery } from "./screenshots-gallery";
import { LandingFeatures } from "./landing-features";
import { LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";
import { LandingHero } from "./landing-hero";

export function LandingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <LandingHeader />
      <main className="flex-1">
        <LandingHero />
        <ScreenshotsGallery />
        <LandingFeatures />
        <AboutProject />
      </main>
      <LandingFooter />
    </div>
  );
}
