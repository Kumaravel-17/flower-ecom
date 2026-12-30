"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import PageLoader from "../../components/PageLoader";
import { enquiriesApi, type ApiContactEnquiry, type EnquiryStatus } from "../../lib/api";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  IconButton,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  useToast,
  type BadgeTone,
} from "../_components/ui";
import { initials } from "../_lib/store";

const ENQUIRY_STATUSES: EnquiryStatus[] = ["New", "Read", "Replied"];

const ENQUIRY_TONE: Record<EnquiryStatus, BadgeTone> = {
  New: "pink",
  Read: "blue",
  Replied: "green",
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function EnquiryModal({
  enquiry,
  onClose,
  onStatusChange,
  onDelete,
}: {
  enquiry: ApiContactEnquiry;
  onClose: () => void;
  onStatusChange: (id: string, status: EnquiryStatus) => Promise<void>;
  onDelete: (e: ApiContactEnquiry) => Promise<void>;
}) {
  const mailtoHref = `mailto:${enquiry.email}?subject=${encodeURIComponent(`Re: ${enquiry.subject || "Your enquiry"}`)}`;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={enquiry.subject || "Website Enquiry"}
      description={`Received ${formatDateTime(enquiry.createdAt)}`}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <Button variant="danger" icon="trash" onClick={() => void onDelete(enquiry)}>
            Delete
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={mailtoHref}
              onClick={() => {
                if (enquiry.status !== "Replied") void onStatusChange(enquiry._id, "Replied");
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#b90064] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9c0056]"
            >
              Reply via email
            </a>
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 rounded-xl border border-stone-200/80 bg-stone-50/70 p-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">From</p>
            <p className="mt-1 text-sm font-semibold text-stone-900">{enquiry.name}</p>
            <a href={`mailto:${enquiry.email}`} className="text-xs font-medium text-[#b90064] hover:underline break-all">
              {enquiry.email}
            </a>
          </div>
          <Field label="Status">
            <Select
              value={enquiry.status}
              onChange={(e) => void onStatusChange(enquiry._id, e.target.value as EnquiryStatus)}
            >
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">Message</p>
          <div className="whitespace-pre-wrap break-words rounded-xl border border-stone-200 bg-white p-4 text-sm leading-relaxed text-stone-700">
            {enquiry.message}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function EnquiriesSection() {
  const toast = useToast();
  const [enquiries, setEnquiries] = useState<ApiContactEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"All" | EnquiryStatus>("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<ApiContactEnquiry | null>(null);

  const loadEnquiries = useCallback(async () => {
    setError(null);
    try {
      const res = await enquiriesApi.adminList();
      setEnquiries(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load enquiries");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    enquiriesApi
      .adminList()
      .then((res) => {
        if (!active) return;
        setEnquiries(res.data);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load enquiries");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const m: Record<string, number> = { All: enquiries.length };
    for (const s of ENQUIRY_STATUSES) m[s] = enquiries.filter((e) => e.status === s).length;
    return m;
  }, [enquiries]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries
      .filter((e) => status === "All" || e.status === status)
      .filter(
        (e) =>
          !q ||
          [e.name, e.email, e.subject, e.message].some((f) => (f ?? "").toLowerCase().includes(q)),
      );
  }, [enquiries, query, status]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = visible.length === 0 ? 0 : (safePage - 1) * pageSize;
  const paginated = useMemo(
    () => visible.slice(startIndex, startIndex + pageSize),
    [visible, startIndex, pageSize],
  );

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    try {
      const res = await enquiriesApi.updateStatus(id, nextStatus);
      setEnquiries((list) => list.map((x) => (x._id === id ? res.data : x)));
      setSelected((prev) => (prev && prev._id === id ? res.data : prev));
      toast(`Marked as ${nextStatus}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update status", "error");
    }
  };

  const handleDelete = async (e: ApiContactEnquiry) => {
    if (!confirm(`Delete enquiry from “${e.name}”? This can't be undone.`)) return;
    try {
      await enquiriesApi.remove(e._id);
      setEnquiries((list) => list.filter((x) => x._id !== e._id));
      setSelected((prev) => (prev && prev._id === e._id ? null : prev));
      toast("Enquiry deleted");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not delete enquiry", "error");
    }
  };

  const openEnquiry = (e: ApiContactEnquiry) => {
    setSelected(e);
    if (e.status === "New") {
      void handleStatusChange(e._id, "Read");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enquiries"
        description="Contact form submissions saved in MongoDB and emailed to your inbox."
        actions={
          <Button icon="reset" onClick={() => void loadEnquiries()}>
            Refresh
          </Button>
        }
      />

      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <Card>
        <div className="flex flex-col gap-3 border-b border-stone-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1">
            {(["All", ...ENQUIRY_STATUSES] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatus(s);
                  setPage(1);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  status === s ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                {s}
                <span className={`ml-1.5 text-xs ${status === s ? "text-stone-300" : "text-stone-400"}`}>
                  {counts[s]}
                </span>
              </button>
            ))}
          </div>
          <SearchInput
            value={query}
            onChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            placeholder="Search name, email, subject…"
            className="lg:w-72"
          />
        </div>

        {loading ? (
          <PageLoader size="inline" label="Loading enquiries…" />
        ) : visible.length === 0 ? (
          <EmptyState
            icon="mail"
            title={enquiries.length ? "No enquiries match" : "No enquiries yet"}
            body={
              enquiries.length
                ? "Try a different search or status filter."
                : "Messages submitted on the Contact Us page will appear here."
            }
          />
        ) : (
          <>
            {/* Mobile cards */}
            <ul className="space-y-3 bg-stone-50/60 p-3 md:hidden">
              {paginated.map((e) => (
                <li
                  key={e._id}
                  onClick={() => openEnquiry(e)}
                  className="cursor-pointer rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm transition-all hover:border-pink-200 hover:shadow-md active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-50 to-pink-100 text-xs font-bold text-[#b90064] ring-1 ring-pink-200/70">
                        {initials(e.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-stone-900">{e.name}</p>
                        <p className="truncate text-xs text-stone-500">{e.email}</p>
                      </div>
                    </div>
                    <Badge tone={ENQUIRY_TONE[e.status]} dot>
                      {e.status}
                    </Badge>
                  </div>

                  <div className="mt-3 space-y-1 rounded-xl border border-stone-100 bg-stone-50/80 px-3 py-2.5">
                    <p className="truncate text-xs font-semibold text-stone-800">{e.subject || "Website Enquiry"}</p>
                    <p className="line-clamp-2 text-xs leading-relaxed text-stone-600">{e.message}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-stone-100 pt-3">
                    <span className="text-[11px] text-stone-500">{formatDateTime(e.createdAt)}</span>
                    <div className="flex items-center gap-1.5" onClick={(ev) => ev.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => openEnquiry(e)}
                        className="inline-flex h-8 items-center rounded-lg bg-pink-50 px-3 text-xs font-semibold text-[#b90064] ring-1 ring-pink-200/70 hover:bg-pink-100"
                      >
                        View
                      </button>
                      <IconButton icon="trash" label="Delete enquiry" tone="danger" onClick={() => void handleDelete(e)} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-100 text-left text-xs font-medium text-stone-500">
                    <th className="px-4 py-3 font-medium">Sender</th>
                    <th className="px-4 py-3 font-medium">Subject &amp; Message</th>
                    <th className="px-4 py-3 font-medium">Received</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="w-24 px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginated.map((e) => (
                    <tr
                      key={e._id}
                      onClick={() => openEnquiry(e)}
                      className={`cursor-pointer transition-colors hover:bg-stone-50/70 ${e.status === "New" ? "bg-pink-50/20" : ""}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-50 text-xs font-semibold text-[#b90064]">
                            {initials(e.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-stone-900">{e.name}</p>
                            <p className="truncate text-xs text-stone-500">{e.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-sm px-4 py-3">
                        <p className="truncate font-medium text-stone-900">{e.subject || "Website Enquiry"}</p>
                        <p className="truncate text-xs text-stone-500">{e.message}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-stone-500">
                        {formatDateTime(e.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={ENQUIRY_TONE[e.status]} dot>
                          {e.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          <IconButton icon="eye" label="View enquiry" onClick={() => openEnquiry(e)} />
                          <IconButton icon="trash" label="Delete enquiry" tone="danger" onClick={() => void handleDelete(e)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <Pagination
          total={visible.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          itemLabel="enquiry"
          itemLabelPlural="enquiries"
        />
      </Card>

      {selected && (
        <EnquiryModal
          enquiry={selected}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
