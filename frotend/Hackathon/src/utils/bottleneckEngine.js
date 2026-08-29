/**
 * bottleneckEngine.js
 *
 * Pure frontend bottleneck calculation utilities.
 * No API calls. No hardcoded UI values.
 * All values are derived from the queue state object.
 *
 * Queue State shape:
 * {
 *   resources: [{ id, name, capacityPercent, maxSlots, usedSlots, available }],
 *   patients:  [{ id, token, name, priority, assignedResource, position, estimatedWait }],
 *   detectedAt: ISO string | null
 * }
 */

// ─── Constants ───────────────────────────────────────────────────────────────

/** A resource is considered "overloaded" at or above this threshold */
export const BOTTLENECK_THRESHOLD = 90;

// ─── Detection ────────────────────────────────────────────────────────────────

/**
 * Determines whether there is an active bottleneck in the given queue state.
 *
 * Rule:
 *   IF any resource capacity >= BOTTLENECK_THRESHOLD
 *   AND patients are waiting
 *   THEN active bottleneck = true
 */
export function detectBottleneck(queueState) {
  const { resources, patients } = queueState;
  if (!resources?.length || !patients?.length) return false;
  const hasOverloaded = resources.some((r) => r.capacityPercent >= BOTTLENECK_THRESHOLD);
  const hasPatientsWaiting = patients.length > 0;
  return hasOverloaded && hasPatientsWaiting;
}

export function getOverloadedResources(queueState) {
  return (queueState.resources || []).filter(
    (r) => r.capacityPercent >= BOTTLENECK_THRESHOLD
  );
}

export function getAvailableResources(queueState) {
  return (queueState.resources || []).filter(
    (r) => r.capacityPercent < BOTTLENECK_THRESHOLD && r.available
  );
}

// ─── Metrics ──────────────────────────────────────────────────────────────────

/**
 * Derives key metrics from the current queue state.
 */
export function computeMetrics(queueState) {
  const { resources, patients } = queueState;
  const waitingCount = patients?.length ?? 0;

  const overloaded = getOverloadedResources(queueState);
  const available = getAvailableResources(queueState);

  const overloadedResource = overloaded[0] ?? null;
  const alternativeResource = available[0] ?? null;
  const hasAlternative = available.length > 0;

  const overloadPercent = overloadedResource?.capacityPercent ?? 0;
  const excess = Math.max(0, overloadPercent - 80);
  const estimatedDelay = Math.round(5 + waitingCount * 2 + excess * 0.3);

  let severity = 'low';
  if (overloadPercent >= 95) severity = 'high';
  else if (overloadPercent >= 85) severity = 'medium';

  return {
    waitingCount,
    estimatedDelay,
    overloadedResource,
    alternativeResource,
    hasAlternative,
    severity,
  };
}

// ─── Recommendation Generation ────────────────────────────────────────────────

/**
 * Generates SmartQueue recommendations based on the current queue state.
 */
export function generateRecommendations(queueState) {
  const metrics = computeMetrics(queueState);
  const { overloadedResource, alternativeResource, hasAlternative, waitingCount, estimatedDelay } = metrics;

  const overloadName = overloadedResource?.name ?? 'Primary Resource';
  const altName = alternativeResource?.name ?? 'Alternative Resource';
  const altCapacity = alternativeResource?.capacityPercent ?? 0;
  const altFreeSlots = Math.round(
    ((100 - altCapacity) / 100) * (alternativeResource?.maxSlots ?? 10)
  );
  const urgentPatients = (queueState.patients || []).filter((p) => p.priority === 'urgent').length;
  const redirectable = Math.min(altFreeSlots, waitingCount);

  const recs = [];

  if (hasAlternative) {
    recs.push({
      id: 'r-redirect',
      action: 'redirect',
      label: `Redirect ${redirectable} eligible patient${redirectable !== 1 ? 's' : ''} from ${overloadName} to ${altName} (${100 - altCapacity}% capacity free)`,
      feasible: true,
      detail: `${altName} currently has ~${altFreeSlots} free slot${altFreeSlots !== 1 ? 's' : ''}. SmartQueue will route non-urgent patients there first.`,
    });
  } else {
    recs.push({
      id: 'r-redirect',
      action: 'redirect',
      label: `No redirect possible — ${overloadName} is the only available resource`,
      feasible: false,
      detail: 'All alternative resources are at capacity.',
    });
  }

  if (urgentPatients > 0) {
    recs.push({
      id: 'r-prioritize',
      action: 'prioritize',
      label: `Prioritize ${urgentPatients} urgent/high-risk patient${urgentPatients !== 1 ? 's' : ''} to front of queue`,
      feasible: true,
      detail: `${urgentPatients} patient${urgentPatients !== 1 ? 's are' : ' is'} flagged urgent and will move ahead of routine cases.`,
    });
  } else {
    recs.push({
      id: 'r-prioritize',
      action: 'prioritize',
      label: 'Rebalance queue by clinical priority (urgent → standard → routine)',
      feasible: true,
      detail: 'SmartQueue will re-sort the waiting list by priority to ensure critical patients are not delayed.',
    });
  }

  recs.push({
    id: 'r-notify',
    action: 'notify',
    label: `Notify all ${waitingCount} affected patients of ~${estimatedDelay} min estimated delay`,
    feasible: true,
    detail: 'Patients receive an in-app and SMS notification with their updated wait time.',
  });

  recs.push({
    id: 'r-eta',
    action: 'eta',
    label: 'Recalculate ETAs for downstream stages (pharmacy, discharge)',
    feasible: true,
    detail: 'Downstream departments will be alerted to prepare and avoid cascading delays.',
  });

  return recs;
}

