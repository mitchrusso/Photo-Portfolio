import assert from "node:assert/strict"
import test from "node:test"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { SubscriberShortcutTray } from "../src/components/feedback/subscriber-shortcut-tray"

function elements(node: React.ReactNode): React.ReactElement<Record<string, unknown>>[] {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!React.isValidElement<Record<string, unknown>>(node)) return []
  return [node, ...elements(node.props.children as React.ReactNode)]
}

test("subscriber shortcuts stay compact until deliberately opened", () => {
  let expanded = false
  let feedbackOpened = false

  const render = () => SubscriberShortcutTray({
    expanded,
    onExpandedChange: (next) => { expanded = next },
    onOpenFeedback: () => { feedbackOpened = true },
  })

  let tree = render()
  let markup = renderToStaticMarkup(tree)
  assert.match(markup, /Open PhotoView shortcuts/)
  assert.doesNotMatch(markup, /Earn more storage/)
  assert.doesNotMatch(markup, /Bug\/Feature Request/)

  const openButton = elements(tree).find((element) => element.type === "button" && element.props["aria-label"] === "Open PhotoView shortcuts")
  assert.ok(openButton)
  ;(openButton.props.onClick as () => void)()

  tree = render()
  markup = renderToStaticMarkup(tree)
  assert.match(markup, /Earn more storage/)
  assert.match(markup, /Bug\/Feature Request/)
  assert.match(markup, /Minimize shortcuts/)

  const feedbackButton = elements(tree).find((element) => element.type === "button" && [element.props.children].flat().includes("Bug/Feature Request"))
  assert.ok(feedbackButton)
  ;(feedbackButton.props.onClick as () => void)()
  assert.equal(feedbackOpened, true)

  const tray = elements(tree).find((element) => element.props.role === "group")
  assert.ok(tray)
  ;(tray.props.onMouseLeave as () => void)()
  assert.equal(expanded, false)
})
