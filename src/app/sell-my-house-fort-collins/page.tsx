import Link from 'next/link'
import { GuideActions, GuideAgent, GuideButton, GuideFaq, GuideHero, GuideSection, RealEstateGuide } from '@/app/components/RealEstateGuide'
import { guideMetadata, type GuideSeo } from '@/lib/guide-seo'
import styles from '@/app/components/real-estate-guide.module.css'

const seo: GuideSeo = {
  title: "How to Sell Your House in Fort Collins (2027) | Porter Real Estate",
  description: "Selling your house in Fort Collins in 2027? Current market conditions, how to price it, what to fix, Colorado seller costs and disclosures, and the step-by-step selling timeline from local Realtor Fred Porter.",
  ogTitle: "Sell Your House in Fort Collins: The 2027 Seller Guide",
  ogDescription: "Pricing, preparation, costs and timeline for selling a Fort Collins home in today's market, from a Realtor with 15 years of experience who has lived in Fort Collins for 30.",
  keywords: ["Sell my house Fort Collins"],
  image: "/selling-header.jpg",
  breadcrumbs: [
    { label: "Home", path: "/" },
    { label: "Sell", path: "/selling" },
    { label: "Sell My House in Fort Collins", path: "/sell-my-house-fort-collins" },
  ],
  faqTitle: "Selling a house in Fort Collins: FAQ",
  faq: [
    {
      question: "How long does it take to sell a house in Fort Collins?",
      answer: "In the first half of 2026, Fort Collins homes averaged roughly 71 days on market, according to Redfin data, and closing usually takes about 30 days after an accepted offer. Well-priced homes in popular neighborhoods often go under contract much faster.",
    },
    {
      question: "Is 2027 a good time to sell my house in Fort Collins?",
      answer: "It looks like a workable market for sellers who price accurately. Prices are roughly flat year over year and buyers have more choices than in 2020–2022, so preparation and pricing matter more. About a quarter of June 2026 sales still closed over list price.",
    },
    {
      question: "How much does it cost to sell a house in Colorado?",
      answer: "Sellers typically pay real estate commissions (negotiable), the owner's title insurance policy, part of the title closing fee, prorated property taxes and any HOA fees or buyer concessions. Colorado's state documentary fee is only one cent per $100 of the price and is customarily paid by the buyer.",
    },
    {
      question: "Do I have to fix everything before I sell?",
      answer: "No. Focus on cleaning, paint, curb appeal and known inspection items such as radon, roof or sewer line issues. Major remodels rarely pay for themselves before a sale.",
    },
    {
      question: "What disclosures does a Colorado seller have to provide?",
      answer: "Most sellers complete Colorado's Seller's Property Disclosure, disclose the home's source of water, and provide a lead-based paint disclosure for homes built before 1978. HOA documents are also provided when the home is in an association.",
    },
    {
      question: "Will I owe capital gains tax when I sell my home?",
      answer: "Many homeowners don't. If the home was your primary residence for two of the last five years, federal law generally lets you exclude up to $250,000 of gain ($500,000 for married couples filing jointly). Talk with a tax professional about your situation.",
    },
  ],
}

export const metadata = guideMetadata(seo)

