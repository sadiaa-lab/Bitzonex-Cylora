import { COMPARE } from '../data/home.js'

/**
 * The comparison table.
 *
 * A real <table>, because it is one. Every row compares the same thing under
 * both headings, and a screen reader needs to hear which column a cell belongs
 * to, which is what a table with a proper header row and a row header per row
 * gives it and a pair of styled divs does not.
 *
 * The last row of the brief says "Final decision: You / Still you", which is the
 * point of the whole table and is not softened here.
 */
export default function Compare() {
  return (
    <section className="section section--tint" id="compare">
      <div className="container">
        <header className="head reveal">
          <p className="eyebrow">{COMPARE.eyebrow}</p>
          <h2 className="h2">{COMPARE.title}</h2>
          <p className="lead">{COMPARE.lead}</p>
        </header>

        <div className="table-wrap reveal">
          <table className="compare">
            <thead>
              <tr>
                <th scope="col">What changes</th>
                <th scope="col">{COMPARE.manualLabel}</th>
                <th scope="col" className="is-brand">
                  {COMPARE.brandLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {/* data-label carries the column name into the stacked layout
                      below 640px, where the header row is off screen and a bare
                      value would have nothing saying which side it belongs to.
                      It is added here rather than generated in CSS because it is
                      content, and the thing a reader needs. */}
                  <td data-label={COMPARE.manualLabel}>{row.manual}</td>
                  <td className="is-brand" data-label={COMPARE.brandLabel}>
                    {row.brand}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
