ALTER TABLE "Workspace"
ADD COLUMN "defaultGalleryPresentation" JSONB;

ALTER TABLE "PortfolioGroup"
ADD COLUMN "presentation" JSONB;
