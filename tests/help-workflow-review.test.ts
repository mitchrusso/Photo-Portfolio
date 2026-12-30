import assert from "node:assert/strict"
import test from "node:test"
import { aiHelpRecipes, findAiHelpRecipe, formatAiHelpRecipeAnswer } from "../src/lib/ai-help-recipes.ts"
import { aiHelpTopics } from "../src/lib/ai-help-knowledge.ts"
import { featureHelpGuides } from "../src/lib/feature-help-guides.ts"
import { productTutorials } from "../src/data/product-tutorials.ts"
import { dashboardWalkthroughGoalOptions, settingsWalkthroughGoalOptions, websiteWalkthroughGoalOptions, getWebsiteWalkthrough, resolveWebsiteWalkthroughGoal } from "../src/lib/website-walkthroughs.ts"

const questions = [
  ["How do I upload to archive?", "archive-upload"],
  ["What happened after selecting a folder for archive upload?", "archive-upload"],
  ["Which unsupported archive files were skipped?", "archive-upload"],
  ["How do I restore archive files?", "archive-recovery"],
  ["Where are client comments?", "proofing-results"],
  ["How do I set up desktop folder sync?", "archive-desktop"],
  ["How do I submit client review?", "proofing-submit"],
  ["Why are there gray boxes around photos?", "template-review"],
  ["How do I use the saved mobile icon?", "mobile-companion-viewing"],
  ["How do I delete archive files?", "archive-delete"],
  ["What are visitor favorites?", "visitor-favorites"],
  ["How do I choose gallery presentation defaults?", "portfolio-appearance"],
] as const
for (const [question, expected] of questions) {
  test(`help routes the actual task: ${question}`, () => {
    const recipe = findAiHelpRecipe(question)
    assert.equal(recipe?.id, expected)
    assert.match(formatAiHelpRecipeAnswer(recipe!), /^1\. /)
  })
}
test("every new guide is reachable in AI knowledge, a task recipe, and a public tutorial", () => {
  for (const guide of featureHelpGuides) {
    assert.ok(aiHelpTopics.some((topic) => topic.title === guide.title))
    assert.ok(aiHelpRecipes.some((recipe) => recipe.id === guide.id))
    const tutorial = productTutorials.find((item) => item.slug === guide.id)
    assert.ok(tutorial)
    assert.deepEqual(tutorial.steps, guide.steps)
    assert.ok(tutorial.checklist.length >= 3)
  }
  for (const ids of [aiHelpRecipes.map((item) => item.id), productTutorials.map((item) => item.slug)]) assert.equal(ids.length, new Set(ids).size)
})
test("specific tours work from Settings without AI and are available in every tour launcher", () => {
  for (const [question, expected] of [
    ["Restore archive files", "archive-recovery"], ["Desktop folder backup", "archive-desktop"],
    ["Client proofing and private notes", "proofing-setup"], ["Mobile companion", "mobile-companion-viewing"],
    ["Swiss Sequence spacing", "template-review"], ["Upload archival files", "archive-upload"],
  ] as const) {
    for (const context of ["dashboard", "settings", "website"] as const) assert.equal(resolveWebsiteWalkthroughGoal(question, context), expected)
    for (const options of [dashboardWalkthroughGoalOptions, settingsWalkthroughGoalOptions, websiteWalkthroughGoalOptions]) assert.ok(options.some((item) => item.goal === expected))
  }
  assert.equal(resolveWebsiteWalkthroughGoal("overview", "settings"), "settings-overview")
  assert.equal(resolveWebsiteWalkthroughGoal("start here", "dashboard"), "start-here")
})
test("every offered tour resolves, has unique steps, and uses supported destinations", () => {
  const tabs = new Set(["setup", "account", "websites", "design", "sharing", "scheduler", "gallery", "imports", "mobile", "archive", "storage"])
  for (const option of [...dashboardWalkthroughGoalOptions, ...settingsWalkthroughGoalOptions, ...websiteWalkthroughGoalOptions]) {
    const tour = getWebsiteWalkthrough(option.goal)
    assert.ok(tour.steps.length)
    assert.equal(new Set(tour.steps.map((step) => step.id)).size, tour.steps.length)
    for (const step of tour.steps) {
      assert.ok(step.description.trim())
      if (step.destination.kind === "settings") assert.ok(tabs.has(step.destination.tab))
    }
  }
  assert.ok(getWebsiteWalkthrough("proofing-setup").steps.some((step) => step.description.includes("Submit reviewed choices")))
  assert.ok(getWebsiteWalkthrough("proofing-setup").steps.some((step) => step.description.includes("With notes")))
})