export default function SellMyHouseFortCollinsPage() {
  return (
    <RealEstateGuide seo={seo}>
      <GuideHero
        seo={seo}
        title={"Selling Your House in Fort Collins"}
        label={"2027 Seller Guide"}
        intro={"How to price it, what to fix (and what to leave alone), what it costs to sell in Colorado, and how long it really takes in today's market, from a Realtor who has sold Northern Colorado homes for 15 years and lived in Fort Collins for 30."}
      >
        <GuideButton href="/home-valuation#valuation">Get Your Free Home Value</GuideButton>
        <GuideButton href="tel:+19705108414" variant='light'>Call Fred: (970) 510-8414</GuideButton>
      </GuideHero>
      <GuideSection>
        <div className={styles.answer}>
          <h2>The short answer: how do I sell my house in Fort Collins in 2027?</h2>
          <p>Price it on <strong>today&#x27;s comparable sales</strong>, not on 2022 memories or an online estimate; prepare it so it shows at its best in photos and in person; and launch it with a strong marketing plan in the first two weeks, when buyer attention is highest. Heading into 2027, the Fort Collins market is <strong>balanced</strong>: prices are roughly flat year over year, buyers have more choices, and homes averaged around <strong>two months on market</strong> in the first half of the year. Well-priced, well-prepared homes still sell, some above list price, while overpriced homes sit and usually sell for less in the end. Expect about <strong>30 days from accepted offer to closing</strong>.</p>
        </div>
      </GuideSection>
      <GuideSection tone='dark'>
        <h2>The Fort Collins seller&#x27;s market in numbers</h2>
        <p className={[styles.lede, "text-white/85"].join(' ')}>What sellers are up against, and what&#x27;s working, heading into 2027.</p>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <b>$553K</b>
            <span>Median sale price, Jan–Jun 2026 (+0.5% YoY)</span>
          </div>
          <div className={styles.stat}>
            <b>~71</b>
            <span>Average days on market, first half of 2026</span>
          </div>
          <div className={styles.stat}>
            <b>4.1</b>
            <span>Months of supply, a balanced market</span>
          </div>
          <div className={styles.stat}>
            <b>25.7%</b>
            <span>Of sales closed over list price (June 2026)</span>
          </div>
          <div className={styles.stat}>
            <b>45.5%</b>
            <span>Of sales closed under list price (June 2026)</span>
          </div>
          <div className={styles.stat}>
            <b>99.9%</b>
            <span>Median sale-to-list price ratio (June 2026)</span>
          </div>
        </div>
        <p className={styles.note}>Sources: Redfin Real Estate via Stacker (Jan–Jun 2026 averages); Zillow Fort Collins market overview (June 2026). Your neighborhood and price range may look very different. Fred will pull current IRES MLS data for your home.</p>
      </GuideSection>
      <GuideSection>
        <div className={styles.two}>
          <div>
            <h2>What today&#x27;s market means for you as a seller</h2>
            <p>The numbers tell a clear story: the typical home sells close to its list price, but the market splits in two. A quarter of sales still go <strong>over</strong> list, usually homes that were priced right and showed well from day one. Nearly half sell <strong>under</strong> list, often after sitting and taking price reductions.</p>
            <p><strong>Pricing is the biggest lever you control.</strong> Buyers and their agents watch new listings closely in the first week or two. Price it right and you compete for their attention; price it high and you help sell your neighbors&#x27; homes instead.</p>
            <p>The market also varies by property type. Detached single-family homes have held value better than condos and townhomes, where Fort Collins prices fell about 11.7% year over year by September 2026. Acreage, horse property and mountain homes follow their own, slower rhythm and need specialized marketing.</p>
            <GuideActions>
              <GuideButton href="/home-valuation#valuation">See What Your Home Is Worth</GuideButton>
              <GuideButton href="/fort-collins-home-values" variant='dark'>Fort Collins Value Trends</GuideButton>
            </GuideActions>
          </div>
          <aside className={styles.aside}>
            <h3>How Fred prices your home</h3>
            <ul className={styles.check}>
              <li><strong>Closed sales</strong> of similar homes nearby in the last 3–6 months</li>
              <li><strong>Pending sales</strong>, which show where the market is heading</li>
              <li><strong>Active competition</strong> your buyers will tour the same weekend</li>
              <li><strong>Expired listings</strong>, which reveal the price buyers rejected</li>
              <li><strong>Adjustments</strong> for condition, updates, lot, views, garage and basement finish</li>
              <li><strong>Your goals</strong>: timing, net proceeds and your next move</li>
            </ul>
          </aside>
        </div>
      </GuideSection>
      <GuideSection tone='alt' id='prepare'>
        <h2>What to fix before you sell, and what to leave alone</h2>
        <p className={styles.lede}>You don&#x27;t need a remodel to sell well. Focus on what buyers notice and what inspectors flag in Northern Colorado.</p>
        <div className={styles.grid}>
          <div className={styles.card}>
            <span className={styles.tag}>Usually worth it</span>
            <h3>Fresh, clean and bright</h3>
            <p>Neutral paint where needed, a deep clean, decluttering, new light bulbs and clean windows. These cost little and show up in every listing photo.</p>
          </div>
          <div className={styles.card}>
            <span className={styles.tag}>Usually worth it</span>
            <h3>Curb appeal</h3>
            <p>Trimmed landscaping, fresh mulch, a clean front door and a working sprinkler system. Buyers decide a lot from the street.</p>
          </div>
          <div className={styles.card}>
            <span className={styles.tag}>Colorado-specific</span>
            <h3>Known inspection items</h3>
            <p>Radon, sewer lines on older homes, roof and hail damage, and furnace and water heater age are the issues Northern Colorado inspectors flag most. Fixing or pre-inspecting them avoids surprises during the contract.</p>
          </div>
          <div className={styles.card}>
            <span className={styles.tag}>Case by case</span>
            <h3>Flooring and fixtures</h3>
            <p>Replacing badly worn carpet or dated light fixtures can pay off. Fred will tell you what buyers in your price range expect.</p>
          </div>
          <div className={styles.card}>
            <span className={styles.tag}>Usually skip</span>
            <h3>Major remodels</h3>
            <p>Full kitchen or bath remodels rarely return their cost before a sale, and buyers often want to choose their own finishes.</p>
          </div>
          <div className={styles.card}>
            <span className={styles.tag}>Rural &amp; mountain</span>
            <h3>Paperwork first</h3>
            <p>For acreage and mountain property, gather well permits, water rights, septic records, road agreements, surveys and easements early. Missing documents are what delay rural closings.</p>
          </div>
        </div>
      </GuideSection>
      <GuideSection id='costs'>
        <h2>What does it cost to sell a house in Colorado?</h2>
        <p className={styles.lede}>Colorado sellers have one advantage over many states: the state&#x27;s &quot;documentary fee&quot; on a sale is tiny and customarily paid by the buyer. Here are the costs sellers typically see on a Fort Collins sale.</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope='col'>Cost</th>
                <th scope='col'>Who usually pays</th>
                <th scope='col'>What to expect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Real estate commissions</td>
                <td>Negotiable</td>
                <td>Not set by law. Listing compensation and any buyer-agent compensation are negotiated separately and in writing.</td>
              </tr>
              <tr>
                <td>Owner&#x27;s title insurance</td>
                <td>Seller (Colorado custom)</td>
                <td>Based on sale price, often in the $1,000–$3,000 range on typical homes</td>
              </tr>
              <tr>
                <td>Title company closing fee</td>
                <td>Often split</td>
                <td>Set by the title company and the contract</td>
              </tr>
              <tr>
                <td>Mortgage payoff</td>
                <td>Seller</td>
                <td>Your remaining loan balance plus interest to the payoff date</td>
              </tr>
              <tr>
                <td>Prorated property taxes</td>
                <td>Seller credits buyer</td>
                <td>Colorado property taxes are paid in arrears, so sellers credit the buyer for the current year to date</td>
              </tr>
              <tr>
                <td>HOA status letter &amp; transfer fees</td>
                <td>Per contract and HOA</td>
                <td>Common in subdivisions, condos and townhomes</td>
              </tr>
              <tr>
                <td>Buyer concessions</td>
                <td>Negotiable</td>
                <td>Closing-cost credits or repair credits are common in a balanced market</td>
              </tr>
              <tr>
                <td>State documentary fee</td>
                <td>Customarily buyer</td>
                <td>One cent per $100 of sale price, about $55 on a $550,000 home</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className={styles.tableNote}>Typical Colorado customs; your contract controls. Fred provides an estimated seller net sheet before you list so you know your bottom line.</p>
        <h3 className="mt-10">Colorado seller disclosures</h3>
        <div className={styles.grid}>
          <div className={styles.card}>
            <h3>Seller&#x27;s Property Disclosure</h3>
            <p>Colorado&#x27;s standard form covering what you know about the home&#x27;s systems, structure, water, environmental conditions and more. Be thorough: honest disclosure protects you.</p>
          </div>
          <div className={styles.card}>
            <h3>Lead-based paint</h3>
            <p>Required by federal law for homes built before 1978, along with the EPA pamphlet for buyers.</p>
          </div>
          <div className={styles.card}>
            <h3>Source of water</h3>
            <p>Colorado contracts require sellers to disclose the home&#x27;s water source, which is critical on well and rural properties.</p>
          </div>
        </div>
      </GuideSection>
      <GuideSection tone='dark'>
        <h2>The Fort Collins home-selling timeline</h2>
        <p className={[styles.lede, "text-white/85"].join(' ')}>From the first conversation to closing, most sales take two to three months: a few weeks to prepare, your time on market, and about 30 days under contract.</p>
        <ol className={styles.steps}>
          <li className={styles.step}>
            <h3>Pricing &amp; strategy consult</h3>
            <p>Fred walks your home, reviews current comps and your goals, and gives you a recommended price range and an estimated net.</p>
          </li>
          <li className={styles.step}>
            <h3>Prepare to show</h3>
            <p>A punch list of high-impact fixes, staging advice and referrals to Fred&#x27;s trusted painters, handymen and cleaners.</p>
          </li>
          <li className={styles.step}>
            <h3>Professional marketing</h3>
            <p>Professional photos and video, IRES MLS and syndication to the major sites, social media and Fred&#x27;s own buyer and agent network.</p>
          </li>
          <li className={styles.step}>
            <h3>Showings &amp; feedback</h3>
            <p>Coordinated showings and honest weekly feedback, with data on views and interest so you can adjust if needed.</p>
          </li>
          <li className={styles.step}>
            <h3>Negotiate the best offer</h3>
            <p>Fred compares price, terms, financing strength and deadlines, not just the top-line number, and negotiates on your behalf.</p>
          </li>
          <li className={styles.step}>
            <h3>Inspection to closing</h3>
            <p>Fred manages inspection objections, appraisal, title and every Colorado contract deadline through closing day.</p>
          </li>
        </ol>
      </GuideSection>
      <GuideSection>
        <h2>Your selling options</h2>
        <p className={styles.lede}>Not every seller&#x27;s situation is the same. Fred will walk you through the trade-offs honestly.</p>
        <div className={styles.grid}>
          <div className={styles.card}>
            <span className={styles.tag}>Most common</span>
            <h3>List on the open market</h3>
            <p>Full MLS exposure and competition among buyers usually produces the highest price.</p>
            <p className={styles.fit}>Best for: maximizing your sale price</p>
          </div>
          <div className={styles.card}>
            <span className={styles.tag}>Move-up &amp; downsizing</span>
            <h3>Sell and buy at the same time</h3>
            <p>Coordinate both closings, use contingencies or a rent-back, and line up bridge financing if needed, so you only move once.</p>
            <p className={styles.fit}>Best for: local move-up buyers and downsizers</p>
          </div>
          <div className={styles.card}>
            <span className={styles.tag}>Speed</span>
            <h3>Cash or investor offers</h3>
            <p>Fast and convenient, but usually below market value. Fred can help you compare a cash offer to a realistic market sale, net to net.</p>
            <p className={styles.fit}>Best for: tight timelines, homes needing major work</p>
          </div>
          <div className={styles.card}>
            <span className={styles.tag}>Specialty</span>
            <h3>Rural, acreage &amp; mountain</h3>
            <p>Land, horse property and cabins in Laporte, Bellvue, Livermore and Red Feather Lakes need marketing to the right buyers and careful handling of water, septic and access.</p>
            <p className={styles.fit}>Best for: properties outside city limits</p>
          </div>
        </div>
      </GuideSection>
      <GuideSection tone='alt'>
        <div className={styles.two}>
          <div>
            <h2>Why Fort Collins sellers list with Fred Porter</h2>
            <p className={styles.lede}>Selling a home is personal. You deserve an agent who is accountable to you from start to finish.</p>
            <ul className={styles.list}>
              <li><strong>No hand-offs.</strong> Fred handles your sale personally, from pricing to negotiation to closing. No junior agents, no call centers.</li>
              <li><strong>15 years of pricing experience.</strong> Fred has worked through very different markets and knows how buyers respond to price.</li>
              <li><strong>City, rural and mountain expertise.</strong> Including the well, septic, survey and title issues that trip up rural sales.</li>
              <li><strong>A neighbor.</strong> Fred has lived in the Historic Old Fort Collins High School neighborhood for more than 30 years.</li>
            </ul>
            <GuideActions>
              <GuideButton href="tel:+19705108414">Call (970) 510-8414</GuideButton>
              <GuideButton href="mailto:info@nocorealtor.com?subject=Selling%20my%20Fort%20Collins%20home" variant='dark'>Email Fred</GuideButton>
            </GuideActions>
          </div>
          <aside className={styles.aside}>
            <h3>Start with your home&#x27;s value</h3>
            <p className="text-black/80">Get a free, no-obligation valuation based on current IRES MLS comparable sales, with a price range and an estimated net.</p>
            <GuideButton href="/home-valuation#valuation">What&#x27;s My Home Worth?</GuideButton>
            <hr className="my-6 border-black/15" />
            <h3>Moving out of the area?</h3>
            <p className="text-black/80">Fred can coordinate your sale while you&#x27;re already gone, with remote signing and mail-away closing.</p>
          </aside>
        </div>
      </GuideSection>
      <GuideSection id='faq'>
        <GuideFaq seo={seo} />
      </GuideSection>
      <GuideSection tone='dark'>
        <GuideAgent>
          <div>
            <h2>Thinking about selling?</h2>
            <p className={styles.quote}>&quot;Before you decide anything, let me show you what your home would likely sell for and what you&#x27;d walk away with. Then you can make the call that&#x27;s right for you.&quot;</p>
            <p>Fred Porter · Porter Real Estate · Fort Collins, Colorado</p>
            <GuideActions>
              <GuideButton href="tel:+19705108414">Call (970) 510-8414</GuideButton>
              <GuideButton href="/home-valuation#valuation" variant='light'>Get Your Home Value</GuideButton>
            </GuideActions>
          </div>
        </GuideAgent>
      </GuideSection>
      <GuideSection tone='alt'>
        <h2>More Northern Colorado real estate guides</h2>
        <div className={styles.related}>
          <Link href="/moving-to-fort-collins">Moving to Fort Collins<span>Neighborhoods, prices, schools and commute</span></Link>
          <Link href="/relocating-to-northern-colorado">Relocating to Northern Colorado<span>Compare Fort Collins, Loveland, Windsor, Greeley and more</span></Link>
          <Link href="/first-time-home-buyer-fort-collins">First-Time Home Buyer Guide<span>Down payment help, loan options and steps</span></Link>
          <Link href="/fort-collins-home-values">Fort Collins Home Values<span>Prices, trends and what drives value</span></Link>
          <Link href="/sell-your-northern-colorado-home">Sell Your Northern Colorado Home<span>Fred Porter’s listing and marketing process</span></Link>
        </div>
      </GuideSection>
      <GuideSection>
        <h3>Sources</h3>
        <ul className={styles.sources}>
          <li>Median price, days on market and months of supply: Redfin Real Estate via Stacker, &quot;Fort Collins mid-year housing market review&quot; (Jan–Jun 2026 averages).</li>
          <li>Over/under list price and sale-to-list ratio: Zillow, Fort Collins housing market overview (June 2026).</li>
          <li>Condo and townhome price change: ColoradoBiz, &quot;Colorado home sales fall 15.1%&quot; (Oct. 15, 2026).</li>
          <li>Seller closing-cost customs and documentary fee: HomeLight and Bankrate Colorado closing-cost guides; Colorado Real Estate Commission contract forms.</li>
          <li>Capital gains exclusion: IRS Publication 523, Selling Your Home.</li>
        </ul>
        <p className={styles.sources}>Information is deemed reliable but not guaranteed and is not legal or tax advice. Market conditions change; contact Porter Real Estate for current IRES MLS statistics. Page updated December 2026.</p>
      </GuideSection>
    </RealEstateGuide>
  )
}
