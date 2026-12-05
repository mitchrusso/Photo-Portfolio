export type TourAdvanceAction =
  | { kind: "advance"; step: number }
  | { kind: "complete"; step: number }
  | { kind: "close" }

export function getTourAdvanceAction(currentStep: number, stepCount: number): TourAdvanceAction {
  if (stepCount < 1 || currentStep >= stepCount) return { kind: "close" }
  if (currentStep === stepCount - 1) return { kind: "complete", step: stepCount }
  return { kind: "advance", step: currentStep + 1 }
}
