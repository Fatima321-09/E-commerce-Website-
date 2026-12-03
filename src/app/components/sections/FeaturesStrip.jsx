export function FeaturesStrip() {
  const features = [
    { icon: "🧵", title: "DENIM FITS", desc: "Compare cuts and washes" },
    { icon: "✦", title: "FREE SHIPPING", desc: "On all orders over $150" },
    { icon: "↩", title: "SIZE OPTIONS", desc: "Check sizes on each product page" },
    { icon: "⬡", title: "PRODUCT SUPPORT", desc: "Ask us about a fit or product" },
  ];

  return (
    <section
      className="border-t border-b border-shop-line py-12 px-6"
      style={{ backgroundColor: "var(--color-shop-panel)" }}
    >
      <div className="max-w-[1400px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {features.map((feature) => (
          <div key={feature.title} className="flex flex-col items-center text-center gap-3">
            <span className="text-2xl">{feature.icon}</span>
            <p className="text-shop-ink text-xs tracking-widest" style={{ fontWeight: 700 }}>
              {feature.title}
            </p>
            <p className="text-shop-muted text-xs leading-relaxed">{feature.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
