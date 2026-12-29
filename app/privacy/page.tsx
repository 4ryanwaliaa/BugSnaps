import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { Breadcrumbs } from "@/components/site/page-parts";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How BugSnaps collects, uses, and protects your data across MyPentest, PhishLens, EndpointRadar, and security engagements, including retention.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 27, 2026"
      summary="How BugSnaps collects, uses and protects your data across its website, tools and security work, how long we keep it, and how to ask us to delete it."
    >
      <Breadcrumbs items={[{ name: "Privacy Policy", path: "/privacy" }]} />
      <section>
        <h2>Overview</h2>
        <p className="mt-3">
          BugSnaps (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is
          committed to protecting the privacy of our clients, MyPentest users and website visitors. This
          policy describes what information we collect, why we collect it, and how we handle it.
        </p>
      </section>
      <section>
        <h2>Information we collect</h2>
        <ul className="mt-3">
          <li>Contact details you submit through our forms (name, email, company).</li>
          <li>Engagement-related information you share with us during scoping and testing.</li>
          <li>MyPentest account details: your email address, display name and sign-in provider.</li>
          <li>MyPentest assessment data: the domains you verify, how you configure assessments, and their results.</li>
          <li>If you save a website in your account: its domain, security grade, the issues found and when it was checked.</li>
          <li>Daily totals of how often our sign-in form is shown, which button is used and whether it works. These totals name nobody.</li>
          <li>PhishLens team account and review data that you choose to submit, including links, senders, message text, decisions and notes.</li>
          <li>Standard request logs kept by our hosting providers (such as IP address and pages requested) for security and reliability.</li>
          <li>With your permission, Google Analytics counts public-page visits, product link clicks and plays of our short films, and collects basic browser, device and approximate location information.</li>
          <li>On our free tool pages, Google AdSense collects information to show ads, as described under Advertising below.</li>
        </ul>
      </section>
      <section>
        <h2>MyPentest</h2>
        <ul className="mt-3">
          <li>
            Sign-in is provided by Firebase Authentication (Google). Your password, if you use one, is handled by
            Firebase and never stored by us.
          </li>
          <li>
            Test-account credentials you supply for signed-in testing are used only during that assessment, held
            in memory by the testing engine, and not included in reports.
          </li>
          <li>
            While a scan runs, its progress comes from our testing engine. The finished result stays in the engine’s
            memory for 24 hours after the scan, so that you can read and download it, and is then deleted. A restart
            of the engine deletes it earlier. Progress and results are not stored in Firebase. For your account we
            store your plan, your payment records and when your scans started, because these decide how many scans
            you have left. Earlier versions of MyPentest could save reports in Firebase Realtime Database. The
            website no longer reads them. Write to us if you want yours removed.
          </li>
          <li>
            You can choose to keep your results on your own device. They are then stored only in that browser, for as
            long as you set, or until you delete them or clear the browser’s data. We do not receive a copy. Anyone
            who can use that browser profile may be able to read them.
          </li>
          <li>
            If you open a report or a software list from another tool, your browser reads the file and we do not
            receive it. If you then ask us to check it against public advisories, the names and versions of the
            packages you select go to our server. It asks OSV, a public database run by Google, about them, and asks
            FIRST’s EPSS service about the numbers of the published flaws. Your name, account and file are not sent on.
          </li>
          <li>
            Summaries and answers in MyPentest are written by fixed rules. An AI model writes a summary only if one is
            set up and you tick that box when you start a scan. It then receives the kinds of issues found, how
            serious and how many they are, and which software was recognised. It does not receive your site’s address,
            its pages, the evidence or your test accounts.
          </li>
          <li>
            We do not sell assessment results or publish them. Our service providers process data to deliver the
            service. If you request an emailed report, Brevo processes your recipient address and the report PDF
            attachment. Copies that you downloaded or received by email are not removed when we delete a result.
          </li>
        </ul>
      </section>
      <section>
        <h2>PhishLens</h2>
        <p className="mt-3">
          PhishLens reviews the link you enter in your browser without sending it to BugSnaps or visiting the
          destination. If you choose the optional DNS filtering check, your browser sends the hostname and your
          IP address directly to Cloudflare’s DNS resolvers; the link’s path and query are not sent. DNS resolution
          can also involve the domain’s authoritative DNS provider. Cloudflare handles this data under its own{" "}
          <a href="https://developers.cloudflare.com/1.1.1.1/privacy/public-dns-resolver/" className="text-accent hover:underline">DNS privacy policy</a>.
          If you choose a PhishDestroy threat intelligence lookup, your browser sends the hostname and your IP address
          directly to PhishDestroy’s API. It does not receive the link’s path or query. PhishDestroy processes requests
          under its own <a href="https://phishdestroy.io/privacy" className="text-accent hover:underline">privacy policy</a>.
          Browser and network providers may handle their own request logs.
          Optional batch lookups send only the eligible hostnames shown in your batch. A deeper investigation may
          cause PhishDestroy to query DNS and registry RDAP services. The local inspection inputs and results remain in page memory;
          the inspector does not automatically save them to your account or browser storage. Downloaded reports are saved to your device
          and include hostnames, findings and available provider evidence, while omitting complete URLs, credentials,
          paths, queries and fragments. Review exported evidence before sharing it.
        </p>
        <p className="mt-3">
          If you use the optional team inbox, Firebase Authentication handles sign-in and Firebase Realtime Database
          stores the information you submit: full links, sender details, message text, team membership, review decisions,
          action notes and timestamps. Every member of that team can read its submissions; administrators manage team
          membership and decisions. Provider and privileged administrative access is separate. Do not submit passwords,
          one-time codes or information your team is not authorized to store. Team records remain stored until removed;
          team administrators can delete individual reports, or you can contact BugSnaps to request removal. Copies already shared or downloaded are separate.
        </p>
      </section>
      <section>
        <h2>Email Breach Check</h2>
        <p className="mt-3">
          When you check an email address, our server turns it into a SHA-256 hash and sends the first 24 characters
          of that hash to LeakCheck to search known data breaches; the address itself is not sent. It also sends the
          domain to Cloudflare’s DNS resolver to read the domain’s mail and anti-spoofing records. We do not store the
          address or the results, and we do not log the address. LeakCheck handles the search under its own{" "}
          <a href="https://leakcheck.io/privacy" className="text-accent hover:underline">privacy policy</a>.
          The password check runs in your browser: the password is hashed on your device and only the first five
          characters of that hash are sent to Have I Been Pwned’s Pwned Passwords service. The password itself is never sent.
        </p>
        <p className="mt-3">
          The full report is built only for the verified email address of your BugSnaps account (Firebase Authentication).
          To build it, our server also sends a SHA-256 hash of that address to Gravatar to see what its public profile shows,
          and asks the MyPentest engine whether your account has an active Email Breach Check pass. Payment for the pass is handled by Razorpay, as for MyPentest plans. The report is shown in your browser and not stored by us; ticks
          on its fix list are saved only in your browser’s local storage. BugSnaps does not hold breach data and never shows
          leaked passwords, phone numbers or other leaked values.
        </p>
      </section>
      <section>
        <h2>Saved websites</h2>
        <p className="mt-3">
          The free website check needs no account. Its result stays in our server&apos;s memory for a short time and is not saved. If you sign in and choose to save a
          website, we store its domain, latest grade, list of issues and what changed since the check before it, in Firebase
          Realtime Database under a one-way code made from your account ID. Only our server can read or write this data. You
          can keep up to five websites. Removing one on the My websites page deletes its saved result.
        </p>
        <p className="mt-3">
          To see whether sign-in works, our server adds one to a daily total when a sign-in form is shown, a sign-in button
          is used, or sign-in succeeds or fails. It keeps no account, email address, page address or cookie with these
          totals, and holds your IP address briefly in memory to limit repeated requests.
        </p>
      </section>
      <section>
        <h2>EndpointRadar</h2>
        <p className="mt-3">
          The browser PC check and the suspicious command checker read what you paste in the current browser tab. Neither
          sends it to us. To count free PC checks, the page sends a random number for each check and, if you are signed in,
          your sign-in token. We keep the number of checks per account per month under a one-way code made from your account
          ID, and daily totals that name nobody. Without an account, a cookie on the EndpointRadar pages remembers for 30 days
          that the free check was used, and our server briefly holds your IP address in memory to limit repeated use.
        </p>
        <p className="mt-3">
          The local import workspace reads files in the current browser tab. The optional managed workspace
          uses Firebase sign-in and stores client workspace names, membership and invitation email addresses,
          device names, reporting schedules, security posture evidence, findings and timestamps. The Windows
          reporting helper sends this data to BugSnaps over HTTPS after an administrator enrolls the device.
          It omits the full installed-software inventory. Workspace administrators and invited viewers can read
          that workspace&apos;s results; administrators manage membership, enrollment and schedules. Privileged
          administrative and provider access is separate.
        </p>
        <p className="mt-3">
          The service retains up to ten accepted scans per device and bounded alert history. Workspace and
          device records otherwise remain stored until removed; contact BugSnaps to request deletion.
          Revoking a device prevents future reporting and does not erase its history. Downloaded PDF copies
          remain on the recipient&apos;s device. Review reports before sharing them. Device credentials are stored
          as digests on the service; the helper protects its local credential with Windows account encryption.
        </p>
      </section>
      <section>
        <h2>How we use it</h2>
        <p className="mt-3">
          We use your information solely to respond to inquiries, provide our products, deliver contracted services,
          keep our services secure, and improve our website. We do not sell personal data, and we do not share it
          with third parties except the providers that run our services, Google AdSense as described under Advertising, or where the law requires it.
        </p>
      </section>
      <section>
        <h2>Infrastructure and data protection</h2>
        <p className="mt-3">
          Vercel hosts the website and API proxy, Render runs the hosted assessment engine, and Google Firebase
          provides authentication and stores account, plan and usage records. Connections to these services use HTTPS/TLS;
          Firebase Authentication and Realtime Database provide provider-managed encryption at rest. MyPentest
          processes assessment data and does not provide end-to-end encryption. Provider logs and backups follow
          their own retention policies. Read our <a href="/security" className="text-accent hover:underline">security page</a>{" "}
          for details and provider sources.
        </p>
      </section>
      <section>
        <h2>Browser storage and cookies</h2>
        <p className="mt-3">
          Essential browser storage supports MyPentest sign-in, payment verification after a page reload, a domain you
          have started but not finished verifying (kept in your browser for up to 14 days), the count of EndpointRadar PC checks used without an account, a website you asked to save (kept in that tab until you sign in), MyPentest results that you chose to keep on your device, and your cookie choice. It remains available when you choose “Essential only.” Google Analytics loads only after
          you choose “Allow all” and uses first-party analytics cookies to help us understand visits to our public pages.
          When you click a priced subscription link, we count the product and displayed currency. This click does not indicate a purchase.
          We do not use Google Signals. Advertising cookies are described under Advertising below.
        </p>
        <p className="mt-3">
          Analytics excludes private checkout pages, the private MyPentest app, device lists, assessment targets, account details, form contents, URL query
          strings and fragments, with one exception: if you arrive through one of our own links on MyOSINT or MyRecon, we count
          which of the two sites and which link it was. Google processes analytics data as our service provider. See{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google’s privacy policy</a>.
          You can withdraw permission at any time through Cookie settings in the footer by choosing “Essential only.”
          This stops analytics, removes its cookies from this site and switches ads to non-personalized; it does not remove data already collected by Google.
        </p>
        <p className="mt-3">
          We no longer store a billing-period preference. Firebase Authentication, Razorpay and PayPal may use their own
          storage while you sign in or pay. Where a plan can be paid by card through PayPal, PayPal&apos;s script loads with the
          plan panel after you sign in; your card details go to PayPal, never to us. If you buy a one-time pass, this browser
          remembers the order number until the payment is confirmed.
        </p>
      </section>
      <section>
        <h2>Advertising</h2>
        <p className="mt-3">
          We show ads from Google AdSense on our free tool pages (such as PhishLens, Email Breach Check and the website
          security checks). We do not show ads on our homepage, pricing, product sign-in, payment, report or account pages,
          and we use no other ad network. Ads are labelled &ldquo;Advertisement&rdquo;.
        </p>
        <p className="mt-3">
          Google, as a third-party vendor, uses cookies and similar technology to serve ads on this site. Google&apos;s use
          of advertising cookies enables it and its partners to serve ads based on your visits to this and other websites.
          If you choose &ldquo;Allow all&rdquo; in Cookie settings, ads may be personalized. If you choose &ldquo;Essential
          only&rdquo;, we ask Google for non-personalized ads, which are based on the page you are viewing; Google may still
          use cookies to limit how often an ad is shown, measure ads and prevent fraud.
        </p>
        <p className="mt-3">
          Links you check in PhishLens, passwords and the email address you check are never put in the page address, so
          ad requests do not include them. The website security checks do show the domain you checked in the page address,
          so Google may receive that domain with an ad request on those pages. Learn{" "}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">how Google uses information from sites that use its services</a>.
          You can turn off personalized advertising in{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Google&apos;s Ad Settings</a>,
          or opt out of some third-party vendors at{" "}
          <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">aboutads.info</a>.
        </p>
      </section>
      <section>
        <h2>Client data during engagements</h2>
        <p className="mt-3">
          Data accessed during security testing is treated as strictly confidential, handled
          under the terms of our engagement agreement and NDA, stored encrypted, and securely
          destroyed after the retention period agreed in your contract.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p className="mt-3">
          Questions about this policy, or want your data deleted? Email{" "}
          <a href="mailto:aryan@bugsnaps.in" className="text-accent hover:underline">
            aryan@bugsnaps.in
          </a>
          .
        </p>
      </section>
    </LegalPage>
  );
}
