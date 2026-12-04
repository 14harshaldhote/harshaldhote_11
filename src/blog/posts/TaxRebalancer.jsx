import PostLayout from '../PostLayout';
import { A, Code, Figure, H2, H3, List, Note, P, Pre, Table } from '../Prose';
import TaxFrontier from '../../components/diagrams/TaxFrontier';
import overview from '../../assets/blog/tax-rebalancer/overview.webp';
import optimize from '../../assets/blog/tax-rebalancer/optimize.webp';
import proposal from '../../assets/blog/tax-rebalancer/proposal.webp';
import backtest from '../../assets/blog/tax-rebalancer/backtest.webp';

const REPO = 'https://github.com/14harshaldhote/Tax-Aware-Portfolio-Rebalancer';
const PAPER = 'https://dspace.mit.edu/handle/1721.1/135992';
const WASH = 'https://www.irs.gov/publications/p550';

export default function TaxRebalancer() {
  return (
    <PostLayout slug="tax-aware-rebalancer" links={[{ label: 'Source on GitHub', url: REPO }]}>
      <Note title="About the numbers">
        Every figure in this post comes from a backtest on simulated prices, not from real client accounts or live
        trading. The numbers show that the method works as designed. They are not a promise of what a real portfolio
        would save, and nothing here is investment or tax advice.
      </Note>

      <H2>Where the idea came from</H2>
      <P>
        At work I build approval chains for a bank: who may do what, and a record of every step. I wanted a project
        where that same discipline meets real quantitative finance, so I picked a problem that wealth managers solve
        every day: <strong className="font-medium text-ink">rebalancing a portfolio without paying more tax than you
        have to</strong>.
      </P>
      <P>
        Many wealthy investors don’t buy an index fund. They own the index’s stocks directly in their own account. This
        is called <em>direct indexing</em>, and it lets them do something a fund can’t: sell individual stocks at a loss
        to cut their tax bill. The catch is that every trade is now a tax decision. Sell a winner and you owe tax on the
        gain. Never sell and the portfolio drifts away from the index it is meant to follow.
      </P>

      <Figure
        src={overview}
        alt="The rebalancer's account overview: total value, unrealised gain, one-year return and tracking error, this year's tax savings with a capital gains budget meter, a performance chart against the index and sector weights."
        caption="One account: its drift from the index, the tax saved so far this year, and the yearly budget for realised gains."
        wide
      />

      <H2>What it does, in one paragraph</H2>
      <P>
        An advisor opens an account and asks for a rebalance. A Python engine looks at every individual purchase the
        investor holds, works out how far the portfolio has drifted from the index, and finds the set of trades that
        brings it back for the least tax, harvesting losses where it can. The trades come back as a{' '}
        <em>proposal</em>. Nothing is booked until a second person reviews it and approves it, and every step lands in a
        tamper-evident audit log.
      </P>

      <H2>Part 1: A stock is really several tax lots</H2>
      <P>
        If you bought Apple four times over six years, you don’t own one Apple position. You own four{' '}
        <em>lots</em>, each with its own purchase date and price. Which lot you sell changes the tax completely.
      </P>
      <Table
        head={['Lot', 'Bought at', 'Sell one share at $150']}
        rows={[
          ['Lot 1, 2019', '$100', 'A $50 gain, taxed'],
          ['Lot 4, 2025', '$180', 'A $30 loss, which lowers the tax bill'],
        ]}
      />
      <P>
        Same stock, same day, same price, and one choice costs tax while the other saves it. On top of that, a lot held
        more than a year is long-term and a younger one is short-term, and the two are taxed differently. The app uses
        the top US federal rates as defaults, 20% long-term and 37% short-term, and each account can set its own. So the engine
        never thinks in terms of “sell 10 Apple”. It thinks lot by lot.
      </P>

      <H2>Part 2: Measuring how far the portfolio has drifted</H2>
      <P>
        The goal is to behave like the index. The standard measure of “how differently will my portfolio move” is{' '}
        <strong className="font-medium text-ink">tracking error</strong>: the typical yearly gap between the portfolio’s
        return and the index’s. It comes from the difference in weights and how the stocks move together.
      </P>
      <Pre>{`a  = w − b              active weights: portfolio minus index
TE = √(a' Σ a)          Σ = how the stocks move together (covariance)`}</Pre>
      <P>
        The hard part is <Code>Σ</Code>. For 50 stocks it has 1,275 numbers to estimate, and a year of prices only gives
        252 days. Estimated naively it is noisy, and an optimizer will happily exploit that noise by “finding” hedges
        that don’t really exist. I used <strong className="font-medium text-ink">Ledoit-Wolf shrinkage</strong>, which
        pulls the noisy estimate towards a simple, stable one by exactly the amount that minimises the expected error. A
        PCA factor model is there too, as an alternative, and a test checks the shrinkage against scikit-learn’s formula.
      </P>

      <H2>Part 3: One optimizer, one dial</H2>
      <P>
        This is the core of the project. The engine decides how many dollars to sell from <em>each lot</em> and how many
        to buy of each stock, by minimising one expression:
      </P>
      <Pre>{`minimise   (w − b)' Σ (w − b)          drift from the index (TE²)
         + λ · Σ  rate_j · gain_j · sell_j      tax on every lot sold
         + cost · turnover                trading costs

subject to  cash stays positive
            realised gains ≤ yearly budget       (optional)
            no buys of restricted stocks`}</Pre>

      <figure className="mt-9 rounded-lg border border-rule bg-surface p-3 sm:p-6">
        <TaxFrontier />
        <figcaption className="mt-4 border-t border-rule pt-3 font-mono text-[11.5px] leading-relaxed text-muted">
          Each lot carries its own gain or loss into the optimizer, and λ picks where to land on the curve.
        </figcaption>
      </figure>

      <H3>λ is the dial</H3>
      <P>
        <Code>λ</Code> says how much one dollar of tax matters compared with drift. At <Code>λ = 0</Code> the engine
        tracks the index and ignores tax. Turn it up and it starts avoiding gains and taking losses, accepting a bit more
        drift in exchange. Solving for a range of <Code>λ</Code> values draws a curve, the tax-efficient frontier, so the
        advisor can see in dollars what each step of tracking error buys.
      </P>
      <H3>Harvesting falls out of the maths</H3>
      <P>
        A losing lot has a negative gain, so selling it <em>lowers</em> the objective. I never wrote a rule that says
        “harvest losses”. The optimizer does it because it is cheaper. And because the problem is convex (one quadratic
        term, everything else linear), the solver finds the true best answer, not just a good one. It runs on cvxpy with
        the free Clarabel solver.
      </P>

      <Figure
        src={optimize}
        alt="The optimizer page: a chart of estimated tax against tracking error for a range of λ values, and a panel with a λ slider, trading constraints and a Run optimizer button."
        caption="The frontier for a concentrated account, and the slider that sets λ for the next proposal."
        wide
      />

      <H2>Part 4: The wash-sale rule, across the household</H2>
      <P>
        In the US, if you sell at a loss and buy the same or a substantially identical stock within 30 days before or
        after the sale, the loss doesn’t count for now. This is the <em>wash-sale rule</em> (see{' '}
        <A href={WASH}>IRS Publication 550</A>), and it is where simple tools go wrong, in three ways:
      </P>
      <List
        items={[
          'Inside one rebalance. Selling a stock at a loss and buying it in the same proposal would cancel the saving. Making that a yes-or-no choice per stock turns the problem into a much harder integer one, so instead the engine solves twice: a first pass shows which stocks it wants to harvest and which it wants to buy, then it locks those choices and solves again.',
          'Across accounts. A purchase in your spouse’s account or in another of your own accounts still triggers the rule, so the check runs across every account in the household, not just one.',
          'In an IRA. If the replacement is bought in your IRA, the loss is not added to the new shares’ cost the way it normally is, so it is lost for good (IRS Revenue Ruling 2008-5). The ledger records that case separately.',
        ]}
      />
      <P>
        Whether two share classes of one company, like GOOG and GOOGL, are “substantially identical” isn’t clearly
        settled, so the engine takes the cautious view and treats them as one security. Replacement suggestions are
        different companies from the same sector, so the portfolio keeps tracking the index without repeating the stock.
      </P>

      <H2>Part 5: Is it worth it? Being honest about the number</H2>
      <P>
        To measure the benefit, a backtest runs two portfolios side by side over two years of simulated prices, from the same
        starting cash. One is a naive rebalancer that trims whatever is overweight and never looks at tax. The other is
        the tax-aware optimizer. The difference in tax paid, per year, as a share of the account, is called{' '}
        <em>tax alpha</em>.
      </P>
      <Table
        head={['', 'Naive', 'Tax-aware']}
        rows={[
          ['Tax paid along the way', '$28,655', '−$58,556 (losses offset gains elsewhere)'],
          ['Tax if both were sold at the end', '$5,910', '$75,307'],
          ['Tracking error', '0.25%', '2.49%'],
          ['Tax alpha, before selling everything', '', '4.29% a year'],
          ['Tax alpha, after selling everything', '', '0.88% a year'],
        ]}
      />
      <P>
        The first number is the tempting headline. The second is the honest one. Harvesting mostly{' '}
        <strong className="font-medium text-ink">defers</strong> tax rather than removing it: the replacement shares are
        bought cheaper, so a bigger gain is waiting if everything is sold later. Deferral is still valuable, because the
        money stays invested, and under current US rules shares left to heirs or given to charity can escape the gain
        entirely. But showing only the first number would oversell it, so the app shows both.
      </P>
      <P>
        How does that compare with real markets? The most thorough study I found, by Chaudhuri, Burnham and Lo in the{' '}
        <A href={PAPER}>Financial Analysts Journal (2020)</A>, tested a simple loss-harvesting strategy on the 500
        largest US stocks from 1926 to 2018, valued after the tax owed on selling everything. It found about 1.08% a year
        before trading costs, and 0.82% once the wash-sale rule applied. The benefit was higher in falling markets, lower
        in calm ones, and depended on tax rates. My 0.9% comes from simulated prices over two years and a different
        setup, so it doesn’t confirm their result. It only shows my backtest lands in a believable range.
      </P>
      <P>
        A few more rules keep the backtest honest: index membership is point in time, so delisted companies are sold on
        their last day instead of quietly vanishing (a test proves a survivors-only run overstates returns); both books
        pay the same trading costs; and the pre-tax difference is reported separately, because part of any gap is luck,
        not tax skill.
      </P>

      <Figure
        src={backtest}
        alt="The backtest page: tax alpha before and after liquidation, pre-tax difference and period, a chart of both portfolios' value over two years, and a table comparing tax paid, tax if sold, losses harvested, tracking error, turnover and trading costs."
        caption="Naive against tax-aware over two years, with tax alpha shown both before and after selling everything."
        wide
      />

      <H2>Part 6: The bank part</H2>
      <P>
        This is where my day job came in. A clever optimizer is not enough if anyone can push its trades straight to the
        market. So the trades it suggests are only ever a proposal, and booking them goes through the same kind of
        controls a bank would expect:
      </P>
      <List
        items={[
          'Four-eyes approval. The person who asked for the proposal can’t approve it. Roles decide who may view, trade or approve each account.',
          'A pre-trade checklist the approver sees before booking: a second person, no restricted stocks, cash stays positive, gains within the yearly budget, tracking error falls, prices unchanged since the proposal.',
          'A tamper-evident audit log. Each entry includes a hash of the one before it, so editing or deleting a past entry breaks the chain, and an admin can verify the chain at any time.',
          'Idempotent APIs. A trade request sent twice, after a timeout for example, is booked once.',
          'A “needs attention” list across every client, worst first: proposals waiting for sign-off, accounts drifting too far, losses worth harvesting and budgets nearly used.',
        ]}
      />

      <Figure
        src={proposal}
        alt="A proposal waiting for approval: tracking error falling from 6.82% to 3.61%, estimated tax, turnover, a pre-trade checklist with one warning about the gains budget, and tables of the lots being sold and the stocks being bought."
        caption="A proposal waiting for a second person. The checklist flags that these trades would pass the account’s yearly gains budget."
        wide
      />

      <H2>How it is put together</H2>
      <P>
        The API that owns the money is <strong className="font-medium text-ink">Java 21 and Spring Boot</strong>: lots,
        trades, approvals, tax netting and the audit log, all in PostgreSQL. The maths lives in a separate{' '}
        <strong className="font-medium text-ink">Python and FastAPI</strong> engine with NumPy, pandas and cvxpy. The two
        talk over HTTP, with a contract test on each side so neither can change shape without the other noticing.
      </P>
      <P>
        Optimizations can take a few seconds, so a request goes onto a <strong className="font-medium text-ink">Redis
        Streams</strong> queue and a worker solves it in the background while the dashboard shows progress. The front
        end is React and TypeScript. CI runs the Java, Python and front-end tests, then builds the images and runs
        end-to-end tests with an accessibility check on every page.
      </P>
      <P>
        One rule kept it clean: tax rules that decide money, such as wash-sale matching and year-end netting, live in the
        Java ledger, where every change is audited. The Python side only suggests.
      </P>

      <Note title="What I learned">
        The maths was the fun part, but the most important number turned out to be the boring one: tax alpha after
        selling everything. Getting a 4% headline was easy. Explaining why the after-liquidation figure is under 1%, and why
        that is still worth having, is what made me understand the problem.
      </Note>

      <H2>What’s simplified</H2>
      <List
        items={[
          'Prices are simulated by default (a script loads real ones for local runs), so the results are a test of the method, not a track record.',
          'Flat US federal tax rates: no state tax, no investment income surtax.',
          'Trades fill at the close with no market impact beyond the spread.',
        ]}
      />
      <P>
        The code, the full methodology and the design decisions behind each choice are on{' '}
        <A href={REPO}>GitHub</A>.
      </P>
    </PostLayout>
  );
}
