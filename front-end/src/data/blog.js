export const blogPosts = [
  {
    slug: "how-to-choose-the-right-laptop",
    title: "How to choose the right laptop for work, study or play",
    category: "Buying guides",
    date: "2026-03-12",
    readTime: 5,
    gradient: "from-slate-900 via-slate-700 to-slate-500",
    excerpt: "Processor, memory, storage and battery: what actually matters before you spend.",
    content: [
      "Start with how you will use it. Everyday browsing and documents need far less power than video editing or gaming, and paying for performance you never use is the most common mistake.",
      "Memory matters more than most spec sheets suggest. 8 GB is fine for light use; 16 GB gives you comfortable headroom for many browser tabs and creative apps.",
      "Prefer a solid-state drive. It makes startup and app launches dramatically faster than a mechanical disk, and 256 GB is a sensible minimum if you keep files in the cloud.",
      "Finally, check real-world battery life from independent reviews, not just the manufacturer's claim, and make sure the warranty and return policy suit you.",
    ],
  },
  {
    slug: "smartwatch-buying-guide",
    title: "Smartwatch buying guide: features worth paying for",
    category: "Buying guides",
    date: "2026-02-27",
    readTime: 4,
    gradient: "from-orange-600 via-orange-500 to-amber-400",
    excerpt: "Fitness tracking, notifications and battery life compared in plain language.",
    content: [
      "Decide whether you want a fitness tracker or a mini phone on your wrist. Trackers last for days and cost less; full smartwatches do more but need charging every night or two.",
      "Look for heart-rate and sleep tracking, water resistance and GPS if you run or cycle outdoors. Everything else is nice to have.",
      "Check compatibility with your phone before buying, since some features only work with a specific operating system.",
    ],
  },
  {
    slug: "set-up-a-comfortable-home-office",
    title: "Set up a comfortable home office on a budget",
    category: "Lifestyle",
    date: "2026-02-10",
    readTime: 6,
    gradient: "from-emerald-700 via-emerald-600 to-teal-400",
    excerpt: "Small changes to your desk, lighting and screen that make long days easier.",
    content: [
      "Your screen should sit at eye level and about an arm's length away. A laptop stand and a separate keyboard are the cheapest way to get there.",
      "Light your workspace from the side, not behind the screen, to cut glare and eye strain.",
      "Keep cables tidy and everything you use daily within easy reach. A clear desk really does help you focus.",
    ],
  },
  {
    slug: "phone-accessories-that-are-worth-it",
    title: "Phone accessories that are actually worth buying",
    category: "Tech tips",
    date: "2026-01-22",
    readTime: 3,
    gradient: "from-blue-700 via-blue-600 to-sky-400",
    excerpt: "From certified chargers to sturdy cases: what protects your phone and what does not.",
    content: [
      "Use a certified charger and cable. Cheap uncertified ones can charge slowly and, in the worst case, damage the battery.",
      "A good case and a tempered-glass screen protector cost little compared with a cracked display.",
      "A small power bank is the one accessory most people end up using every week.",
    ],
  },
  {
    slug: "how-we-keep-your-orders-safe",
    title: "How we keep your orders and data safe",
    category: "Company",
    date: "2026-01-05",
    readTime: 3,
    gradient: "from-purple-700 via-fuchsia-600 to-pink-400",
    excerpt: "A short look at secure sign-in, verified accounts and order tracking.",
    content: [
      "Every account is verified by email before it can place an order, and passwords are stored only as salted hashes.",
      "You can follow each order from placement to delivery from the Track Order page, and cancel it while it is still pending.",
      "If anything looks wrong with an order, our support team is a message away on the Contact page.",
    ],
  },
  {
    slug: "caring-for-your-electronics",
    title: "Caring for your electronics so they last longer",
    category: "Tech tips",
    date: "2025-12-18",
    readTime: 4,
    gradient: "from-rose-700 via-rose-600 to-orange-400",
    excerpt: "Simple habits for batteries, heat and cleaning that add years to your devices.",
    content: [
      "Avoid leaving devices in hot places such as a parked car. Heat is the biggest enemy of lithium batteries.",
      "Try to keep the battery between roughly 20% and 80% for daily use rather than always charging to full.",
      "Clean screens with a soft, slightly damp microfibre cloth and never spray liquid directly onto the device.",
    ],
  },
];

export const getPost = (slug) => blogPosts.find((p) => p.slug === slug);
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
