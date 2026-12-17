import React from 'react';

const METRICS = [
  {
    emoji: '🏭',
    value: '1,000+',
    label: 'Appliances Collected',
    desc: 'Diverted from Kakinada landfills',
  },
  {
    emoji: '⚡',
    value: '40 T+',
    label: 'E-Waste Handled',
    desc: 'Safely recycled or refurbished',
  },
  {
    emoji: '🏘️',
    value: '200+',
    label: 'Households Served',
    desc: 'Across Kakinada & East Godavari',
  },
  {
    emoji: '💧',
    value: '500 KL',
    label: 'Water Conserved',
    desc: 'Via responsible e-recycling',
  },
];

const LOCAL_FACTS = [
  {
    icon: '🌊',
    heading: 'Protecting Kakinada Bay',
    body: 'Kakinada sits on the Bay of Bengal coast. Improper e-waste disposal leaches heavy metals into groundwater and the sea. Every appliance we collect keeps toxic materials away from the bay.',
  },
  {
    icon: '🌿',
    heading: 'East Godavari Green Future',
    body: 'East Godavari is home to the Coringa Wildlife Sanctuary — one of India s largest mangrove forests. E-waste recycling directly reduces the chemical runoff that threatens this fragile ecosystem.',
  },
  {
    icon: '🔋',
    heading: 'Reducing Landfill Pressure',
    body: 'Kakinada Municipal Corporation handles thousands of tonnes of waste annually. Old appliances take decades to decompose. By selling instead of dumping, you help reduce this burden on the city.',
  },
];

export default function EnvironmentalImpact() {
  return (
    <section className="bg-gradient-to-br from-green-800 to-teal-600 rounded-3xl p-8 md:p-12 text-white">

      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-white/15 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-4">
          <span>🌿</span>
          <span>Environmental Impact — Kakinada</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-black mb-2">
          Every Appliance Makes a Difference
        </h2>
        <p className="text-white/60 max-w-xl mx-auto text-sm leading-relaxed">
          When you sell your old appliances through us, you're not just earning cash — you're actively protecting
          Kakinada Bay, the Godavari delta, and East Godavari's precious natural heritage.
        </p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {METRICS.map(({ emoji, value, label, desc }) => (
          <div
            key={label}
            className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-5 text-center hover:bg-white/20 transition duration-200"
          >
            <div className="text-4xl mb-3">{emoji}</div>
            <div className="text-2xl md:text-3xl font-black mb-1">{value}</div>
            <div className="text-sm font-semibold mb-1 leading-tight">{label}</div>
            <div className="text-xs text-white/50">{desc}</div>
          </div>
        ))}
      </div>

      {/* Local context cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {LOCAL_FACTS.map(({ icon, heading, body }) => (
          <div
            key={heading}
            className="bg-white/8 border border-white/10 rounded-2xl p-5 flex flex-col gap-3"
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">{icon}</span>
              <h3 className="font-bold text-sm leading-tight">{heading}</h3>
            </div>
            <p className="text-white/55 text-xs leading-relaxed">{body}</p>
          </div>
        ))}
      </div>

      <p className="text-center text-white/30 text-xs mt-8">
        * Estimates based on appliances collected in Kakinada and East Godavari since launch
      </p>
    </section>
  );
}