// ─── Action: Approve ──────────────────────────────────────────────────────────

/**
 * Simulates SmartQueue rebalancing the queue after staff approval.
 * Returns a NEW queue state — original is not mutated.
 */
export function applyApprovedAction(queueState) {
  const { resources, patients } = queueState;
  const available = getAvailableResources(queueState);
  const overloaded = getOverloadedResources(queueState);

  if (!available.length || !overloaded.length) {
    return { ...queueState };
  }

  const altResource = available[0];
  const overloadedResource = overloaded[0];

  const altFreeSlots = Math.round(
    ((100 - altResource.capacityPercent) / 100) * (altResource.maxSlots ?? 10)
  );

  const eligiblePatients = patients
    .filter((p) => p.assignedResource === overloadedResource.id && p.priority !== 'urgent')
    .slice(0, altFreeSlots);

  const redirectCount = eligiblePatients.length;
  const eligibleIds = new Set(eligiblePatients.map((p) => p.id));

  const updatedPatients = patients
    .map((p) =>
      eligibleIds.has(p.id) ? { ...p, assignedResource: altResource.id } : p
    )
    .map((p, idx) => ({ ...p, position: idx + 1 }));

  const updatedResources = resources.map((r) => {
    if (r.id === overloadedResource.id) {
      const newUsed = Math.max(0, (r.usedSlots ?? r.maxSlots) - redirectCount);
      const newPct = Math.round((newUsed / (r.maxSlots ?? 10)) * 100);
      return { ...r, usedSlots: newUsed, capacityPercent: newPct, available: newPct < 100 };
    }
    if (r.id === altResource.id) {
      const newUsed = Math.min(r.maxSlots ?? 10, (r.usedSlots ?? 0) + redirectCount);
      const newPct = Math.round((newUsed / (r.maxSlots ?? 10)) * 100);
      return { ...r, usedSlots: newUsed, capacityPercent: newPct, available: newPct < 100 };
    }
    return r;
  });

  return {
    ...queueState,
    resources: updatedResources,
    patients: updatedPatients,
    lastAction: {
      type: 'rebalance',
      redirectCount,
      from: overloadedResource.name,
      to: altResource.name,
      at: new Date().toISOString(),
    },
  };
}

// ─── Action: Monitor ──────────────────────────────────────────────────────────

/**
 * Recalculates the queue state — simulates 1 patient completing service (natural throughput).
 */
export function refreshMonitor(queueState) {
  const { patients, resources } = queueState;
  if (!patients.length) return queueState;

  const overloaded = getOverloadedResources(queueState);
  if (!overloaded.length) return queueState;

  const completedId = patients[0]?.id;
  const updatedPatients = patients
    .filter((p) => p.id !== completedId)
    .map((p, idx) => ({ ...p, position: idx + 1 }));

  const updatedResources = resources.map((r) => {
    if (r.id === overloaded[0].id) {
      const newUsed = Math.max(0, (r.usedSlots ?? r.maxSlots) - 1);
      const newPct = Math.round((newUsed / (r.maxSlots ?? 10)) * 100);
      return { ...r, usedSlots: newUsed, capacityPercent: newPct, available: newPct < 100 };
    }
    return r;
  });

  return { ...queueState, resources: updatedResources, patients: updatedPatients };
}

// ─── Root cause text ──────────────────────────────────────────────────────────

export function getRootCause(queueState) {
  const overloaded = getOverloadedResources(queueState);
  if (!overloaded.length) return 'No active bottleneck detected.';
  const names = overloaded.map((r) => r.name).join(' and ');
  const pct = overloaded.map((r) => `${r.capacityPercent}%`).join(', ');
  const count = queueState.patients?.length ?? 0;
  return `${names} ${overloaded.length > 1 ? 'are' : 'is'} operating at ${pct} capacity with ${count} patient${count !== 1 ? 's' : ''} in the waiting queue, causing significant processing delays.`;
}

export function getExpectedBenefit(beforeState, afterState) {
  const before = computeMetrics(beforeState);
  const after = computeMetrics(afterState);
  const savedTime = Math.max(0, before.estimatedDelay - after.estimatedDelay);
  const altName = getAvailableResources(beforeState)[0]?.name ?? 'alternative resource';
  const overloadId = getOverloadedResources(beforeState)[0]?.id;
  const redirected = overloadId
    ? (beforeState.patients || []).filter((p) => p.assignedResource === overloadId).length -
      (afterState.patients || []).filter((p) => p.assignedResource === overloadId).length
    : 0;

  if (savedTime > 0) {
    return `Estimated wait time will drop from ~${before.estimatedDelay} min to ~${after.estimatedDelay} min — saving ~${savedTime} minutes per patient.${redirected > 0 ? ` ${redirected} patients redirected to ${altName}.` : ''}`;
  }
  return 'Queue rebalancing will reduce congestion and improve overall patient flow.';
}

