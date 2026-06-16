import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, MapPin, Zap, Activity } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white selection:bg-primary/10">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-bold text-xl tracking-tight">CampusRide</div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost" className="font-medium text-sm">Sign In</Button>
            </Link>
            <Link href="/passenger">
              <Button className="font-medium text-sm shadow-sm">Request Ride</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-16">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 text-primary text-xs font-semibold mb-6">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              Live at IIT Roorkee
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-[1.1] mb-6">
              Campus Mobility <br className="hidden lg:block" /> Reimagined.
            </h1>
            <p className="text-lg text-gray-500 mb-8 max-w-xl leading-relaxed">
              Fast, reliable campus transportation powered by a real-time smart auto-dispatch engine. No waiting, no haggling. Just ride.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/passenger">
                <Button size="lg" className="h-12 px-8 shadow-md hover:shadow-lg transition-shadow">
                  Get a Ride <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <Link href="/driver">
                <Button variant="outline" size="lg" className="h-12 px-8 border-gray-200">
                  Drive with Us
                </Button>
              </Link>
            </div>
          </div>

          {/* Hero Visual: Operations Center Teaser / Mock Map */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent rounded-[2rem] -m-4"></div>
            <div className="panel-solid relative aspect-[4/3] w-full overflow-hidden flex flex-col">
              <div className="h-10 border-b border-gray-100 flex items-center px-4 gap-2 bg-gray-50/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="text-xs font-mono text-gray-400 mx-auto">Operations Command</div>
              </div>
              <div className="flex-1 bg-gray-100 relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
                {/* Simulated map UI */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-primary/20 bg-primary/5 animate-[ping_3s_ease-out_infinite]"></div>
                
                {/* Mock Driver Dots */}
                <div className="absolute top-1/4 left-1/3 w-3 h-3 bg-primary rounded-full border-2 border-white shadow-sm"></div>
                <div className="absolute top-2/3 left-1/2 w-3 h-3 bg-primary rounded-full border-2 border-white shadow-sm"></div>
                <div className="absolute top-1/2 left-2/3 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>

                <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-xl p-3 shadow-sm flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Zap size={16} />
                    </div>
                    <div>
                      <div className="text-xs font-semibold">Auto-Dispatch Active</div>
                      <div className="text-[10px] text-gray-500">Matching in <span className="text-primary font-medium">0.4s</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="max-w-7xl mx-auto px-6 mt-32">
          <div className="mb-12">
            <h2 className="text-2xl font-bold tracking-tight">Built for scale.</h2>
            <p className="text-gray-500 mt-2">Venture-backed architecture designed specifically for university operations.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard 
              icon={<MapPin />}
              title="Live Campus Digital Twin"
              description="A precise mapping of IIT Roorkee, providing millimeter-accurate routing and live vehicle telemetry at 60 FPS."
            />
            <FeatureCard 
              icon={<Activity />}
              title="Predictive AI Demand"
              description="Machine learning forecasts traffic hotspots, enabling pre-emptive fleet repositioning before surge periods hit."
            />
            <FeatureCard 
              icon={<Zap />}
              title="Smart Auto-Dispatch"
              description="No more manual haggling. Our engine evaluates battery levels, workload, and distance to assign the absolute best driver."
            />
          </div>
        </section>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="panel-solid p-6 flex flex-col gap-4">
      <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-700 border border-gray-100">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-lg text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
