import type { Sector } from "@/lib/industry-pages";
import { RecordDrawing } from "../../use-cases/line-drawing";
import { CityLibrary, Court, Properties, TwinLobbies } from "./buildings";
import { Dinner, Household, TeeTime } from "./neighborhood";
import { CastingLine, JobSite, ServiceBay, WindFarm } from "./workshops";

const scenes = {
  "architecture-firms": CityLibrary,
  "auto-dealerships": ServiceBay,
  construction: JobSite,
  energy: WindFarm,
  facilities: TwinLobbies,
  "golf-courses": TeeTime,
  hospitality: Dinner,
  "legal-services": Court,
  manufacturing: CastingLine,
  "real-estate": Properties,
  "wealth-management": Household,
} satisfies Record<Sector["slug"], () => React.ReactNode>;

export function ExampleLandscape({ slug }: { slug: Sector["slug"] }) {
  const Scene = scenes[slug];
  return (
    <RecordDrawing>
      <Scene />
    </RecordDrawing>
  );
}
