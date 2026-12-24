import { newAssessmentUrl } from "@/lib/mypentest";
import { MYOSINT_URL, MYRECON_ANDROID_URL } from "@/lib/site";

/*
 * Short films about each tool (21 to 30 seconds), hosted here and on YouTube.
 * Files live in public/videos/films/<slug>.{mp4,jpg,vtt}. They sit outside
 * /videos/<product>/ on purpose: that folder holds the one main walkthrough
 * each product page is checked for.
 *
 * Keep the copy inside what each tool really does: a match is a lead, clues
 * are not proof, and the PC check is not an antivirus. No prices or trial
 * lengths here, so the text stays true when those change.
 */

export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@4ryanwalia";
export const FILMS_PATH = "/watch";
const FILMS_UPLOADED = "2026-12-24T00:00:00+05:30";

export type FilmId =
  | "mp1" | "mp2" | "mp3"
  | "er1" | "er2" | "er3"
  | "pl1" | "pl2" | "pl3"
  | "mo1" | "mo2" | "mo3"
  | "mr1" | "mr2" | "mr3"
  | "bs1" | "bs2" | "bs3";

export type FilmGroupId = "mypentest" | "endpointradar" | "phishlens" | "myosint" | "myrecon-app" | "bugsnaps";

export interface FilmLink {
  label: string;
  href: string;
}

export interface ToolFilm {
  id: FilmId;
  slug: string;
  title: string;
  description: string;
  youtubeId: string;
  seconds: number;
  cta: FilmLink;
}

export interface FilmGroup {
  id: FilmGroupId;
  name: string;
  /** Short line under the name: who or what the tool is for. */
  tagline: string;
  headline: string;
  what: string;
  points: string[];
  goodToKnow: string;
  cta: FilmLink;
  more?: FilmLink;
  films: FilmId[];
}

const testWebsite: FilmLink = { label: "Test my website free", href: newAssessmentUrl() };
const checkPc: FilmLink = { label: "Check my PC free", href: "/endpointradar/scan" };
const checkLink: FilmLink = { label: "Check a link free", href: "/phishing-detector" };
const openMyosint: FilmLink = { label: "Open MyOSINT", href: MYOSINT_URL };
const getApp: FilmLink = { label: "Get it on Google Play", href: MYRECON_ANDROID_URL };

