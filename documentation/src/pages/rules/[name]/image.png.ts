import type { APIRoute, InferGetStaticPropsType } from "astro";

import { getRulePaths } from "~/utilities/catalog";
import { drawRuleImage } from "~/utilities/open-graph";

export const getStaticPaths = getRulePaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET = (({ props }) => drawRuleImage(props.rule)) satisfies APIRoute<Props>;
