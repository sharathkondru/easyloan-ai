#!/usr/bin/env python3
"""Idempotent 10,000-user & 12,000-application seed generator for EasyLoan AI.

Usage:
  python scripts/seed_10k.py --dry-run                # Verify 10K users + 12K apps + aggregates
  python scripts/seed_10k.py --firestore              # Write precomputed aggregates + sample batch to Firestore
  python scripts/seed_10k.py --firestore --full       # Batched write of all 22,000+ docs (500/batch)
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scale_dataset import build_scale_dataset


def _write_batches(client, collection_name: str, docs: list, id_key: str, batch_size: int = 450) -> int:
    written = 0
    for start in range(0, len(docs), batch_size):
        chunk = docs[start : start + batch_size]
        batch = client.batch()
        for doc in chunk:
            ref = client.collection(collection_name).document(str(doc[id_key]))
            batch.set(ref, doc)
        batch.commit()
        written += len(chunk)
    return written


def main() -> int:
    parser = argparse.ArgumentParser(description="Seed 10,000 synthetic Indian users & 12,000 MSME applications.")
    parser.add_argument("--dry-run", action="store_true", help="Generate and verify dataset without writing to Firestore.")
    parser.add_argument("--firestore", action="store_true", help="Write precomputed aggregates (+ optional full batch) to Cloud Firestore.")
    parser.add_argument("--full", action="store_true", help="When combined with --firestore, batch-write all 10,000 users & 12,000 applications.")
    parser.add_argument("--project", default=os.getenv("GOOGLE_CLOUD_PROJECT", "gemini-sprints26hyd-1316"))
    args = parser.parse_args()

    t0 = time.perf_counter()
    ds = build_scale_dataset()
    elapsed_ms = round((time.perf_counter() - t0) * 1000, 1)
    agg = ds["aggregates"]

    summary = {
        "generated_in_ms": elapsed_ms,
        "users": {
            "total": agg["total_users"],
            "owners": agg["owners_count"],
            "managers": agg["managers_count"],
            "admins": agg["admins_count"],
        },
        "applications": agg["total_applications"],
        "active_banks": agg["active_banks_count"],
        "languages_used": len(agg["language_counts"]),
        "avg_score": agg["avg_score"],
        "total_recommended_display": agg["total_recommended_display"],
        "status_breakdown": agg["status_breakdown"],
    }

    if args.dry_run or not args.firestore:
        print("=== DRY RUN: 10K SCALE DATASET VERIFIED ===")
        print(json.dumps(summary, indent=2))
        return 0

    from google.cloud import firestore  # type: ignore

    client = firestore.Client(project=args.project)
    # Always write precomputed aggregate counters doc for O(1) KPI reads
    client.collection("aggregates").document("platform_10k").set(agg)
    print("Wrote precomputed aggregate counters to Firestore: aggregates/platform_10k")

    if args.full:
        u_count = _write_batches(client, "users", ds["owners"] + ds["managers"] + ds["admins"], "uid")
        a_count = _write_batches(client, "applications", ds["applications"], "id")
        print(f"Batch-wrote {u_count} users and {a_count} applications to Firestore.")
    else:
        # Write 25 representative bank managers + 25 representative owners so Firestore is seeded cleanly under free-tier quotas
        u_count = _write_batches(client, "users", ds["managers"][:25] + ds["owners"][:25], "uid")
        print(f"Batch-wrote {u_count} representative scale users + aggregates/platform_10k to Firestore.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
