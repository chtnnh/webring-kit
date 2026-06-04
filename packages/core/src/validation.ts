import type { Maintainer, RingManifest, RingSite } from "./types.js";
import { parseHttpUrl } from "./url.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertString(value: unknown, name: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${name} must be a non-empty string`);
  }
  return value.trim();
}

function optionalString(value: unknown, name: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  return assertString(value, name);
}

function validateHttpUrl(value: unknown, name: string): string | undefined {
  const maybe = optionalString(value, name);
  if (!maybe) return undefined;
  return parseHttpUrl(maybe).toString();
}

function validateTags(value: unknown): string[] | undefined {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value)) throw new Error("site.tags must be an array");
  return value.map((tag, index) => assertString(tag, `site.tags[${index}]`));
}

function validateMaintainer(value: unknown, index: number): Maintainer {
  if (!isRecord(value))
    throw new Error(`maintainers[${index}] must be an object`);
  const out: Maintainer = {
    name: assertString(value.name, `maintainers[${index}].name`),
  };
  const url = validateHttpUrl(value.url, `maintainers[${index}].url`);
  const email = optionalString(value.email, `maintainers[${index}].email`);
  if (url) out.url = url;
  if (email) out.email = email;
  return out;
}

export class RingValidator {
  validateSite(value: unknown, index = 0): RingSite {
    if (!isRecord(value)) throw new Error(`sites[${index}] must be an object`);

    const site: RingSite = {
      id: assertString(value.id, `sites[${index}].id`),
      title: assertString(value.title, `sites[${index}].title`),
      url: parseHttpUrl(
        assertString(value.url, `sites[${index}].url`),
      ).toString(),
    };

    const description = optionalString(
      value.description,
      `sites[${index}].description`,
    );
    const feed = validateHttpUrl(value.feed, `sites[${index}].feed`);
    const avatar = validateHttpUrl(value.avatar, `sites[${index}].avatar`);
    const tags = validateTags(value.tags);

    if (description) site.description = description;
    if (feed) site.feed = feed;
    if (avatar) site.avatar = avatar;
    if (tags) site.tags = tags;

    if (value.status !== undefined) {
      if (
        value.status !== "active" &&
        value.status !== "paused" &&
        value.status !== "archived"
      ) {
        throw new Error(
          `sites[${index}].status must be active, paused, or archived`,
        );
      }
      site.status = value.status;
    }

    if (value.owner !== undefined) {
      if (!isRecord(value.owner))
        throw new Error(`sites[${index}].owner must be an object`);
      site.owner = {};
      const ownerName = optionalString(
        value.owner.name,
        `sites[${index}].owner.name`,
      );
      const ownerUrl = validateHttpUrl(
        value.owner.url,
        `sites[${index}].owner.url`,
      );
      if (ownerName) site.owner.name = ownerName;
      if (ownerUrl) site.owner.url = ownerUrl;
    }

    return site;
  }

  validate(value: unknown): RingManifest {
    if (!isRecord(value)) throw new Error("ring manifest must be an object");
    if (value.version !== 1) throw new Error("ring.version must be 1");
    if (!Array.isArray(value.sites))
      throw new Error("ring.sites must be an array");

    const ring: RingManifest = {
      version: 1,
      id: assertString(value.id, "ring.id"),
      name: assertString(value.name, "ring.name"),
      sites: value.sites.map((site, index) => this.validateSite(site, index)),
    };

    const schema = optionalString(value.$schema, "ring.$schema");
    const description = optionalString(value.description, "ring.description");
    const homepage = validateHttpUrl(value.homepage, "ring.homepage");

    if (schema) ring.$schema = schema;
    if (description) ring.description = description;
    if (homepage) ring.homepage = homepage;

    if (value.maintainers !== undefined) {
      if (!Array.isArray(value.maintainers))
        throw new Error("ring.maintainers must be an array");
      ring.maintainers = value.maintainers.map(validateMaintainer);
    }

    this.validateNoDuplicates(ring);
    return ring;
  }

  private validateNoDuplicates(ring: RingManifest): void {
    const ids = new Set<string>();
    const urls = new Set<string>();

    for (const site of ring.sites) {
      const id = site.id.toLowerCase();
      const url = site.url.toLowerCase().replace(/\/$/, "");

      if (ids.has(id)) throw new Error(`Duplicate site id: ${site.id}`);
      if (urls.has(url)) throw new Error(`Duplicate site URL: ${site.url}`);

      ids.add(id);
      urls.add(url);
    }
  }
}
