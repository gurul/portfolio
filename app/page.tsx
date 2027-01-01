import { personGraph } from "@/lib/person-ld";
import About from "@/components/about/About";
import Bench from "@/components/home/Bench";
import Hero from "@/components/home/Hero";
import Live from "@/components/home/Live";
import Projects from "@/components/home/Projects";

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personGraph) }} />
      <Hero />
      <Projects />
      <Live />
      <Bench />
      <About />
    </main>
  );
}
