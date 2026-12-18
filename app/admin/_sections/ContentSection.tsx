"use client";

import { useRef, useState, type ReactNode } from "react";
import { useSiteConfig } from "../../site/SiteConfigProvider";
import type { SiteConfig } from "../../site/siteConfig";
import {
  Button,
  Card,
  ColorField,
  Field,
  IconButton,
  ImageField,
  Input,
  PageHeader,
  TextField,
  Icon,
  useToast,
} from "../_components/ui";

/* ─── Generic helpers ────────────────────────────────────────────────────── */

type ObjectKey = {
  [K in keyof SiteConfig]: SiteConfig[K] extends unknown[] ? never : SiteConfig[K] extends object ? K : never;
}[keyof SiteConfig];

type FieldSpec<K extends ObjectKey> = {
  key: keyof SiteConfig[K] & string;
  label: string;
  multiline?: boolean;
  image?: boolean;
  wide?: boolean;
};

function useObjectPatch() {
  const { config, patchConfig } = useSiteConfig();
  return <K extends ObjectKey>(k: K, partial: Partial<SiteConfig[K]>) =>
    patchConfig({ [k]: { ...(config[k] as object), ...partial } } as Partial<SiteConfig>);
}

function ObjectFields<K extends ObjectKey>({ k, fields, cols = 2 }: { k: K; fields: FieldSpec<K>[]; cols?: 2 | 3 }) {
  const { config } = useSiteConfig();
  const patch = useObjectPatch();
  const obj = config[k] as unknown as Record<string, unknown>;
  return (
    <div className={`grid gap-4 ${cols === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
      {fields.map((f) => {
        const value = String(obj[f.key] ?? "");
        const onChange = (v: string) => patch(k, { [f.key]: v } as Partial<SiteConfig[K]>);
        const span = f.wide || f.multiline || f.image ? "sm:col-span-full" : "";
        return f.image ? (
          <div key={f.key} className={span}>
            <ImageField label={f.label} value={value} onChange={onChange} />
          </div>
        ) : (
          <TextField key={f.key} label={f.label} value={value} onChange={onChange} multiline={f.multiline} className={span} />
        );
      })}
    </div>
  );
}

function ListEditor<T>({
  items,
  onChange,
  newItem,
  addLabel,
  title,
  render,
}: {
  items: T[];
  onChange: (next: T[]) => void;
  newItem: () => T;
  addLabel: string;
  title: (item: T, i: number) => string;
  render: (item: T, update: (partial: Partial<T>) => void) => ReactNode;
}) {
  const move = (i: number, d: number) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="rounded-lg border border-stone-200 bg-stone-50/50">
          <div className="flex items-center gap-2 border-b border-stone-100 px-3 py-1.5">
            <span className="flex-1 truncate text-xs font-semibold text-stone-600">{title(item, i)}</span>
            <IconButton icon="arrowUp" label="Move up" onClick={() => move(i, -1)} disabled={i === 0} />
            <IconButton icon="arrowDown" label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1} />
            <IconButton icon="trash" label="Remove" tone="danger" onClick={() => onChange(items.filter((_, j) => j !== i))} />
          </div>
          <div className="p-3">{render(item, (partial) => onChange(items.map((x, j) => (j === i ? { ...x, ...partial } : x))))}</div>
        </div>
      ))}
      <Button size="sm" icon="plus" onClick={() => onChange([...items, newItem()])}>
        {addLabel}
      </Button>
    </div>
  );
}

function Block({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-stone-900">{title}</h3>
        {description && <p className="text-xs text-stone-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}

/* ─── Groups ─────────────────────────────────────────────────────────────── */

type Group = { id: string; label: string; description: string; page?: string; render: () => ReactNode };

function BrandGroup() {
  const { config, patchConfig } = useSiteConfig();
  const patch = useObjectPatch();
  const d = config.design;
  return (
    <div className="space-y-8">
      <Block title="Identity">
        <div className="grid gap-4 sm:grid-cols-[100px_1fr_1fr]">
          <TextField label="Logo emoji" value={config.brand.logoEmoji} onChange={(logoEmoji) => patch("brand", { logoEmoji })} />
          <TextField label="Store name" value={config.brand.name} onChange={(name) => patch("brand", { name })} />
          <TextField label="Tagline" value={config.brand.tagline} onChange={(tagline) => patch("brand", { tagline })} />
        </div>
        <TextField
          label="Announcement bar"
          hint="Shown above the navigation on every page."
          value={config.announcement}
          onChange={(announcement) => patchConfig({ announcement })}
        />
      </Block>
      <Block title="Colours">
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorField label="Primary" value={d.primary} onChange={(primary) => patch("design", { primary })} />
          <ColorField label="Accent" value={d.accent} onChange={(accent) => patch("design", { accent })} />
          <ColorField label="Page background" value={d.pageBackground} onChange={(pageBackground) => patch("design", { pageBackground })} />
          <ColorField label="Hero blush" value={d.heroBlush} onChange={(heroBlush) => patch("design", { heroBlush })} />
        </div>
      </Block>
      <Block title="Pricing" description="Product prices are stored in a base unit and multiplied for display.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Currency symbol"
            value={config.pricing.currencySymbol}
            onChange={(currencySymbol) => patch("pricing", { currencySymbol })}
          />
          <Field label="Price multiplier" hint="Changing this changes every displayed price.">
            <Input
              type="number"
              min={0}
              step="any"
              value={config.pricing.multiplyFromStoredPrice}
              onChange={(e) => patch("pricing", { multiplyFromStoredPrice: Number(e.target.value) || 1 })}
            />
          </Field>
        </div>
      </Block>
    </div>
  );
}

function NavigationGroup() {
  const { config, patchConfig } = useSiteConfig();
  return (
    <ListEditor
      items={config.navLinks}
      onChange={(navLinks) => patchConfig({ navLinks })}
      newItem={() => ({ label: "New link", href: "/" })}
      addLabel="Add link"
      title={(l) => l.label || "Untitled"}
      render={(l, update) => (
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Label" value={l.label} onChange={(label) => update({ label })} />
          <TextField label="Link" value={l.href} onChange={(href) => update({ href })} placeholder="/shop" />
        </div>
      )}
    />
  );
}

function HomeGroup() {
  return (
    <div className="space-y-8">
      <Block title="Hero" description="The heading reads: prefix + italic word + middle + highlight word.">
        <ObjectFields
          k="homeHero"
          cols={3}
          fields={[
            { key: "tagline", label: "Tagline pill" },
            { key: "headingLinePrefix", label: "Heading prefix" },
            { key: "headingItalicWord", label: "Italic word" },
            { key: "headingLineMid", label: "Heading middle" },
            { key: "headingHighlightWord", label: "Highlight word" },
            { key: "subheading", label: "Subheading", multiline: true },
            { key: "cta", label: "Primary button" },
            { key: "ctaSecondary", label: "Secondary button" },
            { key: "heroImage", label: "Hero image", image: true },
          ]}
        />
      </Block>
      <Block title="Hero trust points & floating cards">
        <ObjectFields
          k="homeHero"
          cols={3}
          fields={[
            { key: "trust1", label: "Trust point 1" },
            { key: "trust2", label: "Trust point 2" },
            { key: "trust3", label: "Trust point 3" },
            { key: "floatingSpotlightName", label: "Spotlight name" },
            { key: "floatingSpotlightPrice", label: "Spotlight price" },
            { key: "ratingLine", label: "Rating line" },
            { key: "freeDeliveryTitle", label: "Delivery card title" },
            { key: "freeDeliverySubtitle", label: "Delivery card subtitle" },
            { key: "reviewsLine", label: "Reviews line" },
          ]}
        />
      </Block>
      <Block title="Featured products strip">
        <ObjectFields
          k="homeFeatured"
          cols={3}
          fields={[
            { key: "kicker", label: "Kicker" },
            { key: "title", label: "Title" },
            { key: "viewAllLabel", label: "View-all button" },
          ]}
        />
      </Block>
      <Block title="Newsletter strip">
        <ObjectFields
          k="newsletter"
          fields={[
            { key: "emoji", label: "Emoji" },
            { key: "title", label: "Title" },
            { key: "description", label: "Description", multiline: true },
            { key: "buttonLabel", label: "Button label" },
            { key: "footnote", label: "Footnote" },
          ]}
        />
      </Block>
    </div>
  );
}

function OccasionsGroup() {
  const { config, patchConfig } = useSiteConfig();
  return (
    <div className="space-y-8">
      <Block title="Section heading">
        <ObjectFields
          k="occasionsSection"
          fields={[
            { key: "eyebrow", label: "Eyebrow" },
            { key: "titleBefore", label: "Title prefix" },
            { key: "titleEm", label: "Title emphasis" },
            { key: "titleAfter", label: "Title suffix" },
          ]}
        />
      </Block>
      <Block title="Occasions">
        <ListEditor
          items={config.occasions}
          onChange={(occasions) => patchConfig({ occasions })}
          newItem={() => ({ icon: "🌸", label: "New occasion", count: "0+ arrangements" })}
          addLabel="Add occasion"
          title={(o) => `${o.icon} ${o.label}`}
          render={(o, update) => (
            <div className="grid gap-3 sm:grid-cols-[80px_1fr_1fr]">
              <TextField label="Icon" value={o.icon} onChange={(icon) => update({ icon })} />
              <TextField label="Label" value={o.label} onChange={(label) => update({ label })} />
              <TextField label="Count text" value={o.count} onChange={(count) => update({ count })} />
            </div>
          )}
        />
      </Block>
    </div>
  );
}

function WhyGroup() {
  const { config, patchConfig } = useSiteConfig();
  return (
    <div className="space-y-8">
      <Block title="Section heading">
        <ObjectFields
          k="whySection"
          fields={[
            { key: "eyebrow", label: "Eyebrow" },
            { key: "title", label: "Title" },
            { key: "subtitle", label: "Subtitle", multiline: true },
          ]}
        />
      </Block>
      <Block title="Reasons">
        <ListEditor
          items={config.whyFeatures}
          onChange={(whyFeatures) => patchConfig({ whyFeatures })}
          newItem={() => ({ icon: "✨", title: "New reason", desc: "Description" })}
          addLabel="Add reason"
          title={(f) => `${f.icon} ${f.title}`}
          render={(f, update) => (
            <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
              <TextField label="Icon" value={f.icon} onChange={(icon) => update({ icon })} />
              <TextField label="Title" value={f.title} onChange={(title) => update({ title })} />
              <TextField label="Description" value={f.desc} onChange={(desc) => update({ desc })} className="sm:col-span-2" />
            </div>
          )}
        />
      </Block>
      <Block title="Trust badges">
        <ListEditor
          items={config.trustBadges}
          onChange={(trustBadges) => patchConfig({ trustBadges })}
          newItem={() => ({ icon: "⭐", label: "New badge", desc: "Detail" })}
          addLabel="Add badge"
          title={(b) => `${b.icon} ${b.label}`}
          render={(b, update) => (
            <div className="grid gap-3 sm:grid-cols-[80px_1fr_1fr]">
              <TextField label="Icon" value={b.icon} onChange={(icon) => update({ icon })} />
              <TextField label="Label" value={b.label} onChange={(label) => update({ label })} />
              <TextField label="Detail" value={b.desc} onChange={(desc) => update({ desc })} />
            </div>
          )}
        />
      </Block>
    </div>
  );
}

function TestimonialsGroup() {
  const { config, patchConfig } = useSiteConfig();
  return (
    <div className="space-y-8">
      <Block title="Section heading">
        <ObjectFields
          k="testimonialsSection"
          fields={[
            { key: "eyebrow", label: "Eyebrow" },
            { key: "title", label: "Title" },
          ]}
        />
      </Block>
      <Block title="Reviews">
        <ListEditor
          items={config.testimonials}
          onChange={(testimonials) => patchConfig({ testimonials })}
          newItem={() => ({ name: "Customer", location: "City", text: "Lovely flowers!", rating: 5, avatar: "C" })}
          addLabel="Add review"
          title={(t) => `${t.name} · ${"★".repeat(t.rating)}`}
          render={(t, update) => (
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_90px_90px]">
              <TextField label="Name" value={t.name} onChange={(name) => update({ name })} />
              <TextField label="Location" value={t.location} onChange={(location) => update({ location })} />
              <TextField label="Initials" value={t.avatar} onChange={(avatar) => update({ avatar: avatar.slice(0, 2) })} />
              <Field label="Rating">
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={t.rating}
                  onChange={(e) => update({ rating: Math.min(5, Math.max(1, Number(e.target.value) || 5)) })}
                />
              </Field>
              <TextField label="Quote" value={t.text} onChange={(text) => update({ text })} multiline rows={2} className="sm:col-span-4" />
            </div>
          )}
        />
      </Block>
    </div>
  );
}

function ShopGroup() {
  return (
    <div className="space-y-8">
      <Block title="Shop hero">
        <ObjectFields
          k="shopHero"
          fields={[
            { key: "eyebrow", label: "Eyebrow" },
            { key: "title", label: "Title" },
            { key: "description", label: "Description", multiline: true },
            { key: "primaryCta", label: "Primary button" },
            { key: "secondaryCta", label: "Secondary button" },
            { key: "image", label: "Hero image", image: true },
          ]}
        />
      </Block>
      <Block title="Sidebar care card">
        <ObjectFields
          k="shopSidebar"
          fields={[
            { key: "careTitle", label: "Title" },
            { key: "readMoreLabel", label: "Link label" },
            { key: "careBody", label: "Body", multiline: true },
          ]}
        />
      </Block>
    </div>
  );
}

function CartGroup() {
  return (
    <ObjectFields
      k="cart"
      fields={[
        { key: "title", label: "Page title" },
        { key: "checkoutButton", label: "Checkout button" },
        { key: "emptyMessage", label: "Empty-bag message", multiline: true },
        { key: "emptyCta", label: "Empty-bag button" },
        { key: "subtotalLabel", label: "Subtotal label" },
        { key: "shippingLabel", label: "Shipping label" },
        { key: "taxLabel", label: "Tax label" },
      ]}
    />
  );
}

function AboutGroup() {
  const { config } = useSiteConfig();
  const patch = useObjectPatch();
  return (
    <div className="space-y-8">
      <Block title="Hero">
        <ObjectFields
          k="about"
          fields={[
            { key: "heroTitle", label: "Title" },
            { key: "heroSubtitle", label: "Subtitle" },
            { key: "heroImage", label: "Hero image", image: true },
          ]}
        />
      </Block>
      <Block title="Our roots">
        <ObjectFields
          k="about"
          fields={[
            { key: "rootsTitle", label: "Title", wide: true },
            { key: "rootsP1", label: "Paragraph 1", multiline: true },
            { key: "rootsP2", label: "Paragraph 2", multiline: true },
            { key: "rootsImage", label: "Image", image: true },
          ]}
        />
      </Block>
      <Block title="Stats" description="Numbers count up when the section scrolls into view.">
        <ListEditor
          items={config.about.stats}
          onChange={(stats) => patch("about", { stats })}
          newItem={() => ({ end: 100, suffix: "+", label: "New stat" })}
          addLabel="Add stat"
          title={(s) => `${s.end}${s.suffix} ${s.label}`}
          render={(s, update) => (
            <div className="grid gap-3 sm:grid-cols-[110px_80px_1fr]">
              <Field label="Number">
                <Input type="number" value={s.end} onChange={(e) => update({ end: Number(e.target.value) || 0 })} />
              </Field>
              <TextField label="Suffix" value={s.suffix} onChange={(suffix) => update({ suffix })} />
              <TextField label="Label" value={s.label} onChange={(label) => update({ label })} />
            </div>
          )}
        />
      </Block>
    </div>
  );
}

function FooterGroup() {
  const { config, patchConfig } = useSiteConfig();
  return (
    <div className="space-y-8">
      <Block title="Footer text">
        <ObjectFields
          k="footer"
          fields={[
            { key: "tagline", label: "Tagline", multiline: true },
            { key: "newsletterEyebrow", label: "Newsletter eyebrow" },
            { key: "copyrightLine", label: "Copyright line" },
          ]}
        />
      </Block>
      <Block title="Link columns">
        <ListEditor
          items={config.footerColumns}
          onChange={(footerColumns) => patchConfig({ footerColumns })}
          newItem={() => ({ title: "New column", links: [] })}
          addLabel="Add column"
          title={(c) => `${c.title} · ${c.links.length} links`}
          render={(col, update) => (
            <div className="space-y-3">
              <TextField label="Column title" value={col.title} onChange={(title) => update({ title })} />
              <div className="space-y-2">
                {col.links.map((l, i) => (
                  <div key={i} className="flex items-end gap-2">
                    <TextField
                      label={i === 0 ? "Label" : ""}
                      value={l.label}
                      className="flex-1"
                      onChange={(label) => update({ links: col.links.map((x, j) => (j === i ? { ...x, label } : x)) })}
                    />
                    <TextField
                      label={i === 0 ? "Link" : ""}
                      value={l.href}
                      className="flex-1"
                      onChange={(href) => update({ links: col.links.map((x, j) => (j === i ? { ...x, href } : x)) })}
                    />
                    <IconButton
                      icon="trash"
                      label="Remove link"
                      tone="danger"
                      className="mb-1"
                      onClick={() => update({ links: col.links.filter((_, j) => j !== i) })}
                    />
                  </div>
                ))}
                <Button size="sm" variant="ghost" icon="plus" onClick={() => update({ links: [...col.links, { label: "New link", href: "/" }] })}>
                  Add link
                </Button>
              </div>
            </div>
          )}
        />
      </Block>
    </div>
  );
}

const GROUPS: Group[] = [
  { id: "brand", label: "Brand & colours", description: "Store name, announcement bar, colours and pricing.", page: "/", render: () => <BrandGroup /> },
  { id: "nav", label: "Navigation", description: "Links in the top menu.", page: "/", render: () => <NavigationGroup /> },
  { id: "home", label: "Home page", description: "Hero, featured strip and newsletter.", page: "/", render: () => <HomeGroup /> },
  { id: "occasions", label: "Occasions", description: "The shop-by-occasion grid on the home page.", page: "/", render: () => <OccasionsGroup /> },
  { id: "why", label: "Why us & trust", description: "Reasons to buy and trust badges.", page: "/", render: () => <WhyGroup /> },
  { id: "testimonials", label: "Testimonials", description: "Customer reviews on the home page.", page: "/", render: () => <TestimonialsGroup /> },
  { id: "shop", label: "Shop page", description: "Shop hero and sidebar.", page: "/shop", render: () => <ShopGroup /> },
  { id: "cart", label: "Cart page", description: "Shopping bag labels and empty state.", page: "/cart", render: () => <CartGroup /> },
  { id: "about", label: "About page", description: "Your story, images and stats.", page: "/about", render: () => <AboutGroup /> },
  { id: "footer", label: "Footer", description: "Footer text and link columns.", page: "/", render: () => <FooterGroup /> },
];

export default function ContentSection() {
  const { exportJson, importJson, resetToDefaults } = useSiteConfig();
  const toast = useToast();
  const [groupId, setGroupId] = useState(GROUPS[0].id);
  const fileRef = useRef<HTMLInputElement>(null);
  const group = GROUPS.find((g) => g.id === groupId) ?? GROUPS[0];

  const download = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `site-content-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Content exported");
  };

  const upload = async (file: File) => {
    const res = importJson(await file.text());
    if (res.ok) toast("Content imported");
    else toast(`Import failed: ${res.error}`, "error");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Site content"
        description="Edit the words, images and colours on your storefront. Changes save automatically."
        actions={
          <>
            <Button icon="download" onClick={download}>
              Export
            </Button>
            <Button icon="upload" onClick={() => fileRef.current?.click()}>
              Import
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
                e.target.value = "";
              }}
            />
            <Button
              variant="danger"
              icon="reset"
              onClick={() => {
                if (confirm("Reset all site content and products to the built-in defaults? Export first if you want a backup.")) {
                  resetToDefaults();
                  toast("Content reset to defaults");
                }
              }}
            >
              Reset
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        {/* Group picker */}
        <nav className="lg:sticky lg:top-6 lg:self-start">
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm lg:hidden"
            aria-label="Content group"
          >
            {GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
          <ul className="hidden space-y-0.5 lg:block">
            {GROUPS.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  onClick={() => setGroupId(g.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    g.id === groupId ? "bg-white font-semibold text-stone-900 shadow-sm ring-1 ring-stone-200" : "text-stone-600 hover:bg-white/70"
                  }`}
                >
                  {g.label}
                  {g.id === groupId && <Icon name="chevronRight" className="w-4 h-4 text-stone-400" />}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-stone-900">{group.label}</h2>
              <p className="text-sm text-stone-500">{group.description}</p>
            </div>
            {group.page && (
              <a
                href={group.page}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b90064] hover:underline"
              >
                Open page <Icon name="external" className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <div className="p-6">{group.render()}</div>
          <div className="flex items-center gap-2 border-t border-stone-100 px-6 py-3 text-xs text-stone-500">
            <Icon name="check" className="w-3.5 h-3.5 text-emerald-500" />
            Saved automatically. Open storefront tabs update live.
          </div>
        </Card>
      </div>
    </div>
  );
}
