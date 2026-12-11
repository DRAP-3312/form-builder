import { Suspense } from "react";
import { PageViewTracker } from "@/modules/traffic/components/page-view-tracker";
import { LandingPage } from "@/modules/landing/components/landing-page";
import { RedirectIfAuthenticated } from "@/modules/auth/components/redirect-if-authenticated";

export default function Home() {
  return (
    <>
      <PageViewTracker view={{ page: "HOME" }} />
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <LandingPage />
    </>
  );
}
