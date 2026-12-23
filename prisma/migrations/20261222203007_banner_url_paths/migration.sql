-- AlterTable
ALTER TABLE "banners" ADD COLUMN     "paths" TEXT[] DEFAULT ARRAY[]::TEXT[];