export const TOOL_FILMS: Record<FilmId, ToolFilm> = {
  mp1: {
    id: "mp1",
    slug: "mypentest-1-56-doors",
    title: "Your website has more doors than you think",
    description: "Login, checkout, that old admin page nobody remembers. MyPentest runs 56 automated checks to find the ones left open.",
    youtubeId: "aX56rzCq1u8",
    seconds: 29,
    cta: testWebsite,
  },
  mp2: {
    id: "mp2",
    slug: "mypentest-2-launch-night",
    title: "She shipped at 2 a.m. One secret file went along",
    description: "A settings file full of passwords goes live with the site. MyPentest looks for exposed files like this and shows the fix.",
    youtubeId: "mrbzBkDgfzs",
    seconds: 27,
    cta: testWebsite,
  },
  mp3: {
    id: "mp3",
    slug: "mypentest-3-one-digit",
    title: "Change one digit, see somebody else's order",
    description: "Order 1041 is yours. Order 1042 is not, so why does it open? MyPentest uses two of your test accounts to check for this hole.",
    youtubeId: "LAeCmx6cHZE",
    seconds: 27,
    cta: testWebsite,
  },
  er1: {
    id: "er1",
    slug: "endpointradar-1-something-hiding",
    title: "Would you notice the odd one out on your PC?",
    description: "Your PC runs a lot of small programs, and most are normal. EndpointRadar takes one good look and points at what stands out.",
    youtubeId: "Mfsav8YQZXk",
    seconds: 29,
    cta: checkPc,
  },
  er2: {
    id: "er2",
    slug: "endpointradar-2-i-am-not-a-robot",
    title: "Real CAPTCHAs never ask you to do this",
    description: "“Press Windows + R, paste, press Enter” is not a test. It is a command. Paste it into the checker instead: it is read, never run.",
    youtubeId: "73i2LpGGqiw",
    seconds: 26,
    cta: { label: "Check a command free", href: "/suspicious-command-checker" },
  },
  er3: {
    id: "er3",
    slug: "endpointradar-3-wifi-party",
    title: "Who is on your Wi-Fi right now?",
    description: "Save your router's device list today and again next week. The checker compares the two lists and points at what is new.",
    youtubeId: "cqJndRdcFCQ",
    seconds: 26,
    cta: { label: "Compare my Wi-Fi lists", href: "/wifi-device-checker" },
  },
  pl1: {
    id: "pl1",
    slug: "phishlens-1-read-before-you-bite",
    title: "Don't bite. Read the link first",
    description: "Your account is locked. You won. Pay this small fee. PhishLens reads the link without opening it and says what looks wrong.",
    youtubeId: "Zkx-FOF37yI",
    seconds: 25,
    cta: checkLink,
  },
  pl2: {
    id: "pl2",
    slug: "phishlens-2-the-parcel-text",
    title: "That parcel text? Look closely at the link",
    description: "One @ in the wrong place can hide where a link really goes. PhishLens spots that trick without opening the page.",
    youtubeId: "vauZEdNebXk",
    seconds: 25,
    cta: checkLink,
  },
  pl3: {
    id: "pl3",
    slug: "phishlens-3-where-does-this-link-go",
    title: "Quick test: where does this link really go?",
    description: "Find the first single slash, then read backwards. Or let PhishLens pull out the real address for you.",
    youtubeId: "qqb95J7EW7s",
    seconds: 28,
    cta: checkLink,
  },
  mo1: {
    id: "mo1",
    slug: "myosint-1-footprints",
    title: "Same username since school? Watch this",
    description: "A forum from school, a game you quit, a blog with three posts. MyOSINT looks for one username on 100 public sites.",
    youtubeId: "ywV_VxxBenE",
    seconds: 28,
    cta: openMyosint,
  },
  mo2: {
    id: "mo2",
    slug: "myosint-2-nice-photo",
    title: "Nice photo. The file says where you took it",
    description: "A photo file can carry the place, the date and the phone. The photo checker shows what is inside and saves a copy without it.",
    youtubeId: "1W0iiKW667M",
    seconds: 25,
    cta: openMyosint,
  },
  mo3: {
    id: "mo3",
    slug: "myosint-3-three-monkeys",
    title: "Is your password in a leak? Ask three monkeys",
    description: "The password never leaves your browser. Only the first 5 characters of its scrambled hash are sent, and nothing is saved.",
    youtubeId: "ldKkresROaA",
    seconds: 30,
    cta: openMyosint,
  },
  mr1: {
    id: "mr1",
    slug: "myrecon-app-1-meet-pip",
    title: "Meet Pip. Pip is nosy",
    description: "Give Pip a username, and Pip checks more than 560 sites right from your phone.",
    youtubeId: "i4YUggd-ws4",
    seconds: 22,
    cta: getApp,
  },
  mr2: {
    id: "mr2",
    slug: "myrecon-app-2-the-parking-meter",
    title: "Wait. Whose QR sticker is that?",
    description: "Scan a QR code with the app first. It follows the redirects and shows where the code goes before you open it.",
    youtubeId: "vit2Am-Ja-s",
    seconds: 25,
    cta: getApp,
  },
  mr3: {
    id: "mr3",
    slug: "myrecon-app-3-name-your-band",
    title: "You named the band. Is the name taken?",
    description: "Check a username on more than 560 sites in one search. It shows where the name is in use. It is not a trademark check.",
    youtubeId: "N7VLmazxTP8",
    seconds: 21,
    cta: getApp,
  },
  bs1: {
    id: "bs1",
    slug: "bugsnaps-1-meet-the-crew",
    title: "Five tools, one crew. Meet BugSnaps",
    description: "What each tool looks after: your website, your PC and Wi-Fi, the links you get, and what the public web shows about you.",
    youtubeId: "iV2V-rE0ZOA",
    seconds: 25,
    cta: { label: "See all products", href: "/products" },
  },
  bs2: {
    id: "bs2",
    slug: "bugsnaps-2-report-card",
    title: "If your website got a report card, what would it say?",
    description: "Type in your address and get a grade, plus a list of what to fix. No account needed. The report in the film is a sample.",
    youtubeId: "0Jrpeom1YS4",
    seconds: 23,
    cta: { label: "Grade my website free", href: "/free-website-security-check" },
  },
  bs3: {
    id: "bs3",
    slug: "bugsnaps-3-well-travelled-email",
    title: "Your email address gets around",
    description: "See which known breaches your address is in, and what kind of data leaked. The leaked data itself is never shown.",
    youtubeId: "xjrHxjIPcVs",
    seconds: 23,
    cta: { label: "Check my email free", href: "/email-breach-check" },
  },
};

