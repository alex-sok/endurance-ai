import Home from "./landing/home";
import { homepageMetadata } from "./landing/landing-frame";

export const metadata = homepageMetadata;

export default function Page() {
  return <Home />;
}
