import React from "react";

const WARRANTY_STYLES = {
  ACTIVE: "bg-status-active/10 text-status-active",
  EXPIRING_SOON: "bg-status-warning/15 text-status-warning",
  EXPIRED: "bg-status-expired/10 text-status-expired",
  VOID: "bg-black/5 text-ink-700",
};

const CLAIM_STYLES = {
  OPEN: "bg-status-info/10 text-status-info",
  IN_PROGRESS: "bg-status-warning/15 text-status-warning",
  RESOLVED: "bg-status-active/10 text-status-active",
  REJECTED: "bg-status-expired/10 text-status-expired",
};

const PRIORITY_STYLES = {
  LOW: "bg-black/5 text-ink-700",
  MEDIUM: "bg-status-info/10 text-status-info",
  HIGH: "bg-status-warning/15 text-status-warning",
  URGENT: "bg-status-expired/10 text-status-expired",
};

function label(value) {
  return value.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

export function WarrantyStatusBadge({ status }) {
  return <span className={`badge ${WARRANTY_STYLES[status] || WARRANTY_STYLES.VOID}`}>{label(status)}</span>;
}

export function ClaimStatusBadge({ status }) {
  return <span className={`badge ${CLAIM_STYLES[status] || CLAIM_STYLES.OPEN}`}>{label(status)}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.MEDIUM}`}>{label(priority)}</span>;
}