export const FILM_GROUPS: Record<FilmGroupId, FilmGroup> = {
  mypentest: {
    id: "mypentest",
    name: "MyPentest",
    tagline: "For your website or API",
    headline: "Finds security holes in a website you own.",
    what: "Prove the site is yours with a small file or a DNS record. MyPentest then runs 56 automated checks and gives you each finding with evidence, a severity and a fix.",
    points: [
      "Looks for exposed files, such as a settings file with passwords in it",
      "Signs in with two of your test accounts to see if one can read the other's data",
      "Tells you how serious each finding is, so you know where to start",
    ],
    goodToKnow: "Each account gets one free scan with all 56 checks. It shows medium and low findings in full, and only counts the critical and high ones. Only test websites you own or have permission to test.",
    cta: testWebsite,
    more: { label: "How MyPentest works", href: "/mypentest" },
    films: ["mp1", "mp2", "mp3"],
  },
  endpointradar: {
    id: "endpointradar",
    name: "EndpointRadar",
    tagline: "For your Windows PC and Wi-Fi",
    headline: "Takes one good look at your PC and your network.",
    what: "Run one line that the page explains to you, then paste the result back. You see what is running, what starts with Windows and what is open to your network.",
    points: [
      "Your first PC check needs no account, and the result stays in your browser",
      "The command checker reads a command somebody told you to paste. It never runs it",
      "The Wi-Fi checker compares two router lists and points at new devices",
    ],
    goodToKnow: "The PC check is a one-time look, not an antivirus. Only check PCs and networks you own or look after.",
    cta: checkPc,
    more: { label: "More about EndpointRadar", href: "/endpointradar" },
    films: ["er1", "er2", "er3"],
  },
  phishlens: {
    id: "phishlens",
    name: "PhishLens",
    tagline: "For links you don't trust",
    headline: "Reads a link so you don't have to open it.",
    what: "Paste a link from a text, an email or a chat. PhishLens pulls out the real address and shows what looks wrong, and why.",
    points: [
      "Spots swapped letters, hidden destinations and the @ trick",
      "Explains every clue in plain words",
      "Free, and your first look needs no account",
    ],
    goodToKnow: "PhishLens gives clues, not proof. If a message worries you, contact the company through its official app or website.",
    cta: checkLink,
    films: ["pl1", "pl2", "pl3"],
  },
  myosint: {
    id: "myosint",
    name: "MyOSINT",
    tagline: "For your public footprint",
    headline: "Shows what the public web says about a username.",
    what: "Type a username and MyOSINT checks 100 public sites, with no account. It also has a photo checker and a password leak check.",
    points: [
      "Finds old accounts you may have forgotten",
      "Shows the place, date and phone stored inside a photo. The photo stays on your device",
      "Checks a password against known leaks without sending the password",
    ],
    goodToKnow: "A match is a lead, not proof of who owns an account. Search your own names, or ones you are allowed to check.",
    cta: openMyosint,
    more: { label: "More about MyOSINT", href: "/myrecon" },
    films: ["mo1", "mo2", "mo3"],
  },
  "myrecon-app": {
    id: "myrecon-app",
    name: "MyRecon for Android",
    tagline: "For your phone",
    headline: "Username search, email leaks and QR codes on your phone.",
    what: "Give the app a username and it checks more than 560 sites. It can also look at email leaks, suspicious links and QR codes.",
    points: [
      "Shows where a QR code goes before you open it",
      "Free, with no account and a short ad before each search",
      "Works on Android 11 or newer",
    ],
    goodToKnow: "On Google Play the app is called “OSINT: Deep Username Search”. A match is a lead, not proof. Search only names you are allowed to check.",
    cta: getApp,
    films: ["mr1", "mr2", "mr3"],
  },
  bugsnaps: {
    id: "bugsnaps",
    name: "BugSnaps",
    tagline: "The whole crew, and two quick checks",
    headline: "Start with a quick check that needs no account.",
    what: "Get a grade for your website, or see which known breaches your email address is in. Both are free and take a moment.",
    points: [
      "The website check looks at the certificate, headers and email settings from the outside",
      "The email check shows which breaches, and what kinds of data leaked",
    ],
    goodToKnow: "Reports and results in these films are samples. Breach results come from LeakCheck. Check your own address, or one you are allowed to check.",
    cta: { label: "Grade my website free", href: "/free-website-security-check" },
    more: { label: "Check my email", href: "/email-breach-check" },
    films: ["bs1", "bs2", "bs3"],
  },
};

export const FILM_GROUP_ORDER: FilmGroupId[] = ["bugsnaps", "mypentest", "endpointradar", "phishlens", "myosint", "myrecon-app"];

export function filmsIn(group: FilmGroupId): ToolFilm[] {
  return FILM_GROUPS[group].films.map((id) => TOOL_FILMS[id]);
}

export const filmFiles = (film: ToolFilm) => ({
  src: `/videos/films/${film.slug}.mp4`,
  poster: `/videos/films/${film.slug}.jpg`,
  captions: `/videos/films/${film.slug}.vtt`,
});

export const filmYoutubeUrl = (film: ToolFilm) => `https://www.youtube.com/watch?v=${film.youtubeId}`;

export const filmLength = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const filmUploadDate = FILMS_UPLOADED;
