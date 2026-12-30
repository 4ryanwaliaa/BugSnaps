"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "@/components/site/content-link";
import { ReadingTools } from "./reading-tools";
import { SiteFinder } from "./site-finder";
import { Logo } from "@/components/site/logo";
import { trackEvent } from "@/lib/analytics";
import { newAssessmentUrl, routes } from "@/lib/mypentest";
import { MYOSINT_ANDROID_PAGE } from "@/lib/site";
import { cn } from "@/lib/utils";

const products = [
  { href: "/mypentest", label: "MyPentest", description: "Website and API security testing", id: "mypentest" },
  { href: "/phishing-detector", label: "PhishLens", description: "Suspicious link and phishing review", id: "phishlens" },
  { href: "/endpointradar", label: "EndpointRadar (EDR)", description: "Windows security and Wi-Fi inventory", id: "endpointradar" },
  { href: "/myrecon", label: "MyOSINT", description: "Public digital footprint research", id: "myrecon" },
  { href: MYOSINT_ANDROID_PAGE, label: "MyRecon", description: "Digital footprint research on Android", id: "myrecon_android" },
  { href: "/wifi-device-checker", label: "Wi-Fi Device Checker", description: "Compare device lists for free", id: "wifi" },
  { href: "/my-sites", label: "My websites", description: "Save sites and see what changed", id: "my_sites" },
  { href: "/email-breach-check", label: "Email breach check", description: "Review known data breaches" },
  { href: "/products", label: "All products" },
];

const links = [
  { href: "/free-tools", label: "Free tools" },
  { href: "/services", label: "Services" },
  { href: "/resources", label: "Resources" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];

const focusStyle = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const navItem = "flex min-h-11 w-full items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-left text-sm font-medium text-muted transition-colors hover:bg-white/[0.05] hover:text-foreground aria-[current=page]:text-foreground lg:w-auto lg:px-2.5";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const productMenu = useRef<HTMLLIElement>(null);
  const productButton = useRef<HTMLButtonElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setProductsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    function closeMenus() {
      setMobileOpen(false);
      setProductsOpen(false);
    }
    desktop.addEventListener("change", closeMenus);
    return () => desktop.removeEventListener("change", closeMenus);
  }, []);

  useEffect(() => {
    if (mobileOpen) productButton.current?.focus();
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen && !productsOpen) return;

    function onPointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!header.current?.contains(event.target)) setMobileOpen(false);
      if (!productMenu.current?.contains(event.target)) setProductsOpen(false);
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (productsOpen) {
        setProductsOpen(false);
        productButton.current?.focus();
      } else {
        setMobileOpen(false);
        mobileButton.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [mobileOpen, productsOpen]);

  function closeNavigation() {
    setMobileOpen(false);
    setProductsOpen(false);
  }

  const account = pathname.startsWith("/mypentest") ? routes.app
    : pathname.startsWith("/endpointradar") ? "/endpointradar/managed"
    : pathname.startsWith("/phishing-detector") ? "/phishing-detector/team" : "/my-sites";
  const accountEntry = () => trackEvent("account_entry_click", { placement: "header" });
  const productActive = products.some(({ href }) => pathname === href || pathname.startsWith(href + "/"));

  return (
    <>
    <header ref={header} className="site-nav fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-background/95 backdrop-blur-xl">
      <nav
        aria-label="Main"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) closeNavigation();
        }}
        className="mx-auto flex h-[72px] w-full max-w-[1248px] items-center justify-between gap-2 px-4 max-sm:gap-1 max-sm:px-3 sm:px-6 lg:gap-4 lg:px-8"
      >
        <Link href="/" aria-label="BugSnaps home" onClick={closeNavigation} className={cn("shrink-0 rounded-md", focusStyle)}>
          <Logo />
        </Link>

        <ul
          id="main-navigation"
          className={cn(
            "absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-white/10 bg-background p-4 shadow-xl lg:static lg:flex lg:max-h-none lg:items-center lg:gap-0.5 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none",
            !mobileOpen && "hidden",
          )}
        >
          <li
            ref={productMenu}
            className="relative"
            onBlur={(event) => {
              if (!mobileOpen && !event.currentTarget.contains(event.relatedTarget)) setProductsOpen(false);
            }}
          >
            <button
              ref={productButton}
              type="button"
              aria-expanded={productsOpen}
              aria-controls="product-navigation"
              onClick={() => setProductsOpen((value) => !value)}
              className={cn(navItem, focusStyle, "justify-between lg:justify-start", productActive && "text-foreground")}
            >
              Products
              <ChevronDown className={cn("size-4 transition-transform", productsOpen && "rotate-180")} aria-hidden="true" />
            </button>
            <ul
              id="product-navigation"
              hidden={!productsOpen}
              className="ml-3 border-l border-white/10 pl-2 lg:absolute lg:left-0 lg:top-full lg:mt-2 lg:ml-0 lg:w-72 lg:max-h-[calc(100dvh-6rem)] lg:overflow-auto lg:rounded-xl lg:border lg:bg-surface lg:p-2 lg:shadow-2xl"
            >
              {products.map(({ href, label, description, id }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    onClick={() => {
                      if (id) trackEvent("navigation_product_click", { product: id });
                      closeNavigation();
                    }}
                    className={cn("block min-h-11 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-white/[0.06] aria-[current=page]:bg-white/[0.06]", focusStyle)}
                  >
                    <span className="font-medium">{label}</span>
                    {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </li>

          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} onClick={closeNavigation} aria-current={pathname === href ? "page" : undefined} className={cn(navItem, focusStyle)}>
                {label}
              </Link>
            </li>
          ))}
          {/* The smallest phones have no room for it in the bar. */}
          <li className="min-[431px]:hidden">
            <a href={account} onClick={accountEntry} className={cn(navItem, focusStyle)}>Sign in</a>
          </li>
        </ul>

        {/* Signed-in pages need their own document (different CSP), so these are plain links. */}
        <div className="flex shrink-0 items-center gap-1 max-sm:gap-0.5 sm:gap-2">
          <SiteFinder />
          <a href={account} onClick={accountEntry} className={cn(navItem, focusStyle, "max-lg:w-auto max-lg:px-2 max-lg:text-foreground max-[430px]:hidden")}>Sign in</a>
          <a
            href={newAssessmentUrl()}
            onClick={() => {
              trackEvent("mypentest_start_click", { placement: "header" });
              closeNavigation();
            }}
            className={cn("site-button site-button-primary rounded-[10px] min-h-10 shrink-0 px-3 text-sm min-[480px]:px-4", focusStyle)}
          >
            <span className="min-[480px]:hidden">Free scan</span>
            <span className="max-[479px]:hidden">Free pentest</span>
            <ArrowRight className="hidden size-4 sm:block" aria-hidden="true" />
          </a>
          <button
            ref={mobileButton}
            type="button"
            onClick={() => {
              setMobileOpen((value) => !value);
              setProductsOpen(false);
            }}
            aria-expanded={mobileOpen}
            aria-controls="main-navigation"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className={cn("flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-white/[0.05] lg:hidden", focusStyle)}
          >
            {mobileOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </header>
    <ReadingTools key={pathname} />
    </>
  );
}
