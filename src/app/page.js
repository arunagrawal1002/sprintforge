import { Nav } from '@/components/ui/Nav';
import { Hero } from '@/components/landing/Hero';
import { StepCard } from '@/components/ui/Card';

const STEPS = [
  {
    number: '01',
    title: 'Describe the feature',
    description: 'Plain language. No template to fill in, no ticket format to learn.',
  },
  {
    number: '02',
    title: 'Get pressure-tested',
    description: 'SprintForge asks what matters, flags conflicts, and shows the impact before it generates anything.',
  },
  {
    number: '03',
    title: 'Ship a sprint-ready plan',
    description: 'Epic, stories, sub-tasks, effort, dependencies, priority, and sprint dates — in seconds.',
  },
];

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />

      <div className="max-w-[880px] mx-auto px-8">
        <div className="border-t border-bd" />
      </div>

      <section className="max-w-[880px] mx-auto px-8 py-16">
        <h2 className="font-display font-bold text-xl mb-8">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((step) => (
            <StepCard key={step.number} {...step} />
          ))}
        </div>
      </section>
    </>
  );
}
