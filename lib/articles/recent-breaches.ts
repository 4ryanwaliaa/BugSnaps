import type { Post } from "@/lib/blog";

export const recentBreachPosts: Post[] = [
  {
    slug: "binance-crypto-hack-october-2026-explained",
    title: "Binance Hack 2026: EIP-7702 Wallet Explained",
    description:
      "How did the October 2026 Binance hack happen? Follow the reported Ethereum hot wallet attack, EIP-7702 delegation, and frozen funds in plain English.",
    published: "2026-10-30",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 21,
    keywords: [
      "Binance hack October 2026",
      "EIP-7702 wallet delegation",
      "Binance 14 hot wallet attack",
      "EIP-7702 authorization security",
      "largest crypto heist 2026",
      "hot wallet signing compromise",
    ],
    breachSummary: {
      incident: "October 2026 Binance Hot Wallet & EIP-7702 Delegation Incident",
      whatHappened:
        "On October 29, 2026, attackers drained approximately $6.3 billion (estimated at $6.43 billion by Elliptic) across multiple blockchains from Binance hot wallets, including the Binance 14 wallet on Ethereum via a signed EIP-7702 code delegation.",
      whyItHappened:
        "Initial findings pointed to a compromised employee laptop and additional entry points that allowed attackers to obtain valid signed authorizations—submitting 50 EIP-7702 authorizations across nonces until one matched—pointing the hot wallet to attacker-controlled contract code without a confirmed private-key leak.",
      affected: "Binance multi-chain hot wallets (including Ethereum Binance 14); exchange user reimbursement pledged via SAFU and company funds",
      dateOrWindow: "October 29–31, 2026 (initial incident and containment updates)",
    },
    body: [
      {
        type: "p",
        text: "On October 29, 2026, attackers moved cryptocurrency out of Binance wallets in a major security incident that made every on-call engineer on Crypto Twitter reach for a second espresso. Binance estimates that approximately $6.3 billion in assets was affected, while blockchain analytics firm Elliptic estimates the outflow at roughly $6.43 billion across multiple chains. Because investigations move in stages—and initial blockchain telemetry always looks messier than a polished postmortem—this walkthrough tracks the public facts reported through October 31, 2026, alongside the Ethereum EIP-7702 mechanics that turned a hot wallet into a remote-controlled vault.",
      },
      {
        type: "p",
        text: "If you saw headlines screaming about a stolen master key or a magic virus hidden inside a transfer, take a breath. Real-world exchange heists are rarely that cinematic and usually far stranger. Here, the reported Ethereum mechanism didn't require cracking ECDSA math or slipping malware inside an incoming token drop. Instead, it abused a legitimate Ethereum protocol feature designed to give ordinary wallets smart-account superpowers.",
      },
      { type: "h2", text: "What happened during the October 29 outflow" },
      {
        type: "p",
        text: "Let's separate the big dollar figure from the panic it triggers. Elliptic estimates that about $6.43 billion in cryptoassets left Binance wallets across multiple blockchains, while Binance's own estimate sits around $6.3 billion. Elliptic describes the event as the largest crypto theft on record. Those numbers measure the value of assets transferred out of exchange-controlled addresses—not a tally of individual user accounts cracked open one password at a time.",
      },
      {
        type: "p",
        text: "Think of an exchange like a massive commercial bank branch. Your individual checking balance lives in the bank's internal ledger, whereas the physical cash inside the armored truck belongs to the bank's operational pools. On a blockchain, exchanges separate those pools into cold wallets (kept offline in air-gapped or hardware-quorum custody for long-term reserves) and hot wallets (connected to automated signing infrastructure so user withdrawals clear in seconds rather than days).",
      },
      {
        type: "p",
        text: "In this incident, investigators observed rapid outflows leaving Binance hot wallets. That distinction matters enormously if you hold funds on the exchange: a hot-wallet breach shows that attackers hijacked the exchange's transfer machinery, which does not automatically mean someone logged into your personal email or guessed your authenticator code.",
      },
      { type: "h3", text: "Cold storage vs. hot wallet operational risk" },
      {
        type: "p",
        text: "Engineers love automating repetitive work until an automated system signs a bad transaction at wire speed. Hot wallets exist because modern traders refuse to wait six hours for three executives to walk into separate vaults with hardware tokens. To keep deposits and withdrawals moving 24/7, exchanges wire up policy engines, threshold signing schemes, and microservice pipelines that sign transactions programmatically.",
      },
      {
        type: "p",
        text: "That speed comes with an uncomfortable trade-off. Every layer sitting between an employee's workstation and the signing service—VPN gateways, CI/CD runners, internal orchestration APIs, approval queues—becomes part of the trust perimeter. Once an attacker stands inside that perimeter, they don't need to steal raw key material off a sticky note if they can convince the legitimate signing pipeline to sign one carefully crafted payload.",
      },
      {
        type: "table",
        caption: "Key incident figures and attributions reported through October 31, 2026",
        head: ["Dimension", "Reported Figure or Finding", "Attribution / Source", "What It Does Not Establish"],
        rows: [
          ["Estimated stolen value", "Approximately $6.3 billion", "Binance public incident updates", "Number of individual customer accounts entered"],
          ["On-chain outflow estimate", "Roughly $6.43 billion across chains", "Elliptic blockchain analysis", "Net unrecoverable loss after freezes"],
          ["Assets frozen", "Roughly $3 billion", "Binance second update (Oct 30)", "Confirmed recovery or final user return"],
          ["Reimbursement reserve", "More than $6.34 billion (including $5B in affected tokens)", "Binance SAFU & company funds pledge", "Independent audit of completed payouts"],
          ["Ethereum delegation attempt", "50 signed EIP-7702 authorizations submitted; 1 nonce matched", "Bitquery on-chain investigation", "How the attacker obtained the valid signatures"],
          ["Suspected threat actor", "North Korea-linked actors assessed likely", "Elliptic analysis", "Formal government attribution as of Oct 31"],
        ],
      },
      { type: "h2", text: "How the multi-stage compromise unfolded" },
      {
        type: "p",
        text: "In its initial public update, Binance said the intrusion appeared to begin with a compromised employee laptop. Follow-up investigation updates made clear that the laptop wasn't the whole story. Binance described uncovering additional points of breach and explicitly noted that the operation was a multi-stage attack that could not have been pulled off from a single machine.",
      },
      {
        type: "p",
        text: "That phrasing should sound painfully familiar to anyone who has ever read a cloud postmortem. A lone developer laptop rarely holds direct, unrestricted access to a $6 billion hot wallet. More often, a phished or trojanized endpoint gives an intruder an initial foothold—a session cookie, an SSH agent, an internal SSO token, or access to an administrative jump host—from which they pivot sideways over days or weeks, mapping how transaction requests are assembled and signed.",
      },
      {
        type: "p",
        text: "Curiously, Binance also reported finding no evidence that wallet private keys were leaked. That detail threw a lot of observers for a loop. How can someone drain billions from a wallet without stealing its private key? Ask any backend architect: if your API server signs requests using an HSM or a multi-party computation (MPC) cluster, an attacker who compromises the service calling `sign()` can still authorize catastrophic transfers without ever extracting the underlying cryptographic secret bytes.",
      },
      {
        type: "quote",
        text: "A valid signature proves that a permission was signed for that wallet; it does not explain how the attacker got it or prove that the wallet owner intended the action.",
        attribution: "BugSnaps technical review of the EIP-7702 authorization gap",
      },
      { type: "h3", text: "Why private key absence doesn't mean safety" },
      {
        type: "p",
        text: "Security teams sometimes treat 'no private keys leaked' as a comforting blanket, like announcing nobody stole the bank vault's master blueprint while the vault door is hanging off its hinges. In modern custody stacks, private keys often live split across HSM shards or MPC nodes that refuse to export raw key material by design. That protects against disk theft, sure. Yet the custody API still has to trust *something* upstream to tell it what payload to sign.",
      },
      {
        type: "p",
        text: "If an attacker manipulates the unsigned transaction builder, injects a malicious authorization tuple into a batch signing queue, or hijacks an internal operator workflow that approves non-standard transaction types, the HSM happily signs whatever valid cryptographic digest arrives at its interface. Garbage in, valid signature out.",
      },
      { type: "h2", text: "How EIP-7702 changed the rules for Ethereum hot wallets" },
      {
        type: "p",
        text: "To understand why Bitquery's on-chain discovery turned heads across the Ethereum engineering community, we need a quick refresher on how Ethereum accounts normally behave. Historically, Ethereum split accounts into two rigid buckets: Externally Owned Accounts (EOAs), controlled by a private key with zero embedded code, and Smart Contracts, which hold code that runs when called.",
      },
      {
        type: "p",
        text: "An EOA like the Binance 14 hot wallet could send ETH or call a token contract, but nobody else could call the Binance 14 address and force it to run arbitrary smart-contract logic—because an EOA didn't have code. That simple mental model held for nearly a decade, right up until Ethereum introduced EIP-7702 (shipped as part of the Pectra upgrade) to bridge EOAs and smart accounts.",
      },
      {
        type: "p",
        text: "EIP-7702 introduces a new transaction type (`0x04`, Set Code transaction) carrying an `authorization_list`. Each item in that list is a signed tuple: `[chain_id, address, nonce, y_parity, r, s]`. When Ethereum processes a valid authorization signed by an EOA, it writes a special delegation designator—literally the 23-byte marker `0xef0100 || address`—into that EOA's code slot.",
      },
      {
        type: "p",
        text: "Notice what isn't inside that signed authorization: there is no bytecode blob attached. The signed permission simply names an existing smart contract address already sitting on Ethereum. From that block onward, whenever anyone calls the delegated EOA, the Ethereum Virtual Machine (EVM) loads the bytecode from the delegated contract address and executes it *inside the EOA's own context and authority*—meaning `msg.sender` and `address(this)` act with full power over the EOA's ETH and token approvals.",
      },
      { type: "h3", text: "Inside Bitquery's 50-nonce authorization finding" },
      {
        type: "p",
        text: "Bitquery's on-chain forensics on the Ethereum side of the heist revealed a striking clue: the attacker submitted 50 signed EIP-7702 authorizations targeting the Binance 14 hot wallet, each stamped with a different transaction nonce, and one of them matched the wallet's current state.",
      },
      {
        type: "p",
        text: "Why 50 nonces? Think like someone racing a busy exchange hot wallet. Binance 14 processes transactions constantly, which means its account `nonce` ticks upward every few seconds like an odometer on a highway taxi. If you somehow coaxed or tricked an internal signing pipeline into signing authorizations ahead of time—or captured signatures during a brief compromise window—you can't easily guess which exact nonce will be live when your broadcast transaction lands in a block. Spraying 50 sequential nonces inside the authorization list is a blunt, pragmatic way to guarantee that at least one tuple matches the wallet's active nonce when the block builds.",
      },
      {
        type: "p",
        text: "Once that single matching authorization settled on-chain, the Binance 14 EOA silently pointed to attacker-controlled contract code already deployed on Ethereum. Then came the second punch: follow-up calls sent to Binance 14 invoked that delegated contract code, sweeping ETH and ERC-20 tokens outward under the wallet's own authority.",
      },
      { type: "h3", text: "Why pausing withdrawals didn't stop the delegation" },
      {
        type: "p",
        text: "Here is the detail that gave exchange SREs chills. Normally, when a centralized exchange detects suspicious outflows, the incident commander slams the big red button: freeze the withdrawal API, shut down the signing microservices, and sever internal network routes. On a traditional EOA, shutting off your own signers freezes everything immediately because nobody can move coins without another signature from your offline/isolated signer.",
      },
      {
        type: "p",
        text: "EIP-7702 flips that emergency assumption upside down. Once the `0xef0100 || attacker_contract` delegation indicator lives on Ethereum's world state, **the attacker no longer needs Binance's signing servers**. Anyone—including an attacker sending transactions from a brand-new burner EOA—can send a call to the delegated Binance 14 address, trigger the attacker's fallback or sweep function, and move assets sitting in (or arriving at!) that address until the delegation itself is overwritten or cleared on-chain.",
      },
      {
        type: "p",
        text: "Bitquery notes that Binance eventually revoked the malicious delegation on-chain by submitting a fresh EIP-7702 authorization clearing the pointer (delegating to the zero address `0x0000...0000` resets an EOA back to normal behavior). Clearing the delegation stops future delegated execution cold, though as every blockchain engineer knows, revoking permission after a transfer settles doesn't rewind blocks already mined.",
      },
      {
        type: "p",
        text: "Let's walk through how a Type `0x04` transaction actually looks at the wire level, because seeing the fields makes it obvious why traditional custody controls missed it. An ordinary Ethereum transfer carries a recipient, an ETH amount, and optional calldata. By contrast, an EIP-7702 transaction carries a standard payload *plus* an `authorization_list` array. Even a completely unrelated sender—say, an attacker paying gas from a freshly funded burner wallet—can wrap someone else's signed authorization tuple inside that list.",
      },
      {
        type: "p",
        text: "When the EVM executes that block, it validates `ecrecover` on each authorization tuple against the signer's address, checks that `chain_id` matches the network (or equals zero), and verifies that the tuple's `nonce` equals the target EOA's current nonce. If everything matches, the client writes `0xef0100` followed by the 20-byte contract address directly into the EOA's code field and bumps the EOA's nonce by one. Notice there's no loud event emitted inside a token contract saying 'hey, a human just handed over root control.' The account quietly acquires smart-contract behavior at the state-trie level.",
      },
      {
        type: "h3",
        text: "Tracing how attackers swept assets after delegation",
      },
      {
        type: "p",
        text: "Once the delegation marker sits on the EOA, any subsequent transaction calling the EOA invokes the delegated contract's bytecode using `DELEGATECALL`-style state rules. That means every `msg.sender` check inside ERC-20 token contracts like USDT, USDC, or wrapped ETH sees the Binance 14 wallet itself making the `transfer()` call. To the token contract, nothing looks fraudulent at all—the legitimate hot wallet is simply calling `transfer(attackerAddress, balance)`.",
      },
      {
        type: "p",
        text: "Worse yet, automated sweeper contracts written for EIP-7702 compromises are notoriously opportunistic. If a user or partner deposit lands in the delegated hot wallet *after* the initial drain—before the exchange catches up and clears the delegation—anyone monitoring the mempool can call the sweep function again in the very next block. That explains why custody teams rushing to clear a compromised EIP-7702 delegation face a genuine race condition on-chain: you have to broadcast a replacement authorization with a clean nonce while competing against automated bots watching the exact same address.",
      },
      {
        type: "table",
        caption: "EIP-7702 mechanics compared with classic ERC-20 approvals",
        head: ["Property", "Traditional ERC-20 Approval", "EIP-7702 Signed Delegation"],
        rows: [
          ["Scope of control", "Limited to one token contract and allowance cap", "Delegates full EOA execution context across ETH and all tokens"],
          ["Payload stored on-chain", "Mapping entry inside a single token contract", "23-byte `0xef0100 || address` code pointer on the EOA itself"],
          ["Who can broadcast it?", "Only the EOA in a normal transaction", "Any relayer or third party holding the signed tuple"],
          ["Cross-chain risk", "Always scoped to one deployment/chain", "`chain_id = 0` makes a signature replayable across EVM chains"],
          ["Effect of pausing exchange API", "Exchange stops signing new transfers", "Delegated contract remains callable on-chain until revoked"],
        ],
      },
      { type: "h2", text: "Other EIP-7702 footguns every Web3 defender should watch" },
      {
        type: "p",
        text: "The Binance incident put EIP-7702 under an unforgiving spotlight, yet Ethereum researchers had been flagging sharp edges around the standard well before October 2026. If your team builds wallet tooling, custody pipelines, or DeFi frontends, four design hazards deserve permanent space on your threat model.",
      },
      {
        type: "ul",
        items: [
          "Wildcard chain IDs (`chain_id = 0`): EIP-7702 allows signing an authorization with `chain_id` set to zero so smart-account upgrades work identically across rollups. If a signer accidentally approves a `chain_id = 0` payload—or an attacker crafts one—that single signature can be replayed on every EVM chain where the wallet holds balances and shares the same nonce.",
          "Blind signing and UX opacity: Hardware wallets and browser extensions spent years teaching users to read 'Send 1.5 ETH to 0xabc...' prompts. Parsing a raw Type `0x04` authorization tuple requires showing users not just a contract address, but what that contract's bytecode actually does when attached to their account.",
          "Storage collisions on re-delegation: Because a delegated EOA keeps its own persistent storage slots, switching an EOA from Implementation A to Implementation B can leave stale state in slots that B interprets as owner addresses or security flags unless contracts follow strict namespaced storage (like ERC-7201).",
          "Unbound initialization races: If a delegated smart-account contract expects a separate `initialize(owner)` call after delegation, a mempool bot can front-run that transaction and claim ownership of the victim's EOA before the legitimate user's second transaction confirms.",
        ],
      },
      {
        type: "p",
        text: "Notice a common theme? None of these problems come from broken cryptography. Every single one comes from authorization semantics outpacing human review and legacy policy engines. If your custody engine checks 'is the destination on our whitelist?' for normal transfers (`type 0x02`) but lacks strict policy denial for `type 0x04` `authorization_list` payloads, an attacker only needs one blind spot to rewrite what your hot wallet *is*.",
      },
      {
        type: "p",
        text: "Picture a hypothetical Friday afternoon at a mid-sized fintech custody desk. Security engineers spent six months hardening ERC-20 withdrawal limits, multi-approver Slack bots, and cold-storage rebalancing rules. Nobody updated the transaction serializer to reject EIP-7702 tuples because 'we only use standard EOAs.' Then a new Ethereum hard fork ships, the upstream signing library silently gains Type `0x04` support, and suddenly a single compromised internal microservice can ask the HSM to sign a 32-byte digest whose magic domain prefix (`0x05` for EIP-7702 authorization hashes) never gets parsed by the compliance filter. That gap between protocol upgrades and internal policy engines is where catastrophic surprises breed.",
      },
      {
        type: "h3",
        text: "How custody engineers audit EIP-7702 readiness",
      },
      {
        type: "p",
        text: "If you manage hot wallets or custodial signers today, checking EIP-7702 readiness takes far less guesswork than you might expect. Every EIP-7702 authorization signature hashes a deterministic RLP message prefixed with the `MAGIC` byte `0x05`: `keccak256(0x05 || rlp([chain_id, address, nonce]))`. That domain-separation byte exists specifically so a transaction signer can tell an EIP-7702 delegation apart from an ordinary transaction (`0x02`) or an EIP-712 typed-data message (`0x1901`).",
      },
      {
        type: "p",
        text: "When your HSM, MPC coordinator, or policy-signing enclave receives a signing request, it shouldn't just sign an opaque 32-byte hash handed over by an application container. The signer itself should inspect the raw preimage bytes, reject `0x05` domain prefixes outright for hot wallets that have no business delegating code, and verify `eth_getCode(walletAddress)` continuously from independent full nodes. If an EOA that is supposed to return `0x` suddenly returns `0xef0100...`, your pager shouldn't wait for a customer support ticket to ring.",
      },
      { type: "h2", text: "Multi-chain scope and attribution" },
      {
        type: "p",
        text: "While EIP-7702 explains the Ethereum-side mechanism for Binance 14, it doesn't explain every dollar moved on October 29. Both Binance's updates and Elliptic's multi-chain tracking note outflows across multiple blockchains, not Ethereum alone. Different chains have completely different transaction formats and signing rules—Bitcoin, TRON, Solana, and EVM networks don't share EIP-7702—which reinforces Binance's assessment of a broader compromise inside its signing or operational infrastructure rather than a lone Ethereum smart-contract bug.",
      },
      {
        type: "p",
        text: "On the attribution front, Elliptic assessed that North Korea-linked threat actors were likely responsible, citing on-chain forensic patterns and overlaps with prior suspected campaigns. At the time of the October 31 snapshot, Elliptic explicitly noted that no government had formally confirmed attribution, and Binance itself had not named an individual or group. Treating an early analytics assessment as 'likely' rather than 'court-verified certainty' keeps your threat intelligence honest—especially in the messy first 48 hours after an unprecedented heist, when copycat rumors outrun verified chain traces.",
      },
      { type: "h2", text: "Frozen funds, SAFU pledges, and recovery reality" },
      {
        type: "p",
        text: "Reading post-breach press releases requires a sharp pair of semantic scissors. In its second major update on October 30, Binance reported that compromised infrastructure had been contained, affected authorizations were revoked, and roughly $3 billion had been frozen while it coordinated with token issuers, partner exchanges, and law enforcement to trace remaining outflows.",
      },
      {
        type: "p",
        text: "Here is the catch every reader needs to keep straight: **frozen does not mean recovered**. When stablecoin issuers like Tether or Circle blacklist an address, or when a partner platform freezes deposited funds, those tokens stop moving on-chain. Actually clawing them back, reissuing burned balances, or resolving jurisdictional legal holds can take months or years—and decentralized assets like native ETH or bridged BTC can't be centrally frozen by an issuer at all, which is why threat actors immediately race them through cross-chain bridges and decentralized swaps.",
      },
      {
        type: "p",
        text: "Separately, Binance stated that user losses would be covered in full through its Secure Asset Fund for Users (SAFU) and corporate reserves, reporting over $6.34 billion set aside (including $5 billion in affected tokens). That is a clear stated commitment from the exchange, though as of the October 31 public updates—while withdrawals remained suspended—there was not yet independent verification confirming every affected customer balance had been made whole and unlocked.",
      },
      { type: "h2", text: "What engineering and security teams should learn from this" },
      {
        type: "p",
        text: "Even if your organization doesn't run a multi-billion-dollar crypto exchange, the Binance incident holds three blunt lessons for any team managing sensitive APIs, cloud signing keys, or high-privilege workflows.",
      },
      {
        type: "ol",
        items: [
          "Separate endpoint compromise from privilege escalation: Assume developer and operator laptops will eventually encounter credential-stealing malware or sophisticated social engineering. Build custody and production deployment gates that require independent hardware-backed verification of *exactly what is being signed*—not blind approvals of opaque hashes.",
          "Explicitly restrict transaction types in custody policy engines: When blockchains ship new transaction envelopes like EIP-7702 (`0x04`), legacy allowlists that only inspect `to` and `value` fail open. Explicitly deny `authorization_list` signing on hot wallets unless a specific smart-account upgrade is intentionally planned and verified.",
          "Assume on-chain state persists outside your kill switch: Flipping a maintenance switch in your web backend doesn't cancel permissions already committed to an external ledger, cloud IAM policy, or OAuth refresh token. Pair application shutdowns with immediate external revocation checks.",
          "Monitor nonces and unexpected contract code changes on EOA addresses: Treat any code change on a hot-wallet EOA (or unexpected IAM policy attachment in AWS) as a Sev-0 page, not an informational metric.",
        ],
      },
      { type: "h2", text: "Practical steps if you hold a Binance account" },
      {
        type: "p",
        text: "Major breaches trigger an instant second wave of harm: phishing kits, fake customer support bots, and 'guaranteed recovery specialist' DMs. Attackers know users are anxious and checking updates on their phones at midnight. Protect your account using boring, verifiable habits rather than urgent links.",
      },
      {
        type: "ol",
        items: [
          "Visit Binance strictly by typing its official domain yourself or opening its verified mobile app. Read official incident notices and check withdrawal status there instead of clicking links in emails, X replies, or Telegram groups.",
          "Treat every unsolicited 'recovery agent,' 'emergency verification portal,' or 'claim reimbursement' message as hostile. Never hand over your password, MFA codes, API secrets, or wallet recovery phrase to anyone.",
          "Audit your account hygiene once you're safely logged in: rotate any reused password, verify hardware or authenticator-app MFA is enabled, terminate unknown active sessions, and delete stale or unrecognized API keys.",
          "If you decide to move funds to self-custody once withdrawals operate normally, keep your seed phrase strictly offline, verify destination addresses character by character, and inspect signing prompts carefully—especially on wallets supporting EIP-7702 smart-account delegations.",
        ],
      },
      {
        type: "callout",
        text: "Public investigations evolve rapidly after multi-billion-dollar incidents. Follow Binance's official announcements and independent blockchain analysts like Bitquery and Elliptic, and reject anyone promising guaranteed fund recovery or demanding upfront fees to unlock an account.",
      },
    ],
    related: [
      { label: "Bitquery: Ethereum delegation and the transfer sequence", href: "https://bitquery.io/investigations/binance-hack" },
      { label: "Ethereum EIP-7702: how signed code delegation works", href: "https://eips.ethereum.org/EIPS/eip-7702" },
      { label: "Binance security incident update #2, October 30", href: "https://www.binance.com/en/support/announcement/detail/d3306d9dca5243548c813b605e1d1751" },
      { label: "Binance incident update, October 30", href: "https://www.binance.com/en/square/post/10-30-2026-binance-update-attack-began-with-a-compromised-laptop-and-spread-through-additional-entry-points-with-no-evidence-of-private-key-leaks-382820205797214" },
      { label: "Binance: initial security incident update", href: "https://www.binance.com/en/square/post/382724543277754" },
      { label: "Elliptic: blockchain analysis and attribution assessment", href: "https://www.elliptic.co/insights/binance-largest-hack-in-history/" },
      { label: "Recent breaches: So-net, Quest Diagnostics and LiteLLM", href: "/blog/recent-data-breaches-october-2026" },
    ],
  },
  {
    slug: "recent-data-breaches-october-2026",
    title: "October 2026 Breaches: Binance, So-net & More",
    description:
      "Understand the October 2026 Binance, So-net, Quest Diagnostics and LiteLLM incidents, what information is known and how affected users can respond.",
    published: "2026-10-30",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "October 2026 data breaches",
      "So-net data breach 2026",
      "Quest Diagnostics Quanum breach",
      "LiteLLM 1.107.0 supply chain attack",
      "Binance October 2026 incident",
      "PyPI startup hook malware",
    ],
    breachSummary: {
      incident: "October 2026 Major Breaches: Binance, So-net, Quest Diagnostics, and LiteLLM",
      whatHappened:
        "Four distinct October 2026 security incidents impacted crypto exchange wallets (Binance ~$6.3B), ISP membership databases (So-net & plala ~2.58M records plus 54,401 email logins), healthcare lab portals (Quest Diagnostics Quanum LSM), and Python AI software supply chains (malicious LiteLLM 1.107.0).",
      whyItHappened:
        "Each incident stemmed from a different failure mode: multi-stage endpoint/signing compromise and EIP-7702 delegation at Binance, unauthorized database access at Sony Network Communications, unauthorized portal access at Quest Diagnostics, and stolen GitHub CLI OAuth tokens targeting a lookalike fork in LiteLLM's release pipeline.",
      affected: "Binance hot wallets; So-net & plala subscribers; Quest Diagnostics Quanum LSM users; Python/Docker teams pulling litellm 1.107.0",
      dateOrWindow: "October 19–30, 2026",
    },
    body: [
      {
        type: "p",
        text: "Late October 2026 felt like somebody accidentally turned the security-news firehose up to eleven. Within ten days, incident teams were juggling a record-shattering cryptocurrency heist at Binance, a multi-million-record ISP leak at Sony Network Communications' So-net service, unauthorized access inside Quest Diagnostics' lab ordering portal, and a sneaky Python supply-chain worm inside LiteLLM `1.107.0`. Grouping them in one roundup helps because each incident hits a completely different layer of risk—from blockchain signing pipelines to healthcare portals to your laptop's `site-packages` folder.",
      },
      {
        type: "p",
        text: "Before you change forty passwords in a blind panic, notice one crucial rule of incident triage: not all breaches expose the same things, and big headline numbers rarely mean everyone lost everything. Let's walk through what each organization actually confirmed, why each failure happened, and what concrete action makes sense depending on whether you're a customer, a patient, or a developer running `pip install` at 2 a.m.",
      },
      {
        type: "table",
        caption: "Side-by-side comparison of the four October 2026 security incidents",
        head: ["Incident", "Window", "Confirmed Vector / Cause", "Exposed Scope", "Immediate Priority"],
        rows: [
          ["Binance hot wallets", "Oct 29, 2026", "Compromised employee laptop, additional entry points, EIP-7702 delegation", "~$6.3B estimated assets moved (~$3B frozen)", "Use official app only; ignore fake recovery DMs"],
          ["So-net / plala (Sony Network Comm.)", "Oct 19–23, 2026", "Unauthorized external access to membership database", "2,141,986 So-net + 443,495 plala records; 54,401 email logins", "Reset affected mail/reused passwords; spot phishing"],
          ["Quest Diagnostics (Quanum LSM)", "Oct 21–22, 2026", "Unauthorized access to Quanum Lab Services Manager portal", "Certain patient records (count under investigation)", "Watch for official notices; verify medical/billing requests"],
          ["LiteLLM v1.107.0", "Oct 21, 2026", "Stolen GitHub CLI OAuth tokens + lookalike fork release pipeline", "PyPI wheel & container images live ~2 hrs with `.pth` malware", "Assume infected hosts compromised; rotate all secrets"],
        ],
      },
      { type: "h2", text: "Binance: cryptoassets drained through compromised signing and EIP-7702" },
      {
        type: "p",
        text: "On October 29, attackers drained roughly $6.3 billion in cryptoassets (estimated at $6.43 billion by Elliptic) from Binance hot wallets across multiple blockchains. Binance's initial updates pointed to a compromised employee laptop alongside additional breach entry points—describing a coordinated, multi-stage intrusion rather than a single infected machine—while noting it had found no evidence of leaked wallet private keys.",
      },
      {
        type: "p",
        text: "How did Ethereum funds keep moving without leaked raw keys? On-chain investigators at Bitquery traced an EIP-7702 delegation transaction affecting the Binance 14 hot wallet. The attackers submitted 50 signed authorizations across different wallet transaction nonces until one matched, delegating the hot wallet's execution context to attacker-controlled smart-contract code already sitting on Ethereum. That allowed external calls to sweep ETH and tokens even while exchange withdrawal interfaces were paused, until Binance revoked the delegation on-chain.",
      },
      { type: "h3", text: "What Binance users need to watch next" },
      {
        type: "p",
        text: "Binance reported freezing roughly $3 billion of the stolen assets with partner support and pledged to cover user losses in full via its Secure Asset Fund for Users (SAFU) and over $6.34 billion in reserved corporate funds. Still, a funding pledge is not the same thing as completed payouts, and every high-profile exchange incident spawns thousands of impersonation accounts.",
      },
      {
        type: "p",
        text: "If you hold a Binance account, open the verified mobile app or type the exchange address directly into your browser. Review active sessions, MFA configuration, and API keys, and treat any direct message claiming 'expedited SAFU verification' as a phishing attempt. Our dedicated walkthrough on the Binance October 2026 EIP-7702 incident covers the full on-chain timeline and mechanics.",
      },
      { type: "h2", text: "So-net and plala: 2.58 million Japanese ISP records exposed" },
      {
        type: "p",
        text: "While crypto headlines dominated English tech feeds, Sony Network Communications disclosed a massive subscriber breach in Japan. According to its October 27 notice (updated October 29), unauthorized external access hit the So-net membership database on October 19, 2026, before engineers spotted the intrusion on October 23 and took affected servers offline.",
      },
      {
        type: "p",
        text: "The numbers split cleanly into two distinct buckets, and mixing them up causes unnecessary confusion:",
      },
      {
        type: "ul",
        items: [
          "Membership database records: 2,141,986 So-net records (roughly 1.87 million current members and over 272,000 former members who cancelled since March 2026) plus 443,495 plala S-course records—totaling 2,585,481 records containing names, telephone numbers, email addresses, user IDs, dates of birth, gender, and connection IDs. Sony reported these general membership records did not include login passwords or credit card numbers.",
          "Targeted email and financial records: Separately, investigators confirmed that 54,401 email addresses along with active mailbox passwords for specific supplementary email services (including Mail Service (G), A-Box, So-net VAIO Mail, and PostPet) were exposed, alongside 16 bank account records and password-reset notification records.",
        ],
      },
      { type: "h3", text: "Why membership leaks still fuel devastating phishing" },
      {
        type: "p",
        text: "When a company tells customers 'credit cards and main login passwords weren't in the primary table,' people tend to shrug and close the browser tab. Don't shrug too fast. Attackers love datasets containing real full names, dates of birth, phone numbers, and ISP user IDs because those exact details turn generic spam into hyper-believable smishing and voice phishing.",
      },
      {
        type: "p",
        text: "Suppose you receive an SMS or phone call quoting your real So-net ID, phone number, and date of birth, warning that your fiber line will disconnect unless you re-enter payment details. Without realizing your profile metadata leaked in October, you're far more likely to trust the caller. Sony force-reset the 54,401 compromised mailbox passwords on October 27; anyone who reused an exposed So-net email password on shopping, banking, or cloud accounts should change those reused credentials immediately.",
      },
      {
        type: "h3",
        text: "Legacy mail silos and the forgotten-service problem",
      },
      {
        type: "p",
        text: "Look closely at the names of those supplementary mail services that lost active passwords: Mail Service (G), A-Box, So-net VAIO Mail, and PostPet. Every long-running ISP or telecom company carries decades of legacy products—beloved brands from the late 1990s or 2000s that still have loyal long-term subscribers and old integration bridges running quietly in the background. Modern single sign-on portals get pen-tested and rotated every quarter, while legacy POP3/IMAP mail connectors often sit on older authentication tables.",
      },
      {
        type: "p",
        text: "For security architects, there's an uncomfortable mirror here. When did your team last inventory every subsidiary login portal, legacy mail relay, or retired brand alias still tied to production identity databases? Even if only 2% of your customer base touches an older product tier, attackers don't grade on a curve—they happily exfiltrate the weakest table reachable from the network.",
      },
      {
        type: "p",
        text: "If you or family members used a So-net or plala connection in Japan—even if you cancelled a subscription after March 2026, since more than 272,000 former members were included in the disclosed database—check Sony Network Communications' official notice (`20261027_0001.html`), treat unsolicited NTT Docomo or fiber-billing calls with extra skepticism, and verify whether any legacy mail address still serves as a password-recovery inbox for banking or social accounts.",
      },
      { type: "h2", text: "Quest Diagnostics: unauthorized access inside Quanum Lab Services Manager" },
      {
        type: "p",
        text: "On October 21, 2026, Quest Diagnostics detected unauthorized access inside its cloud-based Quanum Lab Services Manager (LSM) portal—software clinics and physicians use to submit lab orders and view diagnostic results—and disclosed the incident in an SEC Form 8-K filing on October 22. As a precaution, Quest temporarily paused Quanum LSM along with related tools like Essential Insights and LabHQ while external responders and law enforcement investigated, restoring the platform by October 26.",
      },
      {
        type: "p",
        text: "Quest confirmed it believed certain patient records containing personal and protected health information (PHI) were accessed inside Quanum LSM, though core laboratory testing and direct hospital EMR/LIS interfaces kept running normally. Just as important: Quest had not yet confirmed an exact count of affected patients in those initial October disclosures.",
      },
      { type: "h3", text: "Beware the stale 2019 headline number" },
      {
        type: "p",
        text: "Here is a classic media trap we saw repeatedly in late October: several aggregators grabbed a big, scary figure—11.9 million affected Quest Diagnostics patients—and pasted it right next to the 2026 Quanum news. That 11.9 million figure belongs to a completely separate 2019 billing-collector breach (AMCA), not a confirmed tally for the October 2026 Quanum LSM incident.",
      },
      {
        type: "p",
        text: "That doesn't shrink the risk for patients whose records were actually touched. Healthcare breaches carry a long tail because medical identifiers, insurance numbers, and birthdates can't simply be 'rotated' like an API key. If you use Quest services, watch for official written notifications directly from Quest or your healthcare provider, scrutinize unexpected medical bills or insurance explanations of benefits, and verify any phone call asking for insurance numbers or payment cards by calling the clinic's published phone number yourself.",
      },
      {
        type: "h3",
        text: "Why cloud provider portals stay prime targets in healthcare",
      },
      {
        type: "p",
        text: "Notice an architectural detail in Quest's response that explains how modern healthcare networks segment risk. Direct Electronic Medical Record (EMR) and Laboratory Information System (LIS) links running between hospitals and Quest labs stayed online without disruption, while web portals like Quanum Lab Services Manager, Essential Insights, and LabHQ were temporarily paused during containment.",
      },
      {
        type: "p",
        text: "Web portals built for thousands of distributed clinics, physicians, and medical staff face an inherently messy access-control problem. Clinics turn over staff constantly, share local workstation logins, and rely on third-party practice managers. When an attacker compromises credentials or exploits an access flaw in a multi-tenant web portal, they reach cross-clinic order and result views that dedicated hospital HL7 pipes never expose to the open internet. Locking down those portals requires strict MFA enforcement, session anomaly alerts, and scoped tenant authorization at every API endpoint—not just a login wall at the front door.",
      },
      { type: "h2", text: "LiteLLM 1.107.0: a two-hour PyPI supply-chain trap that ran at Python startup" },
      {
        type: "p",
        text: "Ask any DevSecOps engineer which of these four October stories made them sweat the hardest at their desk, and nine out of ten will point straight at LiteLLM `1.107.0`. On October 21, 2026, attackers compromised LiteLLM's release pipeline and pushed a trojanized `litellm==1.107.0` package to PyPI along with poisoned official container images on Docker Hub and GitHub Container Registry.",
      },
      {
        type: "p",
        text: "Wait—didn't LiteLLM already survive a supply-chain scare back in March 2026 (versions `1.82.7` and `1.82.8`)? Yep, and the October sequel showed just how fast CI/CD attackers adapt. According to LiteLLM's post-incident attack-chain report and Microsoft Threat Intelligence's technical breakdown, threat actors didn't break PyPI's cryptography or crack a maintainer's hardware token. Instead, they stole GitHub CLI OAuth tokens from multiple engineer accounts and used them to trigger an unauthorized workflow against a lookalike malicious repository fork named `Berri-AI/litellm`—slipping a tiny hyphen inside the real `BerriAI/litellm` organization name.",
      },
      {
        type: "quote",
        text: "Because Python automatically executes .pth startup files whenever the interpreter boots, you didn't even have to import litellm to trigger the credential stealer.",
        attribution: "Summary of Microsoft & LiteLLM October 2026 attack-chain findings",
      },
      { type: "h3", text: "How Python `.pth` hooks turned every container command into malware execution" },
      {
        type: "p",
        text: "Most developers assume a malicious Python package sits dormant until your code runs `import litellm`. That comforting assumption has been broken for years thanks to a little-known Python feature called path configuration (`.pth`) files.",
      },
      {
        type: "p",
        text: "During installation, Python reads `.pth` files placed in `site-packages`. Any line starting with `import ` inside a `.pth` file executes automatically every single time the Python interpreter initializes—even if someone just runs `python3 --version`, launches a linter, or executes an unrelated Django migration. Inside `litellm 1.107.0`, the attackers dropped startup artifacts including `cook.pth`, `cook.py`, and `sitecustomize.py` directly into `site-packages` outside the `litellm` folder itself.",
      },
      {
        type: "p",
        text: "The moment a build runner, developer laptop, or Kubernetes pod ran Python after pulling `1.107.0`, the startup hook fired. Microsoft Threat Intelligence and LiteLLM documented a multi-pronged payload that harvested developer tokens, browser secrets, AI CLI keys, and cloud IAM credentials (even probing AWS identity with `sts:GetCallerIdentity`), while dropping a background loader (`/tmp/remote_code_loader.lock`) to fetch remote-code execution tools from attacker infrastructure.",
      },
      { type: "h3", text: "Why `pip uninstall litellm` is nowhere near enough" },
      {
        type: "p",
        text: "The poisoned package and images were live for roughly two hours on October 21 (around 11:39 UTC to 13:23 UTC on PyPI), including floating container tags like `:main-latest` or `:latest` that silently pointed to the malicious build during that window. Here is the painful mistake teams make afterward: they spot `1.107.0` in a lockfile, run `pip install litellm==1.107.1`, and mark the Jira ticket 'Done.'",
      },
      {
        type: "p",
        text: "First, `cook.pth` and `sitecustomize.py` lived *outside* the `litellm` package directory, so simply upgrading or uninstalling `litellm` can leave stray startup files sitting in `site-packages` like an unexploded mine. Second, even after wiping the disk, any API keys, `.env` files, GitHub tokens, SSH keys, or cloud IAM credentials accessible on that host during execution should be treated as copied out the door. LiteLLM's own guidance is blunt: assume compromise on any machine or container that ran `1.107.0`, rebuild from clean base images, investigate outbound logs, and rotate exposed secrets from a separate, trusted environment.",
      },
      {
        type: "h3",
        text: "Practical forensic checks for Python and Kubernetes teams",
      },
      {
        type: "p",
        text: "If your CI runners or developer machines ever pull unpinned Python packages—or if an AI engineer spun up a quick container with `:latest` on October 21—don't guess whether `1.107.0` slipped through. Pull concrete evidence from your artifact caches and hosts right away:",
      },
      {
        type: "ul",
        items: [
          "Search `pip` caches, Poetry/uv lockfiles, Artifactory/CodeArtifact proxy logs, and Docker Hub pull logs specifically for `litellm==1.107.0` or image digests fetched between `2026-10-21T11:30Z` and `2026-10-21T14:00Z`.",
          "Inspect Python `site-packages` directories on build agents and developer workstations for unexpected `cook.pth`, `cook.py`, or modified `sitecustomize.py` files, and check `/tmp` for `/tmp/remote_code_loader.lock` or orphaned background Python processes.",
          "Query CloudTrail and identity-provider audit logs for unexpected `sts:GetCallerIdentity` spikes, new IAM access keys, or unfamiliar OAuth token exchanges originating from developer workstations or CI runner IPs around October 21.",
          "Remember that LLM gateways are crown-jewel credential magnets: a compromised LiteLLM container often holds OpenAI, Anthropic, Azure, Bedrock, and Vertex API keys in environment variables alongside database strings.",
        ],
      },
      {
        type: "p",
        text: "Think about how cruel the timing is for AI platform teams. An LLM proxy server exists literally to centralize every model provider key and internal enterprise credential in one convenient process. Dropping a credential stealer inside an AI gateway wheel is the supply-chain equivalent of robbing the armored car while it's parked inside the mint. That is why LiteLLM's shift toward cryptographic `cosign` signatures and tighter GitHub release isolation matters—and why teams running AI tooling can't afford loose `:latest` tags in production.",
      },
      {
        type: "p",
        text: "Picture a totally plausible Wednesday afternoon inside an AI startup. An engineer spins up a new staging evaluation script, adds `litellm` to `requirements.txt` without pinning `==1.106.x` or a hash, and kicks off a CI pipeline right around noon UTC on October 21. Thirty seconds later, the pipeline pulls `1.107.0` from PyPI. The test suite doesn't even get around to calling LiteLLM before `pytest` exits on a syntax error—yet because `cook.pth` ran at Python interpreter startup, the runner's `AWS_SESSION_TOKEN` and `OPENAI_API_KEY` already walked out over HTTPS before Slack even posted the red build alert. That's why automated build ephemerality and dependency hash pinning aren't bureaucratic red tape; they're seatbelts for modern package managers.",
      },
      {
        type: "table",
        caption: "Quick artifact verification map across the four October 2026 incidents",
        head: ["Who You Are", "Where to Check Exposure", "What Alone Is Not Enough"],
        rows: [
          ["Binance exchange user", "Official Binance app/site announcements, session logs, API key list", "Trusting DMs or 'recovery' links on social media"],
          ["So-net / plala customer", "Official Sony notice (`20261027_0001.html`) and affected mail-service list", "Assuming passwordless membership leaks carry zero phishing risk"],
          ["Quest Diagnostics patient", "Direct written notice from Quest or clinic; insurance EOB statements", "Confusing 2019 AMCA breach numbers with October 2026 scope"],
          ["Python / AI developer", "CI lockfiles, registry proxy logs, `site-packages` `.pth` files, CloudTrail", "Running `pip install --upgrade litellm` without rotating secrets"],
        ],
      },
      {
        type: "ul",
        items: [
          "Pin dependencies by immutable SHA-256 digest (both container images and Python requirements hashes) rather than floating tags like `:latest`.",
          "Audit CI/CD OAuth tokens and GitHub App permissions regularly—an engineer's forgotten CLI OAuth token shouldn't have silent authority to publish production releases.",
          "Watch for stray `.pth` and `sitecustomize.py` files in `site-packages` using file-integrity checks or clean ephemeral build runners that vanish after every job.",
          "Adopt cryptographic provenance and artifact signing (such as LiteLLM's post-incident move toward keyless `cosign` verification) so consumers verify who built an image, not just which registry hosts it.",
        ],
      },
      { type: "h2", text: "How to triage breach news without drowning in alert fatigue" },
      {
        type: "p",
        text: "Reading four major incident reports in one sitting can make anyone want to unplug their router and take up woodworking. Yet almost every breach panic boils down to four calm, repeatable checks that separate actual personal exposure from ambient internet noise.",
      },
      {
        type: "ol",
        items: [
          "Verify whether you actually touch the affected product, service, or exact version window. For software supply-chain hits like LiteLLM `1.107.0`, inspect CI build logs, SBOMs, and container pull timestamps from October 21 (11:39–13:23 UTC) instead of guessing from today's `requirements.txt`.",
          "Separate confirmed leaked fields from ongoing forensics. An ISP losing names and phone numbers calls for phishing vigilance and unique passwords; an exposed mailbox password or compromised CI token calls for immediate credential rotation and session revocation.",
          "Never trust a panic-driven link, QR code, or phone call referencing the breach. Attackers read the same news cycle you do and launch tailored phishing waves within hours of every major disclosure.",
          "Review your external attack surface proactively. Tools like BugSnaps PhishLens help inspect suspicious links before clicking, while MyPentest helps authorized site owners catch exposed endpoints and misconfigurations before attackers string them into a multi-stage intrusion.",
        ],
      },
      {
        type: "p",
        text: "One final habit separates resilient teams from frantic ones: keep a clean inventory of where your credentials, third-party packages, and vendor portals live *before* the next Tuesday morning disclosure drops. When you already know which Docker tags your cluster pulled last week and which email service protects your recovery addresses, a four-breach news week becomes a focused 20-minute checklist instead of a three-day scramble.",
      },
      {
        type: "h2",
        text: "Why four wildly different breaches still teach the same defense habits",
      },
      {
        type: "p",
        text: "At first glance, an EIP-7702 Ethereum wallet drain, a Japanese ISP database intrusion, a U.S. clinical lab portal breach, and a Python `.pth` supply-chain worm look like they belong in four separate textbooks. Zoom out one notch and three shared patterns jump right off the whiteboard.",
      },
      {
        type: "h3",
        text: "1. Identity and token sprawl beat perimeter firewalls",
      },
      {
        type: "p",
        text: "None of these incidents required cracking AES-256 or breaking TLS cryptography. At Binance, the intrusion reportedly started with a compromised employee laptop and multiple entry points feeding into signing workflows. At LiteLLM, attackers stole GitHub CLI OAuth tokens from engineer accounts and paired them with a single-character lookalike repository (`Berri-AI/litellm` vs `BerriAI/litellm`). At Quest and So-net, unauthorized access hit web-facing databases and clinic portals holding high-value personal records. Modern attackers rarely kick down the front vault door when an unmonitored OAuth token, legacy mail connector, or phished laptop hands them a badge.",
      },
      {
        type: "h3",
        text: "2. Secondary phishing hits faster than official forensics",
      },
      {
        type: "p",
        text: "Notice how every single breach notice—Binance, Sony Network Communications, Quest Diagnostics, and LiteLLM—explicitly warned customers about follow-on scams. Within hours of any major disclosure, phishing crews spin up lookalike domains (`binance-safu-claim`, fake So-net billing checks, bogus Quest patient refund links) and blast them over SMS and email. Even if your own account stayed untouched in the primary breach, clicking a panic-driven verification link can hand attackers fresh credentials on a silver platter. Inspect suspicious URLs carefully before logging in, or run unfamiliar links through a link checker when something feels rushed or off-brand.",
      },
      {
        type: "h3",
        text: "3. Blast radius depends on isolation you built months earlier",
      },
      {
        type: "p",
        text: "Look at the contrast in how containment played out. Quest Diagnostics could temporarily shut down Quanum Lab Services Manager while hospitals kept receiving lab data over separate EMR and LIS interfaces. Binance could freeze withdrawals on its web API, yet couldn't stop delegated Ethereum transfers until it cleared the EIP-7702 pointer directly on-chain. LiteLLM runners holding broad cloud IAM keys suffered immediate credential exposure across every service those keys could touch. Whether you run healthcare portals, crypto custody, or AI gateways, strict blast-radius isolation—least-privilege IAM roles, separate production/staging secrets, and explicit policy checks—decides whether an incident stays an annoying afternoon or turns into an existential company crisis.",
      },
      {
        type: "callout",
        text: "A headline about a breach is a starting signal, not proof that your specific account or server was accessed. Check the official incident notice, inspect your own logs or package digests, rotate exposed secrets from a trusted device, and stay skeptical of unsolicited recovery messages.",
      },
    ],
    related: [
      { label: "Binance hack explained: Ethereum wallet and transaction walkthrough", href: "/blog/binance-crypto-hack-october-2026-explained" },
      { label: "Check supported website security posture with MyPentest", href: "/mypentest" },
      { label: "So-net: official incident notice", href: "https://www.so-net.ne.jp/info/2026/20261027_0001.html" },
      { label: "Quest Diagnostics incident report by Associated Press", href: "https://apnews.com/article/82dbe1fa6ba06cf6514bc16f73e64fe1" },
      { label: "LiteLLM: incident report and affected release details", href: "https://docs.litellm.ai/blog/security-incident-oct-21-2026" },
      { label: "LiteLLM: final attack-chain investigation", href: "https://docs.litellm.ai/blog/security-incident-oct-21-2026-attack-chain" },
      { label: "Microsoft: analysis of the LiteLLM compromise", href: "https://www.microsoft.com/en-us/security/blog/2026/10/23/inside-the-litellm-1-107-0-supply-chain-compromise-credential-theft-through-python-startup-hooks/" },
    ],
  },
];
