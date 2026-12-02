export const UNFILED_PORTFOLIO_GROUP_NAME = "Unfiled portfolios"

export function resolvePortfolioGroupName(
  portfolio: { galleryName?: string; portfolioGroupId?: string },
  galleryNameById: ReadonlyMap<string, string>,
) {
  const stableGroupName = portfolio.portfolioGroupId
    ? galleryNameById.get(portfolio.portfolioGroupId)?.trim()
    : ""
  return stableGroupName || portfolio.galleryName?.trim() || UNFILED_PORTFOLIO_GROUP_NAME
}
