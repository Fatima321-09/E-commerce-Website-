import { Link } from "react-router-dom";
import { CheckCheck, Layers3, Ruler } from "lucide-react";
import { catalogPhotography } from "../data/catalogPhotography";

const details = [
  {
    title: "Fabric with character",
    description: "Denim should feel as good as it looks. We look for fabric with a substantial hand, a finish worth wearing, and the right balance of structure and movement for the cut.",
    icon: Layers3,
  },
  {
    title: "A fit you can choose",
    description: "A slim cut sits closer to the leg, a straight cut keeps an even line, and a relaxed cut gives you more room. Start with the fit and available sizes on the product page.",
    icon: Ruler,
  },
  {
    title: "The details get checked",
    description: "We pay attention to seams, stitching, hardware, and finish when selecting pieces for the collection. Those are the details you feel every time you put them on.",
    icon: CheckCheck,
  },
];

export default function About() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-20 pt-32 sm:pt-36">
      <section className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12" aria-labelledby="about-title">
        <div>
          <h1 id="about-title" className="border-l-4 border-shop-stitch pl-5 text-4xl font-black uppercase leading-tight tracking-tight sm:text-6xl">
            Export-quality denim. Factory rates.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-shop-muted sm:text-lg">
            DENIM HUB started with a simple idea. Good denim should be easy to find and priced for everyday wear. From Lahore, we bring together premium export-quality jeans and jackets at factory rates, with fits you can wear on repeat.
          </p>
          <Link to="/shop" className="shop-button mt-7 inline-flex rounded-md px-6 py-3 text-sm font-semibold">
            Shop Denim
          </Link>
        </div>
        <img
          src={catalogPhotography.hero}
          alt="Close-up of blue denim jeans"
          className="aspect-[4/3] w-full rounded-xl border border-shop-line object-cover"
        />
      </section>

      <section aria-labelledby="denim-details" className="mt-14 sm:mt-20">
        <h2 id="denim-details" className="mb-6 text-2xl font-black uppercase tracking-tight sm:text-3xl">What makes our denim different</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {details.map(({ title, description, icon: Icon }) => (
            <article key={title} className="rounded-xl border border-shop-line bg-shop-panel p-6">
              <Icon className="mb-4 size-6 text-shop-stitch" aria-hidden="true" />
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-shop-muted">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="shopping-details" className="mt-10 rounded-xl border border-shop-line bg-shop-panel p-6 sm:p-8">
        <h2 id="shopping-details" className="text-xl font-bold">What you can count on</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-shop-muted marker:text-shop-stitch">
          <li>Prices are shown on each product page, with cart totals available before checkout.</li>
          <li>Product pages show available sizing and fit details so you can compare before choosing.</li>
          <li>Have a sizing or product question? Use our <Link to="/contact" className="text-shop-ink underline underline-offset-4">Contact page</Link> to reach support.</li>
        </ul>
      </section>
    </div>
  );
}
