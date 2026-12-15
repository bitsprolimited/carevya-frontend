"use client";

import type { ReactNode } from "react";
import type {
  AdminBookingStatusSlice,
  AdminBookingValuePoint,
  AdminCareTypeShare,
  AdminSignupMonth,
  AdminTopArea,
} from "@/features/admin-dashboard/data/mock";
import { cn } from "@/lib/utils";

function EmptyChart({ label = "No data for this period." }: { label?: string }) {
  return <p className="mt-6 text-sm text-navy/45">{label}</p>;
}

function Card({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-sm",
        className,
      )}
    >
      <h3 className="text-sm font-semibold text-navy">{title}</h3>
      {children}
    </section>
  );
}

export function BookingValueChart({
  series,
  totalPaidLabel,
  changeLabel,
}: {
  series: AdminBookingValuePoint[];
  totalPaidLabel: string;
  changeLabel: string;
}) {
  const totalsOnly = series.length === 1;
  const totals = totalsOnly ? series[0] : null;
  const max = Math.max(1, ...series.map((point) => point.value));
  const width = 320;
  const height = 140;
  const padX = 8;
  const padY = 16;
  const points = series.map((point, index) => {
    const x =
      padX + (index / Math.max(series.length - 1, 1)) * (width - padX * 2);
    const y =
      height - padY - (point.value / max) * (height - padY * 2);
    return { ...point, x, y };
  });
  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const area = `${line} L ${points[points.length - 1]?.x ?? 0} ${height} L ${points[0]?.x ?? 0} ${height} Z`;
  const highlight = points[points.length - 1];
  const axisLabels =
    series.length > 8
      ? [series[0], series[Math.floor(series.length / 2)], series[series.length - 1]].filter(
          Boolean,
        )
      : series;

  return (
    <Card title="Booking value" className="min-h-[17rem]">
      <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[0.6875rem] text-navy/45">Total paid</p>
          <p className="text-xl font-bold tracking-tight text-navy">
            {totalPaidLabel}
          </p>
        </div>
        {changeLabel ? (
          <p className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            {changeLabel}
          </p>
        ) : null}
      </div>

      {series.length === 0 ? <EmptyChart /> : null}

      {totals ? (
        <div className="mt-6 space-y-3">
          <p className="text-3xl font-bold tracking-tight text-brand-blue">
            {totals.bookings}
          </p>
          <p className="text-sm text-navy/55">
            bookings · {totals.month}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-[#EEF2F7]">
            <div
              className="h-full rounded-full bg-brand-blue"
              style={{ width: totals.value > 0 || totals.bookings > 0 ? "100%" : "0%" }}
            />
          </div>
        </div>
      ) : (
        <div className={cn("relative mt-4", series.length === 0 && "hidden")}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-36 w-full"
            role="img"
            aria-label="Booking value over recent months"
          >
            <defs>
              <linearGradient id="admin-booking-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path d={area} fill="url(#admin-booking-fill)" />
            <path
              d={line}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {highlight ? (
              <>
                <circle
                  cx={highlight.x}
                  cy={highlight.y}
                  r="4.5"
                  fill="#3B82F6"
                  stroke="white"
                  strokeWidth="2"
                />
                <foreignObject
                  x={Math.min(highlight.x - 58, width - 120)}
                  y={Math.max(highlight.y - 58, 0)}
                  width="116"
                  height="52"
                >
                  <div className="rounded-lg border border-[#E8EEF5] bg-white px-2.5 py-1.5 text-[0.625rem] shadow-sm">
                    <p className="font-semibold text-navy">
                      ₦{Math.round(highlight.value).toLocaleString("en-NG")}
                    </p>
                    <p className="text-navy/50">
                      {highlight.bookings} bookings · {highlight.month}
                    </p>
                  </div>
                </foreignObject>
              </>
            ) : null}
          </svg>
          <div className="mt-1 flex justify-between px-1 text-[0.625rem] text-navy/40">
            {axisLabels.map((point) => (
              <span key={point!.month}>{point!.month}</span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

export function BookingStatusChart({
  slices,
}: {
  slices: AdminBookingStatusSlice[];
}) {
  const adminBookingStatus = slices;
  const total = adminBookingStatus.reduce((sum, item) => sum + item.count, 0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const startOffsets = adminBookingStatus.map((_, index) =>
    adminBookingStatus
      .slice(0, index)
      .reduce((sum, item) => sum + (item.percent / 100) * circumference, 0),
  );

  return (
    <Card title="Booking status" className="min-h-[17rem]">
      {adminBookingStatus.length === 0 ? <EmptyChart /> : null}
      <div className="mt-4 flex items-center gap-5">
        <div className="relative size-[8.5rem] shrink-0">
          <svg viewBox="0 0 140 140" className="size-full -rotate-90">
            {adminBookingStatus.map((slice, index) => {
              const length = (slice.percent / 100) * circumference;
              const dashOffset = -(startOffsets[index] ?? 0);
              return (
                <circle
                  key={slice.id}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth="16"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-2xl font-bold text-navy">{total}</p>
            <p className="text-[0.625rem] text-navy/45">bookings</p>
          </div>
        </div>

        <ul className="min-w-0 flex-1 space-y-2.5">
          {adminBookingStatus.map((slice) => (
            <li
              key={slice.id}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="inline-flex min-w-0 items-center gap-2 text-navy/70">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="truncate">{slice.label}</span>
              </span>
              <span className="shrink-0 font-semibold text-navy">
                {slice.count}{" "}
                <span className="font-normal text-navy/40">
                  ({slice.percent}%)
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export function SignupsChart({ series }: { series: AdminSignupMonth[] }) {
  const adminSignupSeries = series;
  const max = Math.max(
    1,
    ...adminSignupSeries.flatMap((item) => [
      item.careseekers,
      item.caregivers,
    ]),
  );
  const totalsOnly = adminSignupSeries.length === 1;
  const totals = totalsOnly ? adminSignupSeries[0] : null;

  return (
    <Card title="New sign-ups" className="min-h-[17rem]">
      <div className="mt-2 flex items-center gap-4 text-[0.6875rem] text-navy/55">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-brand-blue" />
          Careseekers
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-emerald-500" />
          Caregivers
        </span>
      </div>

      {adminSignupSeries.length === 0 ? <EmptyChart /> : null}

      {totals ? (
        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-3xl font-bold tracking-tight text-brand-blue">
                {totals.careseekers}
              </p>
              <p className="mt-1 text-sm text-navy/55">Careseekers</p>
            </div>
            <div>
              <p className="text-3xl font-bold tracking-tight text-emerald-600">
                {totals.caregivers}
              </p>
              <p className="mt-1 text-sm text-navy/55">Caregivers</p>
            </div>
          </div>
          <div className="flex h-16 items-end gap-3">
            <div
              className="flex-1 rounded-t-md bg-brand-blue"
              style={{
                height: `${(totals.careseekers / max) * 100}%`,
                minHeight: totals.careseekers > 0 ? "0.5rem" : undefined,
              }}
              title={`${totals.careseekers} careseekers`}
            />
            <div
              className="flex-1 rounded-t-md bg-emerald-500"
              style={{
                height: `${(totals.caregivers / max) * 100}%`,
                minHeight: totals.caregivers > 0 ? "0.5rem" : undefined,
              }}
              title={`${totals.caregivers} caregivers`}
            />
          </div>
          <p className="text-xs text-navy/45">Totals for {totals.month}</p>
        </div>
      ) : (
        <div className="mt-5 flex h-36 items-end justify-between gap-3">
          {adminSignupSeries.map((item, index) => (
            <div
              key={`${item.month}-${index}`}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
            >
              <div className="flex h-28 w-full items-end justify-center gap-1">
                <div
                  className="w-3 rounded-t-md bg-brand-blue sm:w-3.5"
                  style={{
                    height: `${(item.careseekers / max) * 100}%`,
                  }}
                  title={`${item.careseekers} careseekers`}
                />
                <div
                  className="w-3 rounded-t-md bg-emerald-500 sm:w-3.5"
                  style={{
                    height: `${(item.caregivers / max) * 100}%`,
                  }}
                  title={`${item.caregivers} caregivers`}
                />
              </div>
              <span className="text-[0.625rem] text-navy/45">{item.month}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function CareTypeChart({ shares }: { shares: AdminCareTypeShare[] }) {
  return (
    <Card title="Bookings by care type" className="min-h-[17rem]">
      {shares.length === 0 ? <EmptyChart /> : null}
      <ul className="mt-5 space-y-3.5">
        {shares.map((item) => (
          <li key={item.id}>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-navy">{item.label}</span>
              <span className="text-navy/50">
                {item.count} · {item.percent}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#EEF2F7]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${item.percent}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function TopAreasList({ areas }: { areas: AdminTopArea[] }) {
  const max = Math.max(1, ...areas.map((area) => area.bookings));

  return (
    <Card title="Top areas" className="min-h-[17rem]">
      {areas.length === 0 ? <EmptyChart /> : null}
      <ul className="mt-4 space-y-3.5">
        {areas.map((area) => (
          <li key={area.name}>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-navy">{area.name}</span>
              <span className="inline-flex items-center gap-2">
                <span className="font-semibold text-navy">{area.bookings}</span>
                <span
                  className={cn(
                    "font-medium",
                    area.positive ? "text-emerald-600" : "text-danger",
                  )}
                >
                  {area.growthLabel}
                </span>
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#EEF2F7]">
              <div
                className="h-full rounded-full bg-brand-blue/80"
                style={{ width: `${(area.bookings / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
