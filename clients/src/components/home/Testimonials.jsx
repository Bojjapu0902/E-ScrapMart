import React from 'react';

const REVIEWS = [
  {
    name: 'Lakshmi Devi',
    location: 'Kakinada',
    initials: 'LD',
    color: 'bg-blue-500',
    rating: 5,
    text: 'My old double-door refrigerator was just sitting there. I posted it here and within a day the team called, came home, and paid me ₹3,500 on the spot. Couldn\'t be easier!',
    appliance: 'Refrigerator',
  },
  {
    name: 'Ravi Kumar',
    location: 'Samalkota',
    initials: 'RK',
    color: 'bg-teal-500',
    rating: 5,
    text: 'Our old washing machine had stopped working. They picked it up from the second floor with no fuss and gave me a fair price. The whole process took less than 30 minutes.',
    appliance: 'Washing Machine',
  },
  {
    name: 'Sunita Rao',
    location: 'Peddapuram',
    initials: 'SR',
    color: 'bg-purple-500',
    rating: 5,
    text: 'Sold my old split AC that wasn\'t cooling properly. Got ₹4,200 cash. The pickup was scheduled for the very next morning. Very professional and honest team.',
    appliance: 'Air Conditioner',
  },
  {
    name: 'Naresh Babu',
    location: 'Kakinada',
    initials: 'NB',
    color: 'bg-orange-500',
    rating: 4,
    text: 'I had three old appliances — a microwave, a mixer, and an iron. They came in one trip and handled everything together. Got a good combined price. Highly recommended!',
    appliance: 'Multiple Appliances',
  },
  {
    name: 'Padma Reddy',
    location: 'Prathipadu',
    initials: 'PR',
    color: 'bg-green-500',
    rating: 5,
    text: 'I was worried nobody would come all the way to Prathipadu. They came the very next day, no extra charges, paid me ₹1,800 for my old washing machine. Excellent service!',
    appliance: 'Washing Machine',
  },
  {
    name: 'Suresh Varma',
    location: 'Rajanagaram',
    initials: 'SV',
    color: 'bg-red-400',
    rating: 5,
    text: 'Listed my broken refrigerator expecting very little. Got ₹2,000 even for a non-working unit. The team was courteous and payment was UPI — instant. Will use again.',
    appliance: 'Refrigerator',
  },
];

function Stars({ count }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <svg
          key={i}
          className={`w-4 h-4 ${i <= count ? 'text-yellow-400' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section>
      <div className="text-center mb-10">
        <h2 className="section-title">What Our Customers Say</h2>
        <p className="section-subtitle">Real sellers from Kakinada and surrounding areas</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {REVIEWS.map(({ name, location, initials, color, rating, text, appliance }) => (
          <div
            key={name}
            className="bg-white border border-gray-100 rounded-2xl p-5 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`${color} w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                  {initials}
                </div>
                <div>
                  <div className="font-bold text-gray-800 text-sm">{name}</div>
                  <div className="text-xs text-gray-400">{location}</div>
                </div>
              </div>
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full whitespace-nowrap">
                {appliance}
              </span>
            </div>

            <Stars count={rating} />

            <p className="text-sm text-gray-600 leading-relaxed mt-3 flex-1">
              "{text}"
            </p>

            <div className="flex items-center gap-1 mt-4 text-green-600 text-xs font-semibold">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Verified Seller
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
