export type StorefrontService = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  overview: string;
  description: string;
  category: string;
  price: number;
  durationMinutes: number;
  rating: number;
  reviews: number;
  benefits: string[];
  techniques?: string[];
  image: string;
  gallery: string[];
  isFeatured?: boolean;
  autoImage?: boolean;
};

export const storefrontServices: StorefrontService[] = [
  {
    id: "signature-blowout",
    slug: "signature-blowout",
    name: "Hair Styling",
    tagline: "Smooth, polished finish with lasting movement",
    overview:
      "A precision styling service that delivers frizz-controlled shine, soft volume, and a camera-ready finish—tailored to your texture.",
    description:
      "Begin with a restorative cleanse and scalp refresh, followed by a tension-controlled blowout that protects integrity while creating fluid movement. Finished with heat detailing and a lightweight sealant for humidity resistance without stiffness.",
    category: "Hair styling",
    price: 42000,
    durationMinutes: 75,
    rating: 4.9,
    reviews: 128,
    benefits: [
      "Frizz management and mirror-gloss shine.",
      "Custom finish (sleek, bouncy, or soft waves).",
      "Humidity shield for all-day hold without crunch.",
    ],
    techniques: ["Tension blow-dry", "Heat detailing", "Humidity sealing"],
    autoImage: false,
    image:
      "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1169",
    gallery: [
      "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://images.unsplash.com/photo-1717160675489-7779f2c91999?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://plus.unsplash.com/premium_photo-1661603812330-96133f9228fb?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    ],
    isFeatured: true,
  },
  {
    id: "saloon-colour-melt",
    slug: "Saloon-colour-melt",
    name: "Hair Styling",
    tagline: "Seamless tone, glossy style—ready to wear",
    overview:
      "A style-first colour service that enhances your finished look with dimensional shine and a soft, blended result.",
    description:
      "We assess undertone and lifestyle, then apply a low-maintenance blend that elevates your final style. Includes bond care and a gloss topcoat. Finished with a salon-grade style so you leave picture-ready.",
    category: "Hair styling",
    price: 98000,
    durationMinutes: 150,
    rating: 4.95,
    reviews: 94,
    benefits: [
      "Dimensional colour that flatters your complexion.",
      "Bond care to protect hair during processing.",
      "Glossed, styled, and ready to wear.",
    ],
    techniques: ["Soft melt blending", "Shadow diffusion", "Gloss sealing"],
    autoImage: false,
    image:
      "https://plus.unsplash.com/premium_photo-1664049362570-b4aa6e75d05f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    gallery: [
      "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://images.unsplash.com/photo-1717160675489-7779f2c91999?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://plus.unsplash.com/premium_photo-1661603812330-96133f9228fb?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    ],
    isFeatured: true,
  },
  {
    id: "revive-scalp-ritual",
    slug: "revive-scalp-ritual",
    name: "Wig treatment & Rehabilitation",
    tagline: "Deep clean, revive fibres, restore natural flow",
    overview:
      "A complete restoration service for tired wigs: cleanse, refresh, reshape, and protect—prepped with scalp-safe finishing for comfortable wear.",
    description:
      "We detox product build-up, neutralise odours, rehydrate fibres, and correct tangling or matting. Includes lace care, minor shed control, restyling, and a comfort-focused finish that sits gently on your scalp or cap.",
    category: "Wig treatment & Rehabilitation",
    price: 36000,
    durationMinutes: 60,
    rating: 4.87,
    reviews: 76,
    benefits: [
      "Soft, tangle-free movement restored.",
      "Lace and fibre care that extends lifespan.",
      "Aftercare routine tailored to your usage.",
    ],
    techniques: [
      "Detox cleanse & rehydrate",
      "Lace refresh & shed control",
      "Heat-safe restyling",
    ],
    autoImage: false,
    image:
      "https://plus.unsplash.com/premium_photo-1682098317954-252ddfcda75e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    gallery: [
      "https://images.unsplash.com/photo-1600879368265-74ef8b9d2735?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://images.unsplash.com/photo-1629397683830-9805395892e8?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://images.unsplash.com/photo-1512207846876-bb54ef5056c4?auto=format&fit=crop&w=900&q=80",
    ],
    isFeatured: false,
  },
  {
    id: "saloon-silk-press",
    slug: "Saloon-silk-press",
    name: "Hair Styling",
    tagline: "Feather-light silk with humidity guard",
    overview:
      "Advanced smoothing that preserves your natural pattern while delivering a sleek, flexible, reflective finish.",
    description:
      "Clarifying steam cleanse, amino-infused masque, and micro-panel pressing create a glossy, movement-friendly result. Finished with silk infusion and an anti-humidity veil for durability without weight.",
    category: "Hair styling",
    price: 64000,
    durationMinutes: 110,
    rating: 4.92,
    reviews: 102,
    benefits: [
      "Sleek finish that keeps natural integrity.",
      "Humidity-resistant result up to two weeks.",
      "Silk wrap tutorial for easy maintenance.",
    ],
    techniques: [
      "Steam-assisted cleanse",
      "Micro-panel pressing",
      "Silk infusion sealing",
    ],
    autoImage: false,
    image:
      "https://images.unsplash.com/photo-1634449571017-5fecfd26ad76?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    gallery: [
      "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://images.unsplash.com/photo-1717160675489-7779f2c91999?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://plus.unsplash.com/premium_photo-1661603812330-96133f9228fb?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    ],
    isFeatured: true,
  },
  {
    id: "couture-bridal-trial",
    slug: "couture-bridal-trial",
    name: "Hair Styling",
    tagline: "Test, refine, and lock your wedding-day look",
    overview:
      "A collaborative styling session to design and document a timeless bridal finish that photographs beautifully and lasts all day.",
    description:
      "We explore two full bridal hairstyles with accessory integration, then capture a look-book with products, pins, and prep notes. Your final plan includes timing and touch-up guidance for a seamless wedding morning.",
    category: "Hair styling",
    price: 155000,
    durationMinutes: 180,
    rating: 4.98,
    reviews: 58,
    benefits: [
      "Two complete trials to compare finishes.",
      "Accessory and veil integration guidance.",
      "Detailed schedule to keep your day on track.",
    ],
    techniques: [
      "Custom padding & balance",
      "Veil integration",
      "Runway-grade finishing",
    ],
    autoImage: false,
    image:
      "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1169",
    gallery: [
      "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://images.unsplash.com/photo-1717160675489-7779f2c91999?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://plus.unsplash.com/premium_photo-1661603812330-96133f9228fb?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    ],
    isFeatured: false,
  },
  {
    id: "luminescent-facial-ritual",
    slug: "luminescent-facial-ritual",
    name: "Ventilation",
    tagline: "Strand-by-strand realism for flawless melts",
    overview:
      "Hand ventilation service that rebuilds or refines hairlines, closures, and frontals for a natural, camera-ready finish.",
    description:
      "We match density, direction, and knotting pattern to your unit, then ventilate by hand to blend seamlessly with your skin tone and style. Ideal for sparse hairlines, repairs, or upgrading standard units to premium realism.",
    category: "Ventilation",
    price: 52000,
    durationMinutes: 90,
    rating: 4.94,
    reviews: 88,
    benefits: [
      "Natural density and direction for lifelike edges.",
      "Customised to lace type, tone, and parting style.",
      "Durability with delicate, comfortable wear.",
    ],
    techniques: [
      "Single & double-knot ventilation",
      "Density mapping",
      "Tint & blend finishing",
    ],
    autoImage: false,
    image:
      "https://plus.unsplash.com/premium_photo-1674841252227-02aff6975847?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    gallery: [
      "https://images.unsplash.com/photo-1624489173879-7cc62610ddea?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=686",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
    ],
    isFeatured: false,
  },
  {
    id: "couture-wig-customisation",
    slug: "couture-wig-customisation",
    name: "Wig making",
    tagline: "Custom units cut, coloured, and fitted to you",
    overview:
      "A bespoke wig build tailored to your head shape, lifestyle, and desired finish—from everyday sleek to red-carpet volume.",
    description:
      "We take precision measurements, create your foundation, customise lace tint, and craft a unit with your selected fibre and density. Includes cut, colour refinement if needed, and our signature melt for an undetectable line.",
    category: "Wig making",
    price: 78000,
    durationMinutes: 135,
    rating: 4.9,
    reviews: 67,
    benefits: [
      "Perfect fit with natural movement and comfort.",
      "Lace and hairline customisation for realism.",
      "Care plan to maximise longevity.",
    ],
    techniques: ["Contour fitting", "Lace tinting", "Signature melt finish"],
    autoImage: false,
    image:
      "https://images.unsplash.com/photo-1659444299878-2d6555c9162f?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1169",
    gallery: [
      "https://images.unsplash.com/photo-1724863447921-1828f31227d0?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://images.unsplash.com/photo-1754327544411-c139d3bb5d80?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1153",
      "https://images.unsplash.com/photo-1634315775834-3e1ac73de6b6?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    ],
    isFeatured: false,
  },
  {
    id: "Saloon-manicure",
    slug: "Saloon-manicure",
    name: "Hair making",
    tagline: "Secure, neat, and gentle—built to last",
    overview:
      "Professional hair making service for installs, leave-outs, and sew-ins that protect your strands while delivering a salon-clean finish.",
    description:
      "We prep with scalp-safe cleansing, braid a tension-balanced foundation, and install with minimal stress on edges. Finished with blend and style so your install looks natural and feels comfortable from day one.",
    category: "Hair making",
    price: 28000,
    durationMinutes: 75,
    rating: 4.85,
    reviews: 112,
    benefits: [
      "Neat, secure base that’s gentle on your hairline.",
      "Natural blending for leave-out or closures.",
      "Maintenance tips for longer wear.",
    ],
    techniques: [
      "Foundation braiding",
      "Precision stitching",
      "Blend & finish styling",
    ],
    autoImage: false,
    image:
      "https://plus.unsplash.com/premium_photo-1682098317954-252ddfcda75e?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
    gallery: [
      "https://images.unsplash.com/photo-1522336572468-97b06e8ef143?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1717160676422-155f41965293?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1170",
      "https://images.unsplash.com/photo-1648313143853-aa913f6ad44a?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1223",
    ],
    isFeatured: false,
  },
];
