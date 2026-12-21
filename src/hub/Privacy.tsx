import { site as aw } from '../archway/data/site'
import { site as hh } from '../herne-hill/data/site'
import { CONTENT } from './content'

// What the sites actually do with people's information: no cookies or
// trackers; the newsletter is Mailchimp, bookings SevenRooms (its form sits in
// the Book a table pages), orders Storekit, gift cards Square. Keep this in step
// with the sites.
const UPDATED = '21 December 2026'

function Out({ href, children }: { href: string; children: string }) {
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

export function Privacy() {
  const email = hh.email
  const mail = (
    <a className="text-link" href={`mailto:${email}`}>
      {email}
    </a>
  )
  const co = CONTENT.company
  return (
    <div className="page privacy">
      <section className="privacy__head g-cream" aria-labelledby="privacy-title">
        <div className="wrap privacy__col">
          <p className="label">Privacy</p>
          <h1 id="privacy-title" className="display d-l">
            Your privacy
          </h1>
          <p className="lede">What we collect when you use this website, book, order or sign up for our newsletter, what we do with it, and what you can ask of us.</p>
        </div>
      </section>

      <section className="privacy__body g-paper" aria-label="Privacy notice">
        <div className="wrap privacy__col">
          <h2>Who we are</h2>
          <p>
            Archie’s is two restaurants: {hh.name}, {hh.address.oneLine}, and {aw.name}, {aw.address.oneLine}.
            {co?.name && (
              <>
                {' '}
                Both are run by {co.name}
                {co.number && `, company number ${co.number}`}
                {co.address && `, ${co.address}`}
                {co.ico && `, registered with the Information Commissioner’s Office as ${co.ico}`}.
              </>
            )}{' '}
            We decide how your information is used, and you can reach us about it at {mail}.
          </p>

          <h2>Visiting the website</h2>
          <p>You can use the whole site without telling us anything. It has no advertising or analytics trackers, and the site itself sets no cookies.</p>
          <p>
            A few things are kept in your own browser so the site works as you’d expect, and they’re never sent to us: your basket on the order pages, so it’s still there if you come back; whether you switched Herne Hill’s pages between
            the daytime and evening look; and whether you closed a notice at the top of the page. The last two are forgotten when you close the tab.
          </p>
          <p>Like any website, ours is hosted by a company that keeps short-lived technical logs, such as IP addresses, to keep the site running and secure.</p>

          <h2>The newsletter</h2>
          <p>
            If you sign up, your email address is kept by Mailchimp, which sends our newsletter for us. We use it only to send you news from Archie’s: new menus, events and the occasional offer. We send it because you asked us to,
            and you can stop it any time with the unsubscribe link in every email, or by emailing {mail}. Mailchimp keeps the list in the United States, with the safeguards UK data protection law requires; its{' '}
            <Out href="https://mailchimp.com/legal/privacy/">privacy policy</Out> has the details.
          </p>

          <h2>Booking a table</h2>
          <p>
            Bookings are made through SevenRooms, which runs our reservations; the booking form on our Book a table pages is SevenRooms’ own, and it may use cookies of its own to work. Your name, contact details, the
            size of your party and anything you tell us, such as allergies or an occasion, go to SevenRooms and to the restaurant, so we can hold your table, contact you about it and look after you on the day.
            SevenRooms’ <Out href="https://sevenrooms.com/privacy-policy/">privacy policy</Out> covers how it handles them.
          </p>

          <h2>Ordering online</h2>
          <p>
            Orders for collection are placed with Storekit. Our order pages show the menu and pass your basket to Storekit, where you give your details and pay; Storekit sends us what we need to make your order. See Storekit’s{' '}
            <Out href="https://www.storekit.com/privacy-policy">privacy policy</Out>.
          </p>

          <h2>Gift cards</h2>
          <p>
            Gift cards are sold through Square, which takes your payment and details. See Square’s <Out href="https://squareup.com/gb/en/legal/general/privacy">privacy policy</Out>.
          </p>

          <h2>Emailing us</h2>
          <p>
            When you email us, to hire a room, apply for a job or anything else, we use what you send to reply and to arrange what you’ve asked about. We keep it only as long as we need it for that, or as long as the law
            requires for our records.
          </p>

          <h2>Other websites</h2>
          <p>Links to Instagram, Facebook and Google Maps, and to our booking, ordering and gift card pages, take you to sites with their own privacy policies.</p>

          <h2>What you can ask of us</h2>
          <p>
            You can ask us for a copy of the information we hold about you, and ask us to correct it, delete it or stop using it. You can withdraw your consent to the newsletter at any time. Email {mail} and we’ll reply
            within a month.
          </p>
          <p>
            If you’re unhappy with how we’ve handled your information, please tell us first. You can also complain to the <Out href="https://ico.org.uk/make-a-complaint/">Information Commissioner’s Office</Out>.
          </p>

          <h2>Changes</h2>
          <p>We’ll update this page if anything changes. Last updated {UPDATED}.</p>
        </div>
      </section>
    </div>
  )
}
