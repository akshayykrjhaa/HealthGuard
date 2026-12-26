import { Checker } from "@/components/features/checker/checker";
import { StreetScene } from "@/components/features/street/street-scene";

export default function Home() {
  return (
    <>
      <div className="no-print relative overflow-hidden bg-sky xl:h-110">
        <StreetScene className="absolute right-0 bottom-0 h-48 sm:h-64 xl:right-0 xl:h-100 min-[110rem]:right-0" />
        <div aria-hidden="true" className="painted-wall hidden xl:block" />
        <div className="wide relative pt-8 pb-56 sm:pb-76 xl:pt-15 xl:pb-0">
          <h1 className="font-sign text-[clamp(2.4rem,6vw,4rem)] leading-[1.08] xl:max-w-[13ch]">Check a health ad before you trust it</h1>
          <p className="mt-3 max-w-md text-lg">
            Forwarded remedy, slimming powder, guaranteed cure? We mark the claims that regulators warn about and tell you why. Works with
            English, <span lang="hi">हिन्दी</span> and Hinglish.
          </p>
        </div>
      </div>
      <div className="wide py-8 sm:py-10">
        <Checker />
      </div>
    </>
  );
}
