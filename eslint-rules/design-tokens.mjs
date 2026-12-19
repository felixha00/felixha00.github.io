import { readFileSync } from "node:fs";

const TOKENS_FILE = "src/app/tokens.css";
const tokensCss = readFileSync(new URL(`../${TOKENS_FILE}`, import.meta.url), "utf8");

/** Token name -> size as written in a utility ("4" or "10px"). */
function tokensIn(namespace) {
  const declarations = tokensCss.matchAll(new RegExp(`--${namespace}-([\\w-]+):\\s*([^;]+);`, "g"));
  const tokens = new Map(
    [...declarations].map(([, name, value]) => [name, /^--spacing\((.+)\)$/.exec(value)?.[1] ?? value]),
  );
  if (tokens.size === 0) throw new Error(`No --${namespace}-* tokens found in ${TOKENS_FILE}`);
  return tokens;
}

const spacing = tokensIn("spacing");
const text = tokensIn("text");
const radius = tokensIn("radius");

// NOTE: tailwind-merge takes any other `text-*` name for a color, so cn() would drop it.
const unmergeable = [...text.keys()].filter((name) => !/^\d*(?:xs|sm|md|lg|xl)$/.test(name));
if (unmergeable.length) {
  throw new Error(`Name text sizes like "2xs" in ${TOKENS_FILE}, not: ${unmergeable.join(", ")}`);
}

const SPACING_UTILITY =
  /^-?((?:scroll-)?[pm](?:[xytrblse]|bs|be)?|gap(?:-[xy])?|space-[xy]|inset(?!-(?:shadow|ring)(?:-|$))(?:-(?:x|y|s|e|bs|be))?|top|right|bottom|left|start|end)-(.+)$/;
// Zero, hairline and relative values carry no scale step, so they need no token.
const KEYWORD = /^(?:0|px|auto|full|reverse|\d+\/\d+)$/;
const CSS_VARIABLE = /^(?:\(--.+\)|\[.*var\(--.+\).*\])$/;

// Container- and viewport-relative sizes (`text-[100cqh]`) are layout math, not a scale step.
const FIXED_SIZE = /^(text|rounded(?:-[a-z]{1,2})?)-\[(?:length:)?([\d.]+(?:px|rem|em|pt))\]/;

const CLASS_NAME = /class(?:es|names?)?$/i;
const CLASS_FUNCTIONS = new Set(["cn", "clsx", "cva", "twMerge"]);

/** Drops variants (`md:`, `data-[a=b]:`) and the important marker. */
function baseUtility(className) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < className.length; i++) {
    const char = className[i];
    if (char === "[" || char === "(") depth++;
    else if (char === "]" || char === ")") depth--;
    else if (char === ":" && depth === 0) start = i + 1;
  }
  return className.slice(start).replace(/^!|!$/g, "");
}

function adviceFor(property, size, tokens) {
  const sameSize = [...tokens].filter(([, value]) => value === size).map(([name]) => name);
  return sameSize.length
    ? `Same size: ${sameSize.map((name) => `${property}-${name}`).join(", ")}.`
    : `Tokens: ${[...tokens.keys()].join(", ")}.`;
}

function problemWith(className) {
  const utility = baseUtility(className);

  const fixed = FIXED_SIZE.exec(utility);
  if (fixed) {
    const [, property, size] = fixed;
    return { className, advice: adviceFor(property, size, property === "text" ? text : radius) };
  }

  const match = SPACING_UTILITY.exec(utility);
  if (!match) return null;
  const [, property, value] = match;
  if (KEYWORD.test(value) || CSS_VARIABLE.test(value) || spacing.has(value)) return null;
  return { className, advice: adviceFor(property, value, spacing) };
}

/** True for strings in class props, class-named variables and class helpers. */
function holdsClasses(node) {
  for (let child = node, parent = node.parent; parent; child = parent, parent = parent.parent) {
    switch (parent.type) {
      case "JSXAttribute":
        return CLASS_NAME.test(parent.name.name);
      case "CallExpression":
        if (CLASS_FUNCTIONS.has(parent.callee.name)) return true;
        break;
      case "Property":
        if (child === parent.value && CLASS_NAME.test(parent.key.name ?? parent.key.value)) return true;
        break;
      case "VariableDeclarator":
        return CLASS_NAME.test(parent.id.name);
      case "AssignmentPattern":
        if (CLASS_NAME.test(parent.left.name)) return true;
        break;
    }
  }
  return false;
}

const rule = {
  meta: {
    type: "problem",
    docs: { description: `Require the semantic design tokens from ${TOKENS_FILE}` },
    messages: {
      raw: `"{{className}}" is not a design token from ${TOKENS_FILE}. {{advice}}`,
    },
    schema: [],
  },
  create(context) {
    const check = (node, text) => {
      const problems = text.split(/\s+/).map(problemWith).filter(Boolean);
      if (problems.length === 0 || !holdsClasses(node)) return;
      for (const data of problems) context.report({ node, messageId: "raw", data });
    };
    return {
      Literal(node) {
        if (typeof node.value === "string") check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.cooked ?? "");
      },
    };
  },
};

export default rule;
