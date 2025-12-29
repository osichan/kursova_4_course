import { Language } from "./translations";

/**
 * Get localized name from an entity with nameEn/nameUk fields
 */
export function getName(
  entity: { nameEn?: string; nameUk?: string } | null | undefined,
  language: Language
): string {
  if (!entity) return "";
  return language === "uk" ? (entity.nameUk || entity.nameEn || "") : (entity.nameEn || entity.nameUk || "");
}

/**
 * Get localized description from an entity with descriptionEn/descriptionUk fields
 */
export function getDescription(
  entity: { descriptionEn?: string | null; descriptionUk?: string | null } | null | undefined,
  language: Language
): string {
  if (!entity) return "";
  return language === "uk"
    ? (entity.descriptionUk || entity.descriptionEn || "")
    : (entity.descriptionEn || entity.descriptionUk || "");
}

/**
 * Get localized title from an entity with titleEn/titleUk fields
 */
export function getTitle(
  entity: { titleEn?: string; titleUk?: string } | null | undefined,
  language: Language
): string {
  if (!entity) return "";
  return language === "uk" ? (entity.titleUk || entity.titleEn || "") : (entity.titleEn || entity.titleUk || "");
}

/**
 * Get localized message from an entity with messageEn/messageUk fields
 */
export function getMessage(
  entity: { messageEn?: string; messageUk?: string } | null | undefined,
  language: Language
): string {
  if (!entity) return "";
  return language === "uk"
    ? (entity.messageUk || entity.messageEn || "")
    : (entity.messageEn || entity.messageUk || "");
}
