# CodeRabbit SBOM Security Demo

This repository is a small, self-contained example used to demonstrate
**CodeRabbit's SBOM (Software Bill of Materials) security scanning**.

It intentionally ships two tiny services with a couple of outdated,
CVE-affected dependencies, plus pre-generated CycloneDX SBOMs, so a
CodeRabbit security scan has real, reproducible findings to surface.

> ⚠️ **Do not deploy this code.** The dependency versions below are pinned
> on purpose to known-vulnerable releases so the scan has something to flag.
> This repository exists purely for demonstration/training purposes.

## Layout

```
node-service/     Minimal Express-style Node.js app with vulnerable deps
python-service/   Minimal Flask-style Python app with vulnerable deps
sbom/             Pre-generated CycloneDX SBOMs for both services
```

## What's intentionally vulnerable

| Service        | Package  | Pinned version | Known issue                              |
|----------------|----------|-----------------|-------------------------------------------|
| node-service   | lodash   | 4.17.15          | CVE-2020-8203 (prototype pollution)       |
| node-service   | minimist | 0.0.8            | CVE-2020-7598 (prototype pollution)       |
| python-service | PyYAML   | 5.1              | CVE-2020-1747 (arbitrary code execution via `full_load`) |
| python-service | requests | 2.19.1           | CVE-2018-18074 (credential leak on redirect) |

## How CodeRabbit uses the SBOM

CodeRabbit's security product ingests each service's SBOM
(`sbom/node-service.cdx.json`, `sbom/python-service.cdx.json`) to:

1. Enumerate every direct and transitive dependency with its exact version.
2. Cross-reference each component against vulnerability databases (OSV/NVD/GHSA).
3. Flag components with known CVEs directly in the PR, with severity and a
   remediation suggestion (e.g. bump `lodash` to `>=4.17.21`).
4. Track drift between the manifest (`package.json` / `requirements.txt`)
   and the SBOM so a bumped dependency that never regenerated its SBOM is
   caught before merge.

## Getting a complete vulnerability report

CodeRabbit's SBOM inventory (Syft) and dependency-vulnerability matching
(OSV) run as **separate scan targets**. To see real CVE findings instead of
an empty `known_vulnerabilities` column:

1. Trigger both the `sbom` **and** `dependencies` scan targets for this repo
   (not just `sbom` on its own) — the CSV export joins whatever the latest
   completed run of each target found, so if `dependencies` never ran you'll
   get real components listed with zero matched vulnerabilities.
2. Make sure every manifest has a **committed lockfile**. OSV's scanner reads
   lockfiles (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`,
   `requirements.txt`, `poetry.lock`, ...) and deliberately skips a bare
   `package.json` it can't extract from — a Node service without a
   `package-lock.json` will be invisible to the dependency scan even though
   Syft still lists it in the SBOM. `node-service/package-lock.json` is
   committed here for exactly this reason.

## Regenerating the SBOMs

The committed SBOMs were generated with the standard CycloneDX generators
and are checked in so the scan has something to read without a build step:

```bash
# Node
npx --yes @cyclonedx/cyclonedx-npm --output-file sbom/node-service.cdx.json node-service

# Python
pip install cyclonedx-bom
cyclonedx-py requirements python-service/requirements.txt -o sbom/python-service.cdx.json
```

## Fixing the findings

Once CodeRabbit flags the vulnerable components, the fix is a normal
dependency bump:

```bash
cd node-service && npm install lodash@^4.17.21 minimist@^1.2.6
cd python-service && pip install --upgrade "PyYAML>=5.4" "requests>=2.20.0"
```

Regenerate the SBOMs after bumping so they stay in sync with the manifests.
