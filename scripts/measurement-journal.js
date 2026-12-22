const cube = require('../assets/volume-cube');
const {image} = require('./build-illustrations');
const volumeExample = image('500-cc-volume-cube',cube(500),true);
const nist = '<a href="https://www.nist.gov/system/files/documents/2025/12/23/2026_HB_130_Full-Document-20251223.pdf#page=102">NIST Handbook 130, customary conversion factors</a>';
const cups = '<a href="https://pubmed.ncbi.nlm.nih.gov/39623226/">Moscarelli et al., Understanding Variation in Bra Cup Sizing Among Leading Manufacturers (2025)</a>';
const converter = '<a href="/tools/breast-volume-to-weight-calculator/">Convert cc to pounds and grams</a>';
const articles = [
  {
    slug: 'how-much-do-breasts-weigh',
    title: 'How Much Do Breasts Weigh in Pounds?',
    description: 'Work through a per-side weight estimate, compare pounds with ounces and see why a D or DD cup label alone cannot give a weight.',
    body: `<p>If your example volume is 500 mL per side, our model gives about <strong>1.04 lb per side</strong> and <strong>2.07 lb combined</strong>. Those numbers describe a worked example. A D or DD on a bra tag gives too little information to choose a weight.</p>
    <h2>Start with the number you actually have</h2>
    <p>Look at the unit beside it. A value in cc or mL is a volume. A value in grams already describes mass. If a report says 500 g, simply divide by 453.59237 to get 1.10 lb. Multiplying by a density again would give the wrong answer.</p>
    <p>If you have 500 cc instead, the missing piece is mass per unit volume. We use 0.94 g/cc as an illustrative assumption throughout these examples. At that setting, 500 × 0.94 gives 470 g, or 16.58 oz. Your own tissue composition can differ. The model cannot determine your individual density.</p>
    <figure data-export="500 cc per side · Example weight 470 g" data-note="Model assumes 0.94 g/cc · Volume shown for one side">${volumeExample}<figcaption>The cube represents volume. The weight estimate also needs a density.</figcaption></figure>
    <h2>Why does doubling 1.04 give a different answer?</h2>
    <p>Start with the unrounded grams. Two equal sides at 470 g give 940 g. Divide once to get 2.07 lb after rounding. Doubling the displayed 1.04 lb gives 2.08 because that first number was already rounded.</p>
    <p>If the two volumes differ, add them first. For 400 and 500 cc, use 900 cc total. At the same assumed density that gives 846 g, or 1.87 lb. ${converter} with separate entries for each side.</p>
    <h2>Can I look up weight by cup size?</h2>
    <p>Consider two bras marked 34D. A different wire curve or seam can change the space inside the cup. Researchers comparing manufactured bras also found variation across brands. They measured garments, so their data cannot give the weight of the person wearing one.</p>
    <p>For a rough shape-based estimate, use the <a href="/tools/breast-weight-calculator/">weight calculator with radius and projection</a>. For shopping, a more useful first question is whether the band stays level when you move. <a href="/tools/bra-fit-checker/">Check the fit of a bra you own</a>.</p>
    <h2>Quick conversion chart (at 0.94 g/cc illustrative density)</h2>
    <div class="table-wrap"><table><thead><tr><th scope="col">Per-Side Volume</th><th scope="col">Grams (1 Side)</th><th scope="col">Pounds (1 Side)</th><th scope="col">Combined (Both Sides)</th></tr></thead><tbody>
      <tr><th scope="row">250 cc</th><td>235 g</td><td>0.52 lb</td><td>1.04 lb (470 g)</td></tr>
      <tr><th scope="row">350 cc</th><td>329 g</td><td>0.73 lb</td><td>1.45 lb (658 g)</td></tr>
      <tr><th scope="row">500 cc</th><td>470 g</td><td>1.04 lb</td><td>2.07 lb (940 g)</td></tr>
      <tr><th scope="row">650 cc</th><td>611 g</td><td>1.35 lb</td><td>2.69 lb (1,222 g)</td></tr>
      <tr><th scope="row">850 cc</th><td>799 g</td><td>1.76 lb</td><td>3.52 lb (1,598 g)</td></tr>
    </tbody></table></div>
    <h2>Sources and scope</h2><p>${nist}. ${cups}. The density is a site modeling choice. These examples are for understanding units and cannot guide a medical procedure.</p>`
  },
  {
    slug: 'what-does-500-cc-look-like',
    title: 'What Does 500 cc Look Like? A Visual Volume Guide',
    description: 'Picture 500 cc as a half liter, compare 300, 400 and 500 mL, and see how width and depth can change at the same volume.',
    body: `<p><strong>500 cc equals 500 mL, or half a liter.</strong> Picture the contents of a half-liter water bottle poured into a square container. If the container were a perfect cube, each inside edge would measure about 7.94 cm (3.12 inches).</p>
    <figure data-export="500 cc · Half a liter" data-note="Equal-volume cube · Reference sphere diameter 42.67 mm">${volumeExample}<figcaption>The golf balls illustrate the sum of their volumes. Stacked balls leave air gaps between them.</figcaption></figure>
    <h2>Compare 300, 400 and 500 cc</h2>
    <table><thead><tr><th>Volume</th><th>Cube edge</th><th>Half-liter bottle</th></tr></thead><tbody>
    <tr><td>300 mL</td><td>6.69 cm</td><td>60% full</td></tr>
    <tr><td>400 mL</td><td>7.37 cm</td><td>80% full</td></tr>
    <tr><td>500 mL</td><td>7.94 cm</td><td>Full</td></tr></tbody></table>
    <p>Going from 400 to 500 cc adds 25% in volume. Yet the edge grows by only about 8%. You can reproduce this by taking the cube root of each volume. When all three dimensions grow together, a small change in each can add up to a much larger change in volume.</p>
    <h2>Can you see 100 cc from the side?</h2>
    <p>Try a kitchen experiment with half a liter of water. Pour it into a container with a flat base measuring 10 by 10 cm and straight sides. The water stands 5 cm deep. Pour the same amount into a container with a 10 by 20 cm base. The depth falls to 2.5 cm.</p>
    <p>That trade-off helps explain why a wider, shallower cup and a narrower, deeper one can look different in profile. The cube edge gives no prediction of chest projection. For a visual experiment, set both sides of the <a href="/bra-size-guide/compare/32d-vs-34c/">32D and 34C chart</a> to 500 cc and compare the two views.</p>
    <h2>Is your number per side or combined?</h2>
    <p>Check the label on the result before comparing it with this drawing. A combined 500 cc split evenly would mean 250 cc per side. If you have tape measurements, <a href="/tools/breast-volume-calculator/">estimate volume per side</a> and read the limits of the model. If you already know the volume, ${converter}.</p>
    <h2>Everyday reference comparisons for 500 mL</h2>
    <p>When visualizing 500 cc per side, compare it with familiar household volumes: one standard 16.9 fl oz (500 mL) water bottle, roughly two US measuring cups (16.9 fl oz = 2.11 cups), or just over twelve golf balls stacked without air gaps. In bra patternmaking, however, how that volume distributes across root width, upper fullness, and forward projection matters far more to cup fit than the volume figure alone. Check your own bra&rsquo;s inside curve with our <a href="/tools/cup-depth-ratio-calculator/">Cup Depth Ratio Calculator</a>.</p>
    <h2>Unit reference</h2><p>${nist}. Cube edges are calculated from the volume in cubic centimeters and rounded to two decimals.</p>`
  },
  {
    slug: '32d-vs-34c-sister-sizes',
    title: '32D vs 34C vs 34D: Which Bra Should You Try?',
    description: 'Compare a longer band with a larger cup using a 32D starting size. See how 34C and 34D differ and what to check in the fitting room.',
    body: `<p>Start with what feels right in your 32D. If the cups feel comfortable but the band feels snug, try <strong>34C</strong> first. If you want more room in both, compare <strong>34D</strong> with that 34C in the same style.</p>
    <figure data-export="32D and 34C · Sister size example"><img src="/assets/images/editorial/32d-vs-34c-size-chart.svg" width="640" height="458" alt="32D and 34C shown from the side and above at the same example volume of 400 cc per cup."><figcaption>Both drawings use a hypothetical 400 cc to isolate the change in shape. A tag cannot establish a specific volume.</figcaption></figure>
    <h2>What changes when the letter goes down?</h2>
    <p>In this US chart, moving from a 32 to a 34 band and stepping down one letter keeps cup room approximately similar. The band still changes where the cups sit. The chart also gives different reference bust values because each cup step is counted from its own band.</p>
    <table><thead><tr><th>US size</th><th>Chart bust</th><th>Change from 32D</th></tr></thead><tbody>
    <tr><td>32D</td><td>36 in</td><td>Starting fit</td></tr>
    <tr><td>34C</td><td>37 in</td><td>Longer band</td></tr>
    <tr><td>34D</td><td>38 in</td><td>More room in both</td></tr></tbody></table>
    <h2>A two-minute fitting room comparison</h2>
    <p>Try the 34C on a comfortable hook. Adjust the straps just enough to take up slack. Sit, reach forward, then stand. Check whether the back has climbed and whether the wire follows the base of the cup comfortably. You can stop as soon as a style feels uncomfortable.</p>
    <p>Now try the 34D. If the larger cup resolves overflow but the back still rides up, try <a href="/bra-size-guide/32dd/">32DD</a>. It brings you back to the original band with one extra cup step. If only the top edge gaps while the base feels crowded, <a href="/guide/bra-fit-by-shape/">compare neckline and cup depth</a> before going down a size.</p>
    <h2>Shopping online with one return allowed</h2>
    <p>Use the size from your best-fitting bra in the same brand as a starting point. Write down one thing you want to change. Compare the <a href="/bra-size-guide/compare/32d-vs-34c/">band change</a> or the <a href="/bra-size-pairs/34c-vs-34d/">cup change</a> separately. Keep the tags on until you have checked the store’s return terms.</p>
    <h2>How band shift affects wire width and strap spacing</h2>
    <p>Even when 32D and 34C hold comparable nominal cup volume, grading the band up by two inches shifts the elastic wings outward, lengthens the frame horizontally, and often widens strap placement on the shoulders. If a 32D feels slightly snug in the band during week one yet stays centered on your shoulders, pairing 32D with a brief non-stretch hook extender often gives cleaner support than switching straight to 34C. Read our illustrated breakdown of <a href="/article/sister-size-band-shift-wire-width/">sister-size band shift and wire width</a>.</p>
    <h2>Chart and evidence</h2><p>Examples follow our <a href="/tools/sister-size-calculator/">US sister size chart</a>. For measured differences across brands, see ${cups}.</p>`
  }
];
module.exports = articles;
