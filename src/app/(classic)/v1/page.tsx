import { Hero } from "@/components/hero";
import { Systems } from "@/components/home/systems";
import { Flagships } from "@/components/home/flagships";
import { UniversalAsset } from "@/components/home/universal-asset";
import { HowIWork, MoreWork, Recognition, Creative, Archive, AboutTeaser, Closing, TalkStrip } from "@/components/home/sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Systems />
      <Flagships />
      <TalkStrip label="LIKE WHAT YOU SEE SO FAR?" />
      <UniversalAsset />
      <HowIWork />
      <MoreWork />
      <Recognition />
      <TalkStrip label="HIRING FOR A SENIOR PRODUCT DESIGNER?" />
      <Creative />
      <Archive />
      <AboutTeaser />
      <Closing />
    </>
  );
}
