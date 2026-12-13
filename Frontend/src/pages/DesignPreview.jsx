
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, MapPin, Ticket, Zap } from "lucide-react";

import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import SectionHeading from "../components/ui/SectionHeading";
import Loader from "../components/ui/Loader";

export default function DesignPreview() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-pulse-950">
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-pulse-500/15 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-80 h-96 w-96 rounded-full bg-purple-700/15 blur-[120px]" />

      <div className="pulse-container relative z-10 py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <div className="mb-6 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pulse-500 shadow-glow">
              <Zap size={20} className="fill-white text-white" />
            </div>
            <span className="text-xl font-black tracking-[0.2em]">PULSE</span>
          </div>

          <Badge variant="lime" dot>
            THE DESIGN SYSTEM
          </Badge>

          <h1 className="mt-6 max-w-3xl text-5xl font-black leading-tight tracking-tight sm:text-7xl">
            Make every
            <br />
            moment <span className="pulse-gradient-text">count.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-white/50">
            Discover experiences worth remembering. A visual foundation for
            finding events, booking tickets, and making memories.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant="secondary">
              Explore events <ArrowRight size={16} />
            </Button>
            <Button size="lg" variant="outline">
              Learn more
            </Button>
          </div>
        </motion.div>

        {/* Buttons */}
        <section className="mb-16">
          <SectionHeading
            eyebrow="01 / Components"
            title="Buttons that"
            highlight="stand out."
            description="Consistent actions with clear visual hierarchy."
          />

          <Card className="mt-7 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primary action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button loading>Loading</Button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
          </Card>
        </section>

        {/* Inputs and badges */}
        <section className="mb-16">
          <SectionHeading
            eyebrow="02 / Forms"
            title="Simple, clean"
            highlight="inputs."
            description="Form elements designed to feel consistent with the PULSE interface."
          />

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <Card className="space-y-5 p-6 sm:p-8">
              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
              />
              <Input
                label="Event name"
                placeholder="Search for an event..."
                hint="Enter the name of an event."
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                error="This is an example validation error."
              />
            </Card>

            <Card className="p-6 sm:p-8">
              <h3 className="mb-5 text-sm font-semibold text-white">
                Status badges
              </h3>

              <div className="flex flex-wrap gap-3">
                <Badge variant="violet">Featured</Badge>
                <Badge variant="lime">Popular</Badge>
                <Badge variant="success" dot>Available</Badge>
                <Badge variant="warning">Selling fast</Badge>
                <Badge variant="danger">Sold out</Badge>
                <Badge variant="neutral">Upcoming</Badge>
              </div>

              <div className="mt-10 border-t border-white/10 pt-7">
                <h3 className="mb-4 text-sm font-semibold text-white">
                  Loading state
                </h3>
                <Loader size="md" text="Finding amazing events..." />
              </div>
            </Card>
          </div>
        </section>

        {/* Event card example */}
        <section className="mb-16">
          <SectionHeading
            eyebrow="03 / Cards"
            title="Experiences worth"
            highlight="discovering."
            description="An example of the visual language we'll use for event listings."
          />

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <Card hover className="overflow-hidden">
              <div className="relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-purple-700 via-pulse-600 to-pink-600">
                <div className="absolute inset-0 bg-black/10" />
                <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border-[30px] border-white/10" />
                <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full border-[35px] border-white/10" />

                <div className="relative text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.4em] text-white/70">
                    PULSE PRESENTS
                  </p>
                  <h3 className="mt-3 text-4xl font-black tracking-tight">
                    NIGHT
                    <br />
                    VIBES
                  </h3>
                </div>

                <div className="absolute left-5 top-5">
                  <Badge variant="lime">Featured event</Badge>
                </div>
              </div>

              <div className="space-y-5 p-6">
                <div>
                  <h3 className="text-xl font-bold">The Midnight Festival</h3>
                  <p className="mt-2 text-sm text-white/45">
                    An unforgettable night of music, energy and connection.
                  </p>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-white/50">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={15} className="text-pulse-400" />
                    24 December 2026
                  </span>
                  <span className="flex items-center gap-2">
                    <MapPin size={15} className="text-pulse-400" />
                    Ranchi, India
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-5">
                  <div>
                    <p className="text-xs text-white/40">Starting from</p>
                    <p className="mt-1 text-xl font-extrabold text-pulse-accent">
                      ₹999
                    </p>
                  </div>

                  <Button>
                    <Ticket size={16} />
                    Book tickets
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="flex flex-col justify-between overflow-hidden p-7 sm:p-9">
              <div>
                <Badge variant="violet">Made for experiences</Badge>
                <h3 className="mt-8 text-3xl font-extrabold leading-tight">
                  Don't just
                  <br />
                  <span className="pulse-gradient-text">watch life.</span>
                  <br />
                  Be there.
                </h3>
                <p className="mt-5 max-w-sm text-sm leading-7 text-white/45">
                  From live music to workshops, festivals to special
                  gatherings. Your next experience starts here.
                </p>
              </div>

              <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-6">
                <div>
                  <p className="text-3xl font-black">PULSE.</p>
                  <p className="mt-1 text-xs tracking-widest text-white/40">
                    FIND YOUR NEXT EXPERIENCE
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pulse-500/15 text-pulse-300">
                  <Zap size={24} />
                </div>
              </div>
            </Card>
          </div>
        </section>

        <footer className="border-t border-white/10 pt-7 text-center text-xs text-white/30">
          PULSE DESIGN SYSTEM · BUILT FOR EXPERIENCES
        </footer>
      </div>
    </main>
  );
}
