import { Checker } from "@/components/features/checker/checker";

export default function Home() {
  return (
    <>
      <div className="no-print mb-8 max-w-2xl">
        <h1 className="mb-3 text-4xl leading-tight font-bold sm:text-5xl">Check a health ad before you trust it</h1>
        <p className="text-lg">
          Forwarded cure, slimming pill, too-cheap pharmacy? Put the ad in below. We mark the claims that regulators warn about
          and tell you why.
        </p>
      </div>
      <Checker />
    </>
  );
}
