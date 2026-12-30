"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  configToSections,
  contentApi,
  sectionPayloadFromConfig,
  sectionsToConfigPatch,
  type ContentSectionName,
  type ContentSectionsMap,
} from "../../lib/api";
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

type Group = { id: ContentSectionName; label: string; description: string; page?: string; render: () => ReactNode };

function BrandGroup() {
  const { config, patchConfig } = useSiteConfig();
  const patch = useObjectPatch();
  const d = config.design;
  return (
    <div className="space-y-8">
      <Block title="Identity" description="Upload a logo image and favicon, or use a fallback emoji.">
        <div className="grid gap-4 sm:grid-cols-[120px_1fr_1fr]">
          <TextField label="Logo emoji" value={config.brand.logoEmoji} onChange={(logoEmoji) => patch("brand", { logoEmoji })} placeholder="🌸" />
          <TextField label="Store name" value={config.brand.name} onChange={(name) => patch("brand", { name })} />
          <TextField label="Tagline" value={config.brand.tagline} onChange={(tagline) => patch("brand", { tagline })} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <ImageField
            label="Logo image"
            value={config.brand.logoImage ?? ""}
            onChange={(logoImage) => patch("brand", { logoImage })}
          />
          <ImageField
            label="Footer logo image"
            value={config.brand.footerLogoImage ?? ""}
            onChange={(footerLogoImage) => patch("brand", { footerLogoImage })}
          />
          <ImageField
            label="Favicon"
            value={config.brand.favicon ?? ""}
            onChange={(favicon) => patch("brand", { favicon })}
          />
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
        <label className="flex w-fit cursor-pointer items-center gap-2.5 rounded-lg border border-stone-200 bg-stone-50/60 px-4 py-3 text-sm font-medium text-stone-700">
          <input
            type="checkbox"
            checked={config.pricing.showPrice !== false}
            onChange={(e) => patch("pricing", { showPrice: e.target.checked })}
            className="h-4 w-4 rounded border-stone-300 text-[#b90064] focus:ring-[#b90064]"
          />
          Show prices on storefront (Shop &amp; Featured Products)
        </label>
      </Block>
    </div>
  );
}

function NavigationGroup() {
  const { config, patchConfig } = useSiteConfig();
  return (
    <div className="space-y-6">
      <Block title="Announcement bar">
        <TextField
          label="Announcement"
          hint="Shown above the navigation on every page."
          value={config.announcement}
          onChange={(announcement) => patchConfig({ announcement })}
        />
      </Block>
      <Block title="Menu links">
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
      </Block>
    </div>
  );
}

