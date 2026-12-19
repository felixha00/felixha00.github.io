"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CardWatermark } from "@/components/cards/CardWatermark";
import { PROJECT_CATEGORIES } from "@/config/const";
import {
  type DitherMotion,
  lookAround,
  spinGlobe,
  squeezeBrackets,
  tap,
} from "@/lib/ditherMotions";
import { ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

const DESCRIPTIONS: Record<string, string> = {
  sfw: "Web apps, digital tools, and interactive experiences",
  hdw: "Physical prototypes, electronics, and tangible interfaces",
  viz: "Logos, identities, motion, and graphic systems",
  biz: "Ventures, products, and entrepreneurial projects",
};

const ICON_MOTIONS: Record<string, DitherMotion> = {
  sfw: squeezeBrackets,
  hdw: tap,
  viz: lookAround,
  biz: spinGlobe,
};

// Seconds
const FIRST_CARD_DELAY = 0.72;
const CARD_STAGGER = 0.07;

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: CARD_STAGGER, delayChildren: FIRST_CARD_DELAY } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
};

export default function CategoryShortcuts() {
  return (
    <motion.div
      className="grid grid-cols-2 gap-section"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {PROJECT_CATEGORIES.map((category, index) => {
        const Icon = category.icon;

        return (
          <motion.div key={category.slug} variants={itemVariants}>
            <Link
              href={`/projects?cat=${category.slug}`}
              className="group block h-full"
              aria-label={`Browse ${category.title} projects`}
            >
              <Card className="relative h-full cursor-pointer overflow-hidden transition-shadow hover:shadow-md">
                <div
                  className="absolute inset-0 bg-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  aria-hidden="true"
                />
                {/* Above the hover ink, so the dots invert with the rest of the card. */}
                <CardWatermark
                  icon={Icon}
                  size={160}
                  density={0.4}
                  revealDelay={FIRST_CARD_DELAY + index * CARD_STAGGER}
                  motion={ICON_MOTIONS[category.slug]}
                  className="z-0 transition-colors duration-200 group-hover:text-background/15"
                />
                <CardHeader className="relative gap-section">
                  <div className="flex items-start justify-between">
                    <div className="flex size-10 items-center justify-center rounded-md bg-muted transition-colors duration-200 group-hover:bg-background/10">
                      <Icon className="size-5 transition-colors duration-200 group-hover:text-background" />
                    </div>
                    <ArrowUpRightIcon className="size-4 text-muted-foreground transition-colors duration-200 group-hover:text-background/70" />
                  </div>
                  <div>
                    <CardTitle className="font-display text-lg transition-colors duration-200 group-hover:text-background">
                      {category.title}
                    </CardTitle>
                    <CardDescription className="transition-colors duration-200 group-hover:text-background/60 hidden lg:block">
                      {DESCRIPTIONS[category.slug]}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          </motion.div>
        );
      })}
      {/* <motion.div variants={itemVariants} className="col-span-full lg:col-span-1">
        <Button size={"lg"} className="w-full h-12" variant={"outline"}>View All Projects<ArrowRightIcon data-icon="inline-end" /></Button>
      </motion.div> */}
    </motion.div>
  );
}
