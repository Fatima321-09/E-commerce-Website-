const waistCharts = [
  {
    title: "Women's jeans",
    rows: [
      ["25.5", "2", "34"], ["26.5", "4", "36"], ["28", "6", "38"],
      ["29", "8", "40"], ["31", "10", "42"], ["36", "14", "46"],
    ],
    source: "https://xcdn.next.co.uk/pdfs/brandedsizeguide/leviwomen.pdf#page=1",
    sourceLabel: "Levi's women's size guide",
  },
  {
    title: "Men's jeans",
    rows: [
      ["28–29", "28", "44"], ["30–31", "30", "46"], ["32", "32", "48"],
      ["33–34", "34", "50"], ["35–36", "36", "52"], ["37", "38", "54"], ["38", "40", "56"],
    ],
    source: "https://www.hugoboss.com/size-charts/menswear-trousers/size-chart_HUGO_m8.html",
    sourceLabel: "HUGO men's trousers size chart",
  },
];

const fits = [
  ["Skinny", "Close from the thigh through the ankle. Check the product details for stretch."],
  ["Slim", "Narrow through the thigh and leg, with more room than a skinny cut."],
  ["Straight", "An even leg width from knee to hem."],
  ["Relaxed", "Extra room through the seat and thigh. The leg shape varies by style."],
];

const inseams = [28, 30, 32, 34, 36];

export default function SizeGuide() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-20 pt-32 sm:pt-36">
      <header className="mb-8 border-l-4 border-shop-stitch pl-5">
        <h1 className="text-4xl font-black uppercase tracking-tight sm:text-6xl">Jeans Size Guide</h1>
        <p className="mt-4 max-w-2xl text-shop-muted">
          On a jeans label, W is the tagged waist and L is the inseam, both in inches.
          For example, W30 × L32 means a size-30 waist label and a 32-inch inseam.
        </p>
      </header>

      <section aria-labelledby="waist-conversion" className="space-y-4">
        <h2 id="waist-conversion" className="text-2xl font-bold">Waist size conversion</h2>
        <p className="text-sm text-shop-muted">
          US and EU equivalents are approximate. Women's waist figures below are body
          measurements. The men's table uses tagged denim widths. Check the size options
          on the product page because a tag can differ from a measured waist.
        </p>
        <div className="grid items-start gap-5 md:grid-cols-2">
          {waistCharts.map(({ title, rows, source, sourceLabel }) => (
            <div key={title} className="overflow-x-auto rounded-xl border border-shop-line bg-shop-panel">
              <table className="w-full text-left text-sm">
                <caption className="px-4 py-4 text-left text-lg font-bold">{title}</caption>
                <thead className="bg-shop-raised">
                  <tr>
                    <th scope="col" className="px-4 py-3">Waist (in.)</th>
                    <th scope="col" className="px-4 py-3">US</th>
                    <th scope="col" className="px-4 py-3">EU</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-shop-line">
                  {rows.map(([waist, us, eu]) => (
                    <tr key={waist}>
                      <th scope="row" className="px-4 py-2.5 font-semibold">{waist}</th>
                      <td className="px-4 py-2.5 text-shop-muted">{us}</td>
                      <td className="px-4 py-2.5 text-shop-muted">{eu}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-shop-line px-4 py-3 text-xs text-shop-muted">
                Reference: <a href={source} className="underline underline-offset-4">{sourceLabel}</a>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="inseam" className="mt-10 rounded-xl border border-shop-line bg-shop-panel p-6">
        <h2 id="inseam" className="text-2xl font-bold">Inseam lengths</h2>
        <p className="mt-2 text-sm text-shop-muted">Compare these common labels with a pair that already fits. Available lengths vary by style.</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {inseams.map((length) => (
            <div key={length} className="rounded-md border border-shop-line bg-shop-raised px-3 py-2">
              <dt className="font-semibold">L{length}</dt>
              <dd className="text-sm text-shop-muted">{length} in / {Math.round(length * 2.54)} cm</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="measure" className="mt-10">
        <h2 id="measure" className="text-2xl font-bold">How to measure</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-shop-muted marker:text-shop-stitch">
          <li><strong className="text-shop-ink">Waist:</strong> Wrap a soft tape around where the waistband will sit. Keep the tape level and snug.</li>
          <li><strong className="text-shop-ink">Inseam:</strong> Lay well-fitting jeans flat and measure along the inside seam from the crotch to the hem.</li>
        </ol>
      </section>

      <section aria-labelledby="fit-notes" className="mt-10">
        <h2 id="fit-notes" className="text-2xl font-bold">Fit notes</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {fits.map(([label, note]) => (
            <div key={label} className="rounded-lg border border-shop-line bg-shop-panel p-4">
              <dt className="font-bold">{label}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-shop-muted">{note}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