function HomeGroup() {
  const { config } = useSiteConfig();
  const patch = useObjectPatch();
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
      <Block
        title="Atelier story section"
        description="The framed image, story copy, floating badge, stats, buttons and 3-step process on the home page."
      >
        <ObjectFields
          k="atelierStory"
          cols={3}
          fields={[
            { key: "eyebrow", label: "Eyebrow" },
            { key: "badgeValue", label: "Floating badge value" },
            { key: "badgeLabel", label: "Floating badge label" },
            { key: "titleBefore", label: "Heading prefix" },
            { key: "titleItalic", label: "Italic highlight" },
            { key: "titleAfter", label: "Heading suffix" },
            { key: "paragraph1", label: "Paragraph 1", multiline: true },
            { key: "paragraph2", label: "Paragraph 2", multiline: true },
            { key: "image", label: "Section image", image: true },
            { key: "imageAlt", label: "Image alt text", wide: true },
            { key: "primaryCtaLabel", label: "Primary button label" },
            { key: "primaryCtaHref", label: "Primary button link" },
            { key: "secondaryCtaLabel", label: "Secondary button label" },
            { key: "secondaryCtaHref", label: "Secondary button link" },
          ]}
        />
        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold text-stone-600">Stats row</p>
          <ListEditor
            items={config.atelierStory.highlights}
            onChange={(highlights) => patch("atelierStory", { highlights })}
            newItem={() => ({ value: "100%", label: "New stat" })}
            addLabel="Add stat"
            title={(h) => `${h.value} ${h.label}`}
            render={(h, update) => (
              <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                <TextField label="Value" value={h.value} onChange={(value) => update({ value })} />
                <TextField label="Label" value={h.label} onChange={(label) => update({ label })} />
              </div>
            )}
          />
        </div>
        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold text-stone-600">Craft process steps</p>
          <ListEditor
            items={config.atelierStory.steps}
            onChange={(steps) => patch("atelierStory", { steps })}
            newItem={() => ({ step: "04", title: "New step", desc: "Description" })}
            addLabel="Add step"
            title={(s) => `${s.step} ${s.title}`}
            render={(s, update) => (
              <div className="grid gap-3 sm:grid-cols-[90px_1fr]">
                <TextField label="Step" value={s.step} onChange={(step) => update({ step })} />
                <TextField label="Title" value={s.title} onChange={(title) => update({ title })} />
                <TextField label="Description" value={s.desc} onChange={(desc) => update({ desc })} multiline rows={2} className="sm:col-span-2" />
              </div>
            )}
          />
        </div>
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
      <Block
        title="FAQ section"
        description="Expandable questions and answers shown above the newsletter on the home page."
      >
        <ObjectFields
          k="faq"
          fields={[
            { key: "eyebrow", label: "Eyebrow" },
            { key: "title", label: "Title" },
            { key: "subtitle", label: "Subtitle", multiline: true },
            { key: "image", label: "Side image", image: true },
            { key: "imageAlt", label: "Image alt text", wide: true },
          ]}
        />
        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold text-stone-600">Questions &amp; answers</p>
          <ListEditor
            items={config.faq.items}
            onChange={(items) => patch("faq", { items })}
            newItem={() => ({ question: "New question?", answer: "Answer here." })}
            addLabel="Add question"
            title={(item) => item.question || "Untitled question"}
            render={(item, update) => (
              <div className="space-y-3">
                <TextField label="Question" value={item.question} onChange={(question) => update({ question })} />
                <TextField label="Answer" value={item.answer} onChange={(answer) => update({ answer })} multiline rows={2} />
              </div>
            )}
          />
        </div>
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
        { key: "description", label: "Page description", multiline: true },
        { key: "checkoutButton", label: "Checkout button" },
        { key: "emptyMessage", label: "Empty-cart message", multiline: true },
        { key: "emptyCta", label: "Empty-cart button" },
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
          cols={3}
          fields={[
            { key: "heroEyebrow", label: "Eyebrow" },
            { key: "heroTitle", label: "Title" },
            { key: "heroSubtitle", label: "Subtitle" },
            { key: "heroImage", label: "Hero image", image: true },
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
      <Block title="Mission & vision">
        <ObjectFields
          k="about"
          cols={3}
          fields={[
            { key: "missionEyebrow", label: "Eyebrow" },
            { key: "missionTitleBefore", label: "Heading prefix" },
            { key: "missionTitleItalic", label: "Italic highlight" },
            { key: "missionTitleAfter", label: "Heading suffix" },
            { key: "missionSignature", label: "Signature" },
            { key: "missionBadgeTitle", label: "Badge title" },
            { key: "missionBadgeSubtitle", label: "Badge subtitle" },
            { key: "missionP1", label: "Paragraph 1", multiline: true },
            { key: "missionP2", label: "Paragraph 2", multiline: true },
            { key: "missionImage", label: "Mission image", image: true },
          ]}
        />
      </Block>
      <Block title="Our roots">
        <ObjectFields
          k="about"
          fields={[
            { key: "rootsEyebrow", label: "Eyebrow" },
            { key: "rootsTitle", label: "Title" },
            { key: "rootsP1", label: "Paragraph 1", multiline: true },
            { key: "rootsP2", label: "Paragraph 2", multiline: true },
            { key: "rootsImage", label: "Image", image: true },
          ]}
        />
        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold text-stone-600">Roots highlights</p>
          <ListEditor
            items={config.about.rootsHighlights}
            onChange={(rootsHighlights) => patch("about", { rootsHighlights })}
            newItem={() => ({ value: "100%", label: "New highlight" })}
            addLabel="Add highlight"
            title={(h) => `${h.value} ${h.label}`}
            render={(h, update) => (
              <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                <TextField label="Value" value={h.value} onChange={(value) => update({ value })} />
                <TextField label="Label" value={h.label} onChange={(label) => update({ label })} />
              </div>
            )}
          />
        </div>
      </Block>
      <Block title="Values">
        <ObjectFields
          k="about"
          fields={[
            { key: "valuesEyebrow", label: "Eyebrow" },
            { key: "valuesTitle", label: "Title" },
          ]}
        />
        <ListEditor
          items={config.about.values}
          onChange={(values) => patch("about", { values })}
          newItem={() => ({ icon: "🌱", title: "New value", text: "Description" })}
          addLabel="Add value"
          title={(v) => `${v.icon} ${v.title}`}
          render={(v, update) => (
            <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
              <TextField label="Icon" value={v.icon} onChange={(icon) => update({ icon })} />
              <TextField label="Title" value={v.title} onChange={(title) => update({ title })} />
              <TextField label="Description" value={v.text} onChange={(text) => update({ text })} multiline rows={2} className="sm:col-span-2" />
            </div>
          )}
        />
      </Block>
      <Block title="Farm to foyer card">
        <ObjectFields
          k="about"
          fields={[
            { key: "farmEyebrow", label: "Eyebrow" },
            { key: "farmTitle", label: "Title" },
            { key: "farmDescription", label: "Description", multiline: true },
            { key: "farmImage", label: "Image", image: true },
          ]}
        />
      </Block>
      <Block title="Team">
        <ObjectFields
          k="about"
          fields={[
            { key: "teamEyebrow", label: "Eyebrow" },
            { key: "teamTitle", label: "Title" },
          ]}
        />
        <ListEditor
          items={config.about.team}
          onChange={(team) => patch("about", { team })}
          newItem={() => ({ name: "Member", role: "Role", quote: "Quote", img: "", alt: "" })}
          addLabel="Add member"
          title={(m) => `${m.name} · ${m.role}`}
          render={(m, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Name" value={m.name} onChange={(name) => update({ name })} />
              <TextField label="Role" value={m.role} onChange={(role) => update({ role })} />
              <TextField label="Quote" value={m.quote} onChange={(quote) => update({ quote })} multiline rows={2} className="sm:col-span-2" />
              <TextField label="Image alt" value={m.alt} onChange={(alt) => update({ alt })} className="sm:col-span-2" />
              <div className="sm:col-span-2">
                <ImageField label="Portrait" value={m.img} onChange={(img) => update({ img })} />
              </div>
            </div>
          )}
        />
      </Block>
      <Block title="Newsletter call-to-action">
        <ObjectFields
          k="about"
          cols={3}
          fields={[
            { key: "ctaEyebrow", label: "Eyebrow" },
            { key: "ctaTitle", label: "Title" },
            { key: "ctaButtonLabel", label: "Button label" },
            { key: "ctaDescription", label: "Description", multiline: true },
            { key: "ctaSuccessMessage", label: "Success message", wide: true },
          ]}
        />
      </Block>
    </div>
  );
}

function ContactGroup() {
  const { config } = useSiteConfig();
  const patch = useObjectPatch();
  return (
    <div className="space-y-8">
      <Block title="Hero">
        <ObjectFields
          k="contact"
          fields={[
            { key: "eyebrow", label: "Eyebrow" },
            { key: "title", label: "Title" },
            { key: "description", label: "Description", multiline: true },
            { key: "heroImage", label: "Hero image", image: true },
            { key: "heroImageAlt", label: "Image alt text", wide: true },
          ]}
        />
      </Block>
      <Block title="Form & studio info">
        <ObjectFields
          k="contact"
          cols={3}
          fields={[
            { key: "formTitle", label: "Form title" },
            { key: "submitLabel", label: "Submit button" },
            { key: "sidebarTitle", label: "Sidebar title" },
            { key: "addressLabel", label: "Address heading" },
            { key: "addressLine1", label: "Address line 1" },
            { key: "addressLine2", label: "Address line 2" },
            { key: "phoneLabel", label: "Phone heading" },
            { key: "phone", label: "Phone number" },
            { key: "hoursLabel", label: "Hours heading" },
            { key: "dispatchEyebrow", label: "Dispatch eyebrow" },
            { key: "dispatchNote", label: "Dispatch note", multiline: true },
          ]}
        />
      </Block>
      <Block title="Boutique hours">
        <ListEditor
          items={config.contact.hours}
          onChange={(hours) => patch("contact", { hours })}
          newItem={() => ({ day: "Mon — Fri", time: "09:00 — 18:00" })}
          addLabel="Add hours row"
          title={(h) => `${h.day} · ${h.time}`}
          render={(h, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Day" value={h.day} onChange={(day) => update({ day })} />
              <TextField label="Time" value={h.time} onChange={(time) => update({ time })} />
            </div>
          )}
        />
      </Block>
      <Block title="Bottom event CTA">
        <ObjectFields
          k="contact"
          cols={3}
          fields={[
            { key: "footerCtaPrefix", label: "Prefix text" },
            { key: "footerCtaLabel", label: "Link label" },
            { key: "footerCtaHref", label: "Link URL" },
          ]}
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
      <Block title="Legal links">
        <ListEditor
          items={config.footer.legalLinks ?? []}
          onChange={(legalLinks) => patchConfig({ footer: { ...config.footer, legalLinks } })}
          newItem={() => ({ label: "Policy", href: "#" })}
          addLabel="Add legal link"
          title={(l) => l.label || "Untitled"}
          render={(l, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Label" value={l.label} onChange={(label) => update({ label })} />
              <TextField label="Link" value={l.href} onChange={(href) => update({ href })} />
            </div>
          )}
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
  { id: "brand", label: "Brand & colours", description: "Store name, logo, favicon, announcement bar, colours and pricing.", page: "/", render: () => <BrandGroup /> },
  { id: "navigation", label: "Navigation", description: "Announcement bar and links in the top menu.", page: "/", render: () => <NavigationGroup /> },
  { id: "home", label: "Home page", description: "Hero, Atelier story, featured strip, FAQ and newsletter.", page: "/", render: () => <HomeGroup /> },
  { id: "occasions", label: "Occasions", description: "The shop-by-occasion grid on the home page.", page: "/", render: () => <OccasionsGroup /> },
  { id: "trust", label: "Why us & trust", description: "Reasons to buy and trust badges.", page: "/", render: () => <WhyGroup /> },
  { id: "testimonials", label: "Testimonials", description: "Customer reviews on the home page.", page: "/", render: () => <TestimonialsGroup /> },
  { id: "shop", label: "Shop page", description: "Shop hero and sidebar.", page: "/shop", render: () => <ShopGroup /> },
  { id: "cart", label: "Cart page", description: "Cart page heading, description, labels, and empty state.", page: "/cart", render: () => <CartGroup /> },
  { id: "about", label: "About page", description: "Story, mission, values, team, images and stats.", page: "/about", render: () => <AboutGroup /> },
  { id: "contact", label: "Contact page", description: "Hero, form text, address, phone and hours.", page: "/contact", render: () => <ContactGroup /> },
  { id: "footer", label: "Footer", description: "Footer text, legal links and link columns.", page: "/", render: () => <FooterGroup /> },
];

export default function ContentSection() {
  const { config, patchConfig, exportJson, importJson, resetToDefaults, reloadFromApi } = useSiteConfig();
  const toast = useToast();
  const [groupId, setGroupId] = useState<ContentSectionName>(GROUPS[0].id);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [draftStatus, setDraftStatus] = useState<string>("Loading draft…");
  const fileRef = useRef<HTMLInputElement>(null);
  const group = GROUPS.find((g) => g.id === groupId) ?? GROUPS[0];

  useEffect(() => {
    let active = true;
    contentApi
      .getDraft()
      .then((res) => {
        if (!active) return;
        const patch = sectionsToConfigPatch(res.data);
        if (Object.keys(patch).length > 0) patchConfig(patch);
        setDraftStatus(
          res.publishedAt
            ? `Last published ${new Date(res.publishedAt).toLocaleString("en-IN")}`
            : "Not published yet — click Publish live after saving."
        );
      })
      .catch((err) => {
        if (active) setDraftStatus(err instanceof Error ? err.message : "Could not load draft");
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveSection = async () => {
    setSaving(true);
    try {
      const payload = sectionPayloadFromConfig(group.id, config);
      await contentApi.updateSection(group.id, payload);
      // Keep announcement synced between brand and navigation sections
      if (group.id === "brand") {
        await contentApi.updateSection("navigation", sectionPayloadFromConfig("navigation", config));
      } else if (group.id === "navigation") {
        await contentApi.updateSection("brand", sectionPayloadFromConfig("brand", config));
      }
      toast(`Saved “${group.label}” draft`);
      setDraftStatus("Draft saved — click Publish live to update the storefront.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save section", "error");
    } finally {
      setSaving(false);
    }
  };

  const publishLive = async () => {
    setPublishing(true);
    try {
      // Save every section (not just the active tab) before publishing
      await contentApi.replaceDraft(configToSections(config));
      const res = await contentApi.publish();
      await reloadFromApi();
      setDraftStatus(
        res.publishedAt
          ? `Published live ${new Date(res.publishedAt).toLocaleString("en-IN")}`
          : "Published live"
      );
      toast("Site content published live");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Publish failed", "error");
    } finally {
      setPublishing(false);
    }
  };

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
    const text = await file.text();
    const res = importJson(text);
    if (!res.ok) return toast(`Import failed: ${res.error}`, "error");

    try {
      const parsed = JSON.parse(text) as Partial<SiteConfig>;
      const sections: Partial<ContentSectionsMap> = configToSections({ ...config, ...parsed });
      await contentApi.replaceDraft(sections);
      setDraftStatus("Imported to draft — click Publish live to update storefront.");
      toast("Content imported to draft");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to save imported draft", "error");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Site content"
        description="Edit sections, save your draft to MongoDB, then publish to update the live storefront."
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
                if (f) void upload(f);
                e.target.value = "";
              }}
            />
            <Button
              variant="secondary"
              icon="reset"
              onClick={() => {
                resetToDefaults();
                toast("Reloaded published content from backend");
              }}
            >
              Reload
            </Button>
            <Button variant="primary" icon="check" disabled={publishing} onClick={() => void publishLive()}>
              {publishing ? "Publishing…" : "Publish live"}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        {/* Group picker */}
        <nav className="lg:sticky lg:top-6 lg:self-start">
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value as ContentSectionName)}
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
            <div className="flex items-center gap-3">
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
              <Button size="sm" variant="secondary" disabled={saving} onClick={() => void saveSection()}>
                {saving ? "Saving…" : "Save section"}
              </Button>
            </div>
          </div>
          <div className="p-6">{group.render()}</div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 px-6 py-3 text-xs text-stone-500">
            <span className="flex items-center gap-2">
              <Icon name="check" className="w-3.5 h-3.5 text-emerald-500" />
              {draftStatus}
            </span>
            <button
              type="button"
              onClick={() => void publishLive()}
              disabled={publishing}
              className="font-semibold text-[#b90064] hover:underline disabled:opacity-50"
            >
              {publishing ? "Publishing…" : "Publish draft live →"}
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
