import { useTranslations } from "next-intl";
import { galleriesOfUse, lifeImagePath } from "./galleries";
import { imagePath, type UseCase } from "./uses";
import type { Slide } from "./useSlides";

/**
 * Every picture of a model, in the order Costin chose (28 Dec 2026): the first
 * everyday scene, the concept render, then the other scenes. Each one carries
 * its own label. Empty when the model has no picture yet.
 */
export function useModelPhotos(use: UseCase): Slide[] {
  const t = useTranslations("showcase");
  const tr = useTranslations("render");
  const name = t(`uses.${use.slug}.name`);
  const [first, ...others] = galleriesOfUse(use.slug).flatMap((g) =>
    g.sets.flat().map(({ file, scene }): Slide => {
      const caption = t(`life.scenes.${scene}`);
      return { src: lifeImagePath(g.slug, file), badge: t("life.badge"), shortBadge: tr("aiImage"), caption, alt: t("life.alt", { name, scene: caption }) };
    }),
  );
  const concept: Slide[] = use.render ? [{ src: imagePath(use.slug), badge: t("concept.badge"), whole: true, alt: t("concept.alt", { name }) }] : [];
  return first ? [first, ...concept, ...others] : concept;
}
